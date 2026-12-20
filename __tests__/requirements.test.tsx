import React from 'react';
import { Image, Keyboard, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  addRequirementNote,
  createRequirement,
  deleteRequirementFile,
  duplicateRequirement,
  getRequirementActionErrorMessage,
  isRequirementEditable,
  mapRequirement422ToStep,
  REQUIREMENT_DRAFT_KEY,
  requirementToDraft,
  updateRequirement,
} from '../src/api/requirements';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { SettingsProvider } from '../src/controllers/SettingsContext';
import {
  getStorageJson,
  resetMemoryStorageForTesting,
  setStorageJson,
} from '../src/utils/storage';
import AuthImage from '../src/views/components/common/AuthImage';
import RequestScreen from '../src/views/screens/Customer/My Project/RequestScreen';
import ProjectDetailsScreen from '../src/views/screens/Customer/My Project/ProjectDetailsScreen';
import CancelProjectScreen from '../src/views/screens/Customer/My Project/CancelProjectScreen';
import CapacityScreen from '../src/views/screens/Customer/PostProjectCapacity/CapacityScreen';
import ProjectPhotoScreen from '../src/views/screens/Customer/PostProjectCapacity/ProjectPhotoScreen';
import ProjectRequirementsScreen from '../src/views/screens/Customer/PostProjectCapacity/ProjectRequirements';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: jest.fn(() => false),
  pick: jest.fn(async () => []),
  types: { images: 'image/*', pdf: 'application/pdf' },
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

jest.setTimeout(15000);

function createMockResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
) {
  const text =
    body === undefined || body === null
      ? ''
      : typeof body === 'string'
        ? body
        : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => {
        const lower = name.toLowerCase();
        for (const [k, v] of Object.entries(headers)) {
          if (k.toLowerCase() === lower) return v;
        }
        return null;
      },
    },
    text: async () => text,
  } as unknown as Response;
}

const flush = () =>
  ReactTestRenderer.act(async () => {
    await new Promise<void>(resolve => setTimeout(() => resolve(), 0));
  });

describe('Phase R6: Customer Requirement Posting (Path A & Path B)', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;

  beforeEach(async () => {
    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;
    backingStore = new Map();
    resetTokenCacheForTesting();
    resetMemoryStorageForTesting();
    setSecureStorageBackend({
      getItem: async k => backingStore.get(k) ?? null,
      setItem: async (k, v) => {
        backingStore.set(k, v);
      },
      removeItem: async k => {
        backingStore.delete(k);
      },
    });
    await tokenStore.setAuthTokens({
      accessToken: 'cust-token-r6',
      refreshToken: 'cust-refresh-r6',
    });
    mockFetch = jest.fn();
    (globalThis as Record<string, unknown>).fetch = mockFetch;
    jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    setSecureStorageBackend(null);
  });

  it('Test 1 (Path A): submits 5 kW, Jaipur/Rajasthan, 1 photo as multipart FormData -> status submitted', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(201, {
        success: true,
        data: {
          id: 'req-101',
          code: 'ZBE-00101',
          title: '5kW Home Rooftop',
          propertyType: 'residential',
          solutionTypes: ['rooftop-solar'],
          capacityKnown: true,
          capacityKw: 5,
          state: 'Rajasthan',
          city: 'Jaipur',
          status: 'submitted',
          photos: [{ id: 'f-1', name: 'roof.jpg', url: '/files/requirements/roof.jpg' }],
        },
      }),
    );

    const created = await createRequirement({
      title: '5kW Home Rooftop',
      propertyType: 'residential',
      solutionTypes: ['rooftop'],
      capacityKnown: true,
      capacityKw: 5,
      state: 'Rajasthan',
      city: 'Jaipur',
      photos: [
        { uri: 'file:///roof.jpg', name: 'roof.jpg', type: 'image/jpeg' },
      ],
    });

    expect(created.id).toBe('req-101');
    expect(created.code).toBe('ZBE-00101');
    expect(created.status).toBe('submitted');
    expect(created.capacityKw).toBe(5);

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe(`${TEST_API_URL}/requirements`);
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);
    const fd = init.body as FormData & { _parts?: Array<[string, unknown]> };
    const entries: Array<[string, unknown]> = Array.isArray(fd._parts)
      ? fd._parts
      : typeof (fd as unknown as { entries?: () => Iterable<[string, unknown]> }).entries === 'function'
        ? Array.from((fd as unknown as { entries: () => Iterable<[string, unknown]> }).entries())
        : [];
    expect(entries.some(([k, v]) => k === 'solutionTypes[]' && v === 'rooftop-solar')).toBe(true);
    expect(entries.some(([k]) => k === 'photos[]')).toBe(true);
    expect(entries.some(([k, v]) => k === 'capacityKw' && v === '5')).toBe(true);
  });

  it('Test 2 (Path B): requires electricity bills and maps 422 details to Step 4 with fee from settings', async () => {
    await expect(
      createRequirement({
        title: 'Unknown Capacity Villa',
        propertyType: 'residential',
        solutionTypes: ['solar-battery'],
        capacityKnown: false,
        state: 'Rajasthan',
        city: 'Jaipur',
        photos: [
          { uri: 'file:///roof.jpg', name: 'roof.jpg', type: 'image/jpeg' },
        ],
        electricityBills: [],
      }),
    ).rejects.toMatchObject({ status: 422 });

    const server422 = new ApiError({
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Please upload 3 to 6 months electricity bills.',
      details: { electricityBills: 'At least 3 electricity bills are required.' },
    });
    const mapped = mapRequirement422ToStep(server422);
    expect(mapped.targetStep).toBe('projectPhotos');
    expect(mapped.stepErrors.electricityBills).toBe(
      'At least 3 electricity bills are required.',
    );

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: {
          capacity_estimation_fee: 499,
          bid_unlock_fee: 100,
          otp_length: 4,
        },
      }),
    );

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SettingsProvider>
          <CapacityScreen initialOption="unknown" />
        </SettingsProvider>,
      );
    });
    await flush();

    const texts = renderer!.root
      .findAllByType(Text)
      .map(n => n.props.children)
      .flat()
      .join(' ');
    expect(texts).toContain('Rs. 499');

    let photoTree: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      photoTree = ReactTestRenderer.create(
        <SettingsProvider>
          <ProjectPhotoScreen
            capacityKnown={false}
            initialPhotos={[
              { uri: 'file:///roof.jpg', name: 'roof.jpg', type: 'image/jpeg' },
            ]}
          />
        </SettingsProvider>,
      );
    });
    await flush();

    const continueBtn = photoTree!.root.findByProps({
      accessibilityLabel: 'Continue',
    });
    await ReactTestRenderer.act(async () => {
      continueBtn.props.onPress();
    });

    const billErr = photoTree!.root.findByProps({
      children: 'Please upload 3 to 6 months of electricity bills',
    });
    expect(billErr).toBeTruthy();
  });

  it('Test 3: hides Edit button after approval and returns friendly message on 409/403', async () => {
    expect(isRequirementEditable('submitted')).toBe(true);
    expect(isRequirementEditable('needs_changes')).toBe(true);
    expect(isRequirementEditable('open_for_bidding')).toBe(false);
    expect(isRequirementEditable('awaiting_estimation')).toBe(false);

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: {
          id: 'req-202',
          code: 'ZBE-00202',
          title: 'Approved Solar Plant',
          propertyType: 'commercial',
          solutionTypes: ['rooftop-solar'],
          capacityKnown: true,
          capacityKw: 25,
          state: 'Gujarat',
          city: 'Surat',
          status: 'open_for_bidding',
          bidsCount: 3,
          statusHistory: [
            { status: 'submitted', at: '2026-10-10T10:00:00Z' },
            { status: 'open_for_bidding', at: '2026-10-11T12:00:00Z' },
          ],
          photos: [
            { id: 'p1', name: 'site.jpg', url: '/files/requirements/site.jpg' },
          ],
          electricityBills: [],
          notes: [],
        },
      }),
    );

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ProjectDetailsScreen
          requirementId="req-202"
          onEdit={jest.fn()}
          onDuplicate={jest.fn()}
        />,
      );
    });
    await flush();

    expect(
      renderer!.root.findAllByProps({ accessibilityLabel: 'Edit Requirement' }),
    ).toHaveLength(0);
    expect(
      renderer!.root.findByProps({ accessibilityLabel: 'Duplicate Requirement' }),
    ).toBeTruthy();

    mockFetch.mockResolvedValueOnce(
      createMockResponse(409, {
        success: false,
        error: {
          code: 'EDIT_LOCKED',
          message: 'Cannot edit requirement after admin approval.',
        },
      }),
    );

    let caught: unknown;
    try {
      await updateRequirement('req-202', { title: 'Updated Title' });
    } catch (e) {
      caught = e;
    }
    expect(getRequirementActionErrorMessage(caught)).toBe(
      'Cannot edit requirement after admin approval.',
    );
  });

  it('Test 4: autosaves and restores draft under key zbe_req_draft', async () => {
    const draft = {
      mode: 'create' as const,
      currentStep: 'projectLocation' as const,
      title: 'Saved Draft Solar',
      propertyType: 'residential' as const,
      systemTypes: ['rooftop' as const],
      capacityOption: 'known' as const,
      capacityKw: 5,
      state: 'Rajasthan',
      city: 'Jaipur',
      area: 'Malviya Nagar',
      pincode: '302017',
      lat: null,
      lng: null,
      locationMode: 'manual' as const,
      timeline: '',
      financingRequired: false,
      purchaseModel: 'standard' as const,
      searchRadius: null,
      notes: 'South facing roof',
      photos: [],
      electricityBills: [],
      updatedAt: Date.now(),
    };

    await setStorageJson(REQUIREMENT_DRAFT_KEY, draft);
    const restored = await getStorageJson<typeof draft>(REQUIREMENT_DRAFT_KEY);
    expect(restored?.title).toBe('Saved Draft Solar');
    expect(restored?.state).toBe('Rajasthan');
    expect(restored?.city).toBe('Jaipur');
    expect(restored?.currentStep).toBe('projectLocation');
  });

  it('Test 5: duplicates requirement and prefills wizard draft', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(201, {
        success: true,
        data: {
          id: 'req-copy-1',
          code: 'ZBE-00305',
          title: '5kW Home Rooftop (Copy)',
          propertyType: 'residential',
          solutionTypes: ['rooftop-solar'],
          capacityKnown: true,
          capacityKw: 5,
          state: 'Rajasthan',
          city: 'Jaipur',
          area: 'Vaishali Nagar',
          pincode: '302021',
          status: 'submitted',
          notes: 'Need net metering',
          photos: [],
          electricityBills: [],
        },
      }),
    );

    const cloned = await duplicateRequirement('req-101');
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/requirements/req-101/duplicate`,
    );
    const draft = requirementToDraft(cloned, 'edit');
    expect(draft.editingId).toBe('req-copy-1');
    expect(draft.title).toBe('5kW Home Rooftop (Copy)');
    expect(draft.systemTypes).toEqual(['rooftop']);
    expect(draft.capacityKw).toBe(5);
    expect(draft.state).toBe('Rajasthan');
    expect(draft.city).toBe('Jaipur');
  });

  it('Test 6: attaches Bearer header in AuthImage and falls back cleanly on 403', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AuthImage
          source={{ uri: `${TEST_API_URL}/files/requirements/bill1.jpg` }}
          fallback={<Text>Forbidden</Text>}
        />,
      );
    });
    await flush();

    const img = renderer!.root.findByType(Image);
    expect(img.props.source.headers.Authorization).toBe('Bearer cust-token-r6');
    expect(img.props.source.uri).not.toContain('cust-token-r6');

    await ReactTestRenderer.act(async () => {
      img.props.onError({ nativeEvent: { error: '403 Forbidden' } });
    });
    expect(renderer!.root.findByProps({ children: 'Forbidden' })).toBeTruthy();
  });

  it('covers list filtering, file deletion, notes, cancellation, and submit button locking', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, {
        success: true,
        data: [
          {
            id: 'req-1',
            code: 'ZBE-00001',
            title: 'Jaipur Rooftop 5kW',
            propertyType: 'residential',
            solutionTypes: ['rooftop-solar'],
            status: 'needs_changes',
            capacityKnown: true,
            capacityKw: 5,
            state: 'Rajasthan',
            city: 'Jaipur',
            bidsCount: 0,
          },
        ],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
      }),
    );

    let listTree: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      listTree = ReactTestRenderer.create(<RequestScreen />);
    });
    await flush();

    expect(
      listTree!.root.findByProps({ children: 'Jaipur Rooftop 5kW' }),
    ).toBeTruthy();

    mockFetch.mockResolvedValueOnce(createMockResponse(200, { success: true, data: [] }));
    const needsChangesChip = listTree!.root.findByProps({
      accessibilityLabel: 'Filter by Needs Changes',
    });
    await ReactTestRenderer.act(async () => {
      needsChangesChip.props.onPress();
    });
    await flush();
    expect(mockFetch.mock.calls[1][0]).toContain('status=needs_changes');

    // Note, delete file, cancel API calls
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { id: 'n1', text: 'Updated bill attached' },
        }),
      )
      .mockResolvedValueOnce(createMockResponse(204, null))
      .mockResolvedValueOnce(
        createMockResponse(200, { success: true, data: { status: 'cancelled' } }),
      );

    const note = await addRequirementNote('req-1', 'Updated bill attached');
    expect(note.text).toBe('Updated bill attached');

    await deleteRequirementFile('req-1', 'f-1');
    expect(mockFetch.mock.calls[3][0]).toBe(
      `${TEST_API_URL}/requirements/req-1/files/f-1`,
    );

    // CancelProjectScreen disables submit while in flight
    let resolveCancel!: (res: Response) => void;
    mockFetch.mockReset();
    mockFetch.mockImplementationOnce(
      () => new Promise<Response>(res => {
        resolveCancel = res;
      }),
    );

    let cancelTree: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      cancelTree = ReactTestRenderer.create(
        <CancelProjectScreen requirementId="req-1" />,
      );
    });
    await ReactTestRenderer.act(async () => {
      cancelTree!.root
        .findByProps({ accessibilityLabel: 'Select reason to cancel' })
        .props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      let node = cancelTree!.root.findByProps({ children: 'Budget changed' }).parent;
      while (node && typeof node.props?.onPress !== 'function') {
        node = node.parent;
      }
      node!.props.onPress();
    });
    const descInput = cancelTree!.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      descInput.props.onChangeText('Postponing project for 6 months');
    });

    const submitBtn = cancelTree!.root.findByProps({
      accessibilityLabel: 'Submit cancellation request',
    });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });

    expect(
      cancelTree!.root.findByProps({
        accessibilityLabel: 'Submit cancellation request',
      }).props.disabled,
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      resolveCancel(
        createMockResponse(200, { success: true, data: { status: 'cancelled' } }),
      );
    });
    await flush();

    expect(
      cancelTree!.root.findByProps({ children: 'Request Submitted' }),
    ).toBeTruthy();

    // ProjectRequirementsScreen disables Post Project while loading
    let reviewTree: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      reviewTree = ReactTestRenderer.create(
        <ProjectRequirementsScreen
          loading
          data={{
            title: '5kW Solar',
            city: 'Jaipur',
            state: 'Rajasthan',
            solarCapacity: 5,
            propertyType: 'residential',
            systemTypes: ['rooftop'],
          }}
        />,
      );
    });
    const postBtn = reviewTree!.root.findByProps({
      accessibilityLabel: 'Post Project',
    });
    expect(postBtn.props.disabled).toBe(true);
  });
});
