/**
 * @format
 */

import React from 'react';
import { TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('lucide-react-native', () => ({
  ArrowRight: () => null,
  Battery: () => null,
  Bell: () => null,
  Briefcase: () => null,
  ChevronRight: () => null,
  Home: () => null,
  Leaf: () => null,
  Mail: () => null,
  MapPin: () => null,
  MessageSquare: () => null,
  Phone: () => null,
  Plus: () => null,
  Sun: () => null,
  Tag: () => null,
  User: () => null,
  UserRound: () => null,
  Wallet: () => null,
}));

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ReactModule.Fragment,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

async function continueFromOnboarding(
  renderer: ReactTestRenderer.ReactTestRenderer,
) {
  const continueButton = renderer.root.findByProps({ accessibilityRole: 'button' });
  await ReactTestRenderer.act(() => {
    continueButton.props.onPress();
  });
}

async function continueFromSplash(
  renderer: ReactTestRenderer.ReactTestRenderer,
) {
  const getStartedButton = renderer.root.findByProps({
    accessibilityLabel: 'Get started',
  });
  await ReactTestRenderer.act(() => {
    getStartedButton.props.onPress();
  });
}

async function continueToLogin(renderer: ReactTestRenderer.ReactTestRenderer) {
  await continueFromOnboarding(renderer);
  await continueFromSplash(renderer);
}

test('renders correctly', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  expect(
    renderer?.root.findByProps({ children: 'Select Language' }),
  ).toBeTruthy();
  expect(
    renderer?.root.findByProps({ accessibilityLabel: 'English, English' }),
  ).toBeTruthy();
});

test('opens splash after onboarding and login after Get Started', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Hindi, हिन्दी' })
      .props.onPress();
  });

  expect(
    renderer.root.findByProps({ accessibilityLabel: 'Hindi, हिन्दी' }).props
      .accessibilityState.checked,
  ).toBe(true);

  await continueFromOnboarding(renderer);
  expect(renderer.root.findByProps({ children: "WORLD'S 1ST" })).toBeTruthy();

  await continueFromSplash(renderer);
  expect(
    renderer.root.findByProps({ accessibilityLabel: 'Mobile number' }),
  ).toBeTruthy();
});

test('opens verification with the phone number entered on login', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  await continueToLogin(renderer);

  const phoneInput = renderer.root.findAllByType(TextInput)[0];
  await ReactTestRenderer.act(() => {
    phoneInput.props.onChangeText('9876543210');
  });

  const continueButton = renderer.root.findByProps({
    accessibilityLabel: 'Continue to verification',
  });
  await ReactTestRenderer.act(() => {
    continueButton.props.onPress();
  });

  expect(
    renderer.root.findByProps({ children: 'Verify your Number' }),
  ).toBeTruthy();
  expect(renderer.root.findByProps({ children: '9876543210' })).toBeTruthy();
});

test('opens Join As after continuing from verification', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  await continueToLogin(renderer);

  const phoneInput = renderer.root.findAllByType(TextInput)[0];
  await ReactTestRenderer.act(() => {
    phoneInput.props.onChangeText('9876543210');
  });

  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Continue to verification' })
      .props.onPress();
  });

  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Continue from verification' })
      .props.onPress();
  });

  expect(renderer.root.findByProps({ children: 'Join As' })).toBeTruthy();
  expect(
    renderer.root.findAllByProps({ children: 'Enter Details' }),
  ).toHaveLength(0);
});

test('opens Create Profile after continuing from Join As', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  await continueToLogin(renderer);
  const phoneInput = renderer.root.findAllByType(TextInput)[0];
  await ReactTestRenderer.act(() => {
    phoneInput.props.onChangeText('9876543210');
  });
  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Continue to verification' })
      .props.onPress();
  });
  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Continue from verification' })
      .props.onPress();
  });
  await ReactTestRenderer.act(() => {
    renderer?.root
      .findByProps({ accessibilityLabel: 'Continue with selected role' })
      .props.onPress();
  });

  expect(renderer.root.findByProps({ children: 'Create Profile' })).toBeTruthy();
  expect(
    renderer.root.findByProps({ accessibilityLabel: 'GST Number' }),
  ).toBeTruthy();
  expect(
    renderer.root.findByProps({ children: '9876543210' }),
  ).toBeTruthy();

  const individualOption = renderer.root.findByProps({
    accessibilityLabel: 'Individual profile',
  });
  expect(individualOption.props.accessibilityState.selected).toBe(false);
  await ReactTestRenderer.act(() => {
    individualOption.props.onPress();
  });
  expect(
    renderer.root.findByProps({ accessibilityLabel: 'Full Name' }),
  ).toBeTruthy();
});

test('keeps login open when Continue is pressed with an empty number', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });

  if (!renderer) {
    throw new Error('App did not render');
  }

  await continueToLogin(renderer);

  const continueButton = renderer.root.findByProps({
    accessibilityLabel: 'Continue to verification',
  });
  await ReactTestRenderer.act(() => {
    continueButton.props.onPress();
  });

  expect(
    renderer.root.findAllByProps({ children: 'Verify your Number' }),
  ).toHaveLength(0);
  expect(
    renderer.root.findByProps({
      children: 'Please enter your mobile number',
    }),
  ).toBeTruthy();
});
