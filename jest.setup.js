jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(async () => []),
  types: {
    pdf: 'application/pdf',
    images: 'image/*',
  },
  errorCodes: {
    OPERATION_CANCELED: 'OPERATION_CANCELED',
  },
  isErrorWithCode: () => false,
}));

jest.mock('lucide-react-native', () => {
  const React = require('react');
  return new Proxy(
    {},
    {
      get: () => (props) => React.createElement('View', props),
    },
  );
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    SafeAreaProvider: React.Fragment,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const Svg = (props) => React.createElement(View, props);
  const make = (props) => React.createElement(View, props);
  return {
    __esModule: true,
    default: Svg,
    Svg,
    Path: make,
    Circle: make,
    Defs: make,
    RadialGradient: make,
    Rect: make,
    Stop: make,
  };
});