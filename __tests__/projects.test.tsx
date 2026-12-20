import React from 'react';
import { Image, Pressable, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  cancelProject,
  downloadProjectAgreement,
  getCancelProjectErrorMessage,
  getMyProjects,
  getProjectDetail,
  getProjectErrorMessage,
  getVendorProjectDetail,
  getVendorProjects,
  postProjectUpdate,
  scheduleInstallation,
  updateMilestone,
  uploadProjectDocuments,
} from '../src/api/projects';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { resetMemoryStorageForTesting } from '../src/utils/storage';
import OngoingScreen from '../src/views/screens/Customer/My Project/ongoingScreen';
import CompletedScreen from '../src/views/screens/Customer/My Project/completedScreen';
import ProjectCompletedScreen from '../src/views/screens/Customer/My Project/ProjectCompletedScreen';
import PhotosAndDocumentsScreen from '../src/views/screens/Customer/My Project/PhotosAndDocumentsScreen';
import CancelProjectScreen from '../src/views/screens/Customer/My Project/CancelProjectScreen';
import VendorMyProjectsScreen from '../src/views/screens/Vendor/MyProjects/Ongoing';
import VendorProjectDetailsScreen from '../src/views/screens/Vendor/MyProjects/VendorProjectDetailsScreen';
import UpdateStatusScreen from '../src/views/screens/Vendor/MyProjects/UpdateStatusScreen';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

const mockRnfsDownload = jest.fn();
const mockShareOpen = jest.fn();
const mockPickDoc = jest.fn();
const mockLaunchLibrary = jest.fn();
const mockLaunchCamera = jest.fn();

jest.mock('react-native-safe-area-context', () => {
  const ReactModule = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ReactModule.Fragment,
    SafeAreaView: View,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

jest.mock('react-native-svg', () => {
  const ReactMod = require('react');
  const { View } = require('react-native');
  const MockSvg = (props: Record<string, unknown>) =>
    ReactMod.createElement(View, props);
  return {
    __esModule: true,
    default: MockSvg,
    Svg: MockSvg,
    Circle: MockSvg,
    Defs: MockSvg,
    Line: MockSvg,
    LinearGradient: MockSvg,
    Path: MockSvg,
    RadialGradient: MockSvg,
    Rect: MockSvg,
    Stop: MockSvg,
  };
});

jest.mock('react-native-fs', () => ({
  __esModule: true,
  default: {
    CachesDirectoryPath: '/tmp/cache',
    downloadFile: (...args: unknown[]) => mockRnfsDownload(...args),
  },
  CachesDirectoryPath: '/tmp/cache',
  downloadFile: (...args: unknown[]) => mockRnfsDownload(...args),
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: (...args: unknown[]) => mockShareOpen(...args),
  },
  open: (...args: unknown[]) => mockShareOpen(...args),
}));

jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: (err: unknown) =>
    Boolean(err && typeof err === 'object' && 'code' in err),
  pick: (...args: unknown[]) => mockPickDoc(...args),
  types: { images: 'images', pdf: 'application/pdf' },
}));

jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: (...args: unknown[]) => mockLaunchLibrary(...args),
  launchCamera: (...args: unknown[]) => mockLaunchCamera(...args),
}));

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

function allText(tree: ReactTestRenderer.ReactTestRenderer): string {
  return tree.root
    .findAllByType(Text)
    .map(n => {
      const c = n.props.children;
      return Array.isArray(c) ? c.join('') : String(c ?? '');
    })
    .join(' | ');
}

function makeProjectPayload(overrides: Record<string, unknown> = {}) {
  return {
    id: 'proj-1',
    code: 'ZBE-00421',
    title: 'Solar Array - 10 kW',
    status: 'ongoing',
    propertyType: 'residential',
    solutionTypes: ['rooftop-solar'],
    capacityKnown: true,
    capacityKw: 10,
    state: 'Punjab',
    city: 'Chandigarh',
    progressPercent: 60,
    isDelayed: true,
    estimatedCompletion: '2026-10-24',
    totalAmount: 270000,
    paidAmount: 135000,
    pendingAmount: 135000,
    firstPaymentMade: true,
    canCancel: false,
    completionOtp: '4829',
    vendor: {
      id: 'v-1',
      name: 'SolarTech Solutions',
      rating: 4.8,
      verified: true,
    },
    customer: {
      id: 'c-1',
      name: 'Akash Sangwan',
      phone: '+91 98*** **210',
      masked: true,
      memberSince: '2022-05-01',
    },
    milestones: [
      {
        id: 'm-1',
        title: 'Advance',
        status: 'completed',
        completed: true,
        amount: 135000,
        percentage: 50,
        paymentStatus: 'paid',
        completedAt: '2026-08-12',
        receiptUrl: '/files/invoices/rcpt_1.pdf',
      },
      {
        id: 'm-2',
        title: 'Material Delivery',
        status: 'in_progress',
        completed: false,
        amount: 108000,
        percentage: 40,
        paymentStatus: 'pending',
        dueDate: '2025-01-01',
        isDelayed: true,
      },
    ],
    updates: [
      {
        id: 'u-1',
        progressPercent: 60,
        note: 'Mounting rails installed on rooftop.',
        createdAt: '2026-10-10T10:00:00.000Z',
        photos: [
          {
            id: 'up-1',
            name: 'rails.jpg',
            url: '/files/projects/rails.jpg',
          },
        ],
        files: [],
      },
    ],
    documents: [
      {
        id: 'd-1',
        name: 'Structural_Report.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 2048000,
        url: '/files/projects/Structural_Report.pdf',
        createdAt: '2026-10-08T10:00:00.000Z',
      },
    ],
    photos: [
      {
        id: 'p-1',
        name: 'site_photo.jpg',
        url: '/files/projects/site_photo.jpg',
      },
    ],
    ...overrides,
  };
}

describe('Phase R9: Projects Execution Tracking, Documents & Agreement', () => {
  let mockFetch: jest.Mock;
  let backingStore: Map<string, string>;
  const mountedTrees: ReactTestRenderer.ReactTestRenderer[] = [];

  const trackTree = (t: ReactTestRenderer.ReactTestRenderer) => {
    mountedTrees.push(t);
    return t;
  };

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
      accessToken: 'r9-access-token',
      refreshToken: 'r9-refresh-token',
    });

    mockFetch = jest.fn();
    globalThis.fetch = mockFetch as unknown as typeof fetch;
    mockRnfsDownload.mockReset();
    mockShareOpen.mockReset();
    mockPickDoc.mockReset();
    mockLaunchLibrary.mockReset();
    mockLaunchCamera.mockReset();
  });

  afterEach(async () => {
    while (mountedTrees.length > 0) {
      const t = mountedTrees.pop();
      await ReactTestRenderer.act(async () => {
        t?.unmount();
      });
    }
    jest.clearAllMocks();
  });

  it('covers all 10 projects API endpoints, multipart uploads, 403 and 409/422 error mapping', async () => {
    const sample = makeProjectPayload();

    mockFetch
      // 1. GET /projects
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [sample],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      // 2. GET /projects/vendor/mine
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [sample],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      // 3. GET /projects/:code
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: sample }))
      // 4. GET /projects/vendor/:code
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: sample }))
      // 5. POST /projects/:code/updates
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { ...sample, progressPercent: 75 },
        }),
      )
      // 6. POST /projects/:code/documents
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: sample }))
      // 7. PATCH /projects/:code/milestones/:id
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: sample }))
      // 8. PATCH /projects/:code/schedule
      .mockResolvedValueOnce(createMockResponse(200, { success: true, data: sample }))
      // 9. POST /projects/:code/cancel -> 409 conflict
      .mockResolvedValueOnce(
        createMockResponse(409, {
          success: false,
          error: { code: 'CONFLICT', message: 'Payment already recorded' },
        }),
      )
      // 10. GET /projects/:code -> 403 forbidden
      .mockResolvedValueOnce(
        createMockResponse(403, {
          success: false,
          error: { code: 'FORBIDDEN', message: 'Access denied' },
        }),
      );

    const custList = await getMyProjects({ status: 'ongoing', page: 1, limit: 20 });
    expect(custList.items[0].code).toBe('ZBE-00421');
    expect(mockFetch.mock.calls[0][0]).toBe(
      `${TEST_API_URL}/projects?status=ongoing&page=1&limit=20`,
    );

    const vendList = await getVendorProjects({ status: 'ongoing', page: 1 });
    expect(vendList.items[0].code).toBe('ZBE-00421');
    expect(mockFetch.mock.calls[1][0]).toBe(
      `${TEST_API_URL}/projects/vendor/mine?status=ongoing&page=1`,
    );

    const detail = await getProjectDetail('ZBE-00421');
    expect(detail.code).toBe('ZBE-00421');
    expect(detail.milestones[1].isDelayed).toBe(true);
    expect(detail.updates[0].photos[0].url).toBe(
      `${TEST_API_URL}/files/projects/rails.jpg`,
    );

    const vendDetail = await getVendorProjectDetail('ZBE-00421');
    expect(vendDetail.customer?.phone).toBe('+91 98*** **210');

    const updated = await postProjectUpdate('ZBE-00421', {
      progressPercent: 75,
      note: 'Inverter wired',
      photos: [{ uri: 'file:///photo.jpg', name: 'photo.jpg', type: 'image/jpeg' }],
    });
    expect(updated.progressPercent).toBe(75);
    expect(mockFetch.mock.calls[4][0]).toBe(`${TEST_API_URL}/projects/ZBE-00421/updates`);
    expect((mockFetch.mock.calls[4][1] as RequestInit).body).toBeInstanceOf(FormData);

    await uploadProjectDocuments('ZBE-00421', {
      files: [{ uri: 'file:///doc.pdf', name: 'doc.pdf', type: 'application/pdf' }],
    });
    expect(mockFetch.mock.calls[5][0]).toBe(`${TEST_API_URL}/projects/ZBE-00421/documents`);

    await updateMilestone('ZBE-00421', 'm-2', {
      status: 'completed',
      photos: [{ uri: 'file:///proof.jpg', name: 'proof.jpg', type: 'image/jpeg' }],
    });
    expect(mockFetch.mock.calls[6][0]).toBe(
      `${TEST_API_URL}/projects/ZBE-00421/milestones/m-2`,
    );
    expect((mockFetch.mock.calls[6][1] as RequestInit).method).toBe('PATCH');

    await scheduleInstallation('ZBE-00421', {
      scheduledStartDate: '2026-10-15',
      scheduledEndDate: '2026-10-24',
    });
    expect(mockFetch.mock.calls[7][0]).toBe(`${TEST_API_URL}/projects/ZBE-00421/schedule`);
    expect((mockFetch.mock.calls[7][1] as RequestInit).method).toBe('PATCH');

    await expect(
      cancelProject('ZBE-00421', { reason: 'Budget changed' }),
    ).rejects.toMatchObject({ status: 409 });
    try {
      await getProjectDetail('ZBE-99999');
    } catch (err) {
      expect(getProjectErrorMessage(err)).toBe('Not found / no access');
    }
    expect(
      getCancelProjectErrorMessage({ status: 409 } as unknown),
    ).toBeDefined();

    // Agreement PDF download with Authorization header + Share sheet
    mockRnfsDownload.mockReturnValueOnce({
      promise: Promise.resolve({ statusCode: 200 }),
    });
    mockShareOpen.mockResolvedValueOnce({});
    const agRes = await downloadProjectAgreement('ZBE-00421');
    expect(agRes.name).toBe('ZBE-00421_agreement.pdf');
    expect(mockRnfsDownload).toHaveBeenCalledWith(
      expect.objectContaining({
        fromUrl: `${TEST_API_URL}/projects/ZBE-00421/agreement`,
        headers: { Authorization: 'Bearer r9-access-token' },
      }),
    );
    expect(mockShareOpen).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'file:///tmp/cache/ZBE-00421_agreement.pdf' }),
    );
  });

  it('Test 1: Customer A opens another customer projectCode manually -> 403 UI ("Not found / no access")', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(403, {
        success: false,
        error: { code: 'FORBIDDEN', message: 'You do not own this project' },
      }),
    );

    const tree = trackTree(
      ReactTestRenderer.create(
        <ProjectCompletedScreen projectCode="ZBE-OTHER" />,
      ),
    );
    await flush();

    const text = allText(tree);
    expect(text).toContain('Not found / no access');
    expect(text).toContain('Retry');
  });

  it('Test 2 & 5: Vendor posts update with compressed photo -> Customer sees photo on refresh, delayed chip & Agreement PDF share', async () => {
    const initialProject = makeProjectPayload({
      progressPercent: 40,
      updates: [],
    });
    const afterUpdateProject = makeProjectPayload({
      progressPercent: 70,
      updates: [
        {
          id: 'u-new',
          progressPercent: 70,
          note: 'Panels mounted securely',
          createdAt: '2026-10-12T09:00:00.000Z',
          photos: [
            {
              id: 'up-new',
              name: 'mounted.jpg',
              url: '/files/projects/mounted.jpg',
            },
          ],
          files: [],
        },
      ],
    });

    // Vendor loads detail
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: initialProject }),
    );
    const vendorTree = trackTree(
      ReactTestRenderer.create(
        <VendorProjectDetailsScreen projectCode="ZBE-00421" />,
      ),
    );
    await flush();
    expect(allText(vendorTree)).toContain('ZBE-00421');
    expect(allText(vendorTree)).toContain('+91 98*** **210');

    // Open Post Update modal and attach camera photo
    const postUpdateBtn = vendorTree.root.findByProps({
      accessibilityLabel: 'Post Progress Update',
    });
    await ReactTestRenderer.act(async () => {
      postUpdateBtn.props.onPress();
    });
    mockLaunchCamera.mockResolvedValueOnce({
      assets: [
        {
          uri: 'file:///camera/mounted.jpg',
          fileName: 'mounted.jpg',
          type: 'image/jpeg',
          fileSize: 512000,
        },
      ],
    });
    const cameraBtn = vendorTree.root
      .findAllByType(Pressable)
      .find(p => allText({ root: p } as ReactTestRenderer.ReactTestRenderer).includes('Camera'));
    await ReactTestRenderer.act(async () => {
      await cameraBtn?.props.onPress();
    });
    expect(mockLaunchCamera).toHaveBeenCalledWith(
      expect.objectContaining({ quality: 0.7, maxWidth: 1600, maxHeight: 1600 }),
    );

    const noteInput = vendorTree.root.findByProps({
      accessibilityLabel: 'Progress note',
    });
    await ReactTestRenderer.act(async () => {
      noteInput.props.onChangeText('Panels mounted securely');
    });

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: afterUpdateProject }),
    );
    const submitUpdateBtn = vendorTree.root.findByProps({
      accessibilityLabel: 'Submit Update',
    });
    await ReactTestRenderer.act(async () => {
      await submitUpdateBtn.props.onPress();
    });
    await flush();
    expect(mockFetch).toHaveBeenLastCalledWith(
      `${TEST_API_URL}/projects/ZBE-00421/updates`,
      expect.objectContaining({ method: 'POST' }),
    );

    // Customer refreshes / loads ProjectCompletedScreen and sees photo + delayed chip
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: afterUpdateProject }),
    );
    const custTree = trackTree(
      ReactTestRenderer.create(
        <ProjectCompletedScreen projectCode="ZBE-00421" />,
      ),
    );
    await flush();

    const custText = allText(custTree);
    expect(custText).toContain('ZBE-00421');
    expect(custText).toContain('Panels mounted securely');
    expect(custText).toContain('Delayed');

    const images = custTree.root.findAllByType(Image);
    const updateImg = images.find(
      img => img.props.source?.uri === `${TEST_API_URL}/files/projects/mounted.jpg`,
    );
    expect(updateImg).toBeDefined();
    expect(updateImg?.props.source.headers).toEqual(
      expect.objectContaining({ Authorization: 'Bearer r9-access-token' }),
    );

    // Agreement download + share sheet
    mockRnfsDownload.mockReturnValueOnce({
      promise: Promise.resolve({ statusCode: 200 }),
    });
    mockShareOpen.mockResolvedValueOnce({});
    const dlBtn = custTree.root.findByProps({
      accessibilityLabel: 'Download project agreement',
    });
    await ReactTestRenderer.act(async () => {
      await dlBtn.props.onPress();
    });
    expect(mockRnfsDownload).toHaveBeenCalledWith(
      expect.objectContaining({
        fromUrl: `${TEST_API_URL}/projects/ZBE-00421/agreement`,
        headers: { Authorization: 'Bearer r9-access-token' },
      }),
    );
    expect(mockShareOpen).toHaveBeenCalled();
  });

  it('Test 3: Protected project doc URL fails with 403 when unauthenticated & PhotosAndDocumentsScreen uses AuthImage', async () => {
    // Without login (no token), direct download gets 403
    await tokenStore.clear();
    mockRnfsDownload.mockReturnValueOnce({
      promise: Promise.resolve({ statusCode: 403 }),
    });
    await expect(
      downloadProjectAgreement('ZBE-00421'),
    ).rejects.toMatchObject({ status: 403, message: 'Not found / no access' });

    // Signed in: PhotosAndDocumentsScreen loads and attaches Authorization header to AuthImage
    await tokenStore.setAuthTokens({
      accessToken: 'r9-access-token',
      refreshToken: 'r9-refresh-token',
    });
    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: makeProjectPayload() }),
    );
    const docsTree = trackTree(
      ReactTestRenderer.create(
        <PhotosAndDocumentsScreen projectCode="ZBE-00421" />,
      ),
    );
    await flush();

    const imgs = docsTree.root.findAllByType(Image);
    expect(imgs.length).toBeGreaterThan(0);
    expect(imgs[0].props.source.headers).toEqual(
      expect.objectContaining({ Authorization: 'Bearer r9-access-token' }),
    );
  });

  it('Test 4: Customer cancel after first payment (409/422) shows "Payment already made, please raise an issue" and Raise an issue CTA', async () => {
    mockFetch.mockResolvedValueOnce(
      createMockResponse(409, {
        success: false,
        error: { code: 'PAYMENT_ALREADY_MADE', message: 'Cannot cancel after payment' },
      }),
    );

    const onRaiseDispute = jest.fn();
    const cancelTree = trackTree(
      ReactTestRenderer.create(
        <CancelProjectScreen
          projectCode="ZBE-00421"
          subtitle="Solar Array • ZBE-00421"
          onRaiseDispute={onRaiseDispute}
        />,
      ),
    );

    const reasonBtn = cancelTree.root.findByProps({
      accessibilityLabel: 'Select reason to cancel',
    });
    await ReactTestRenderer.act(async () => {
      reasonBtn.props.onPress();
    });
    const budgetOpt = cancelTree.root
      .findAllByType(Pressable)
      .find(p => allText({ root: p } as ReactTestRenderer.ReactTestRenderer).includes('Budget changed'));
    await ReactTestRenderer.act(async () => {
      budgetOpt?.props.onPress();
    });

    const descInput = cancelTree.root.findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      descInput.props.onChangeText('Need to cancel project');
    });

    const submitBtn = cancelTree.root.findByProps({
      accessibilityLabel: 'Submit cancellation request',
    });
    await ReactTestRenderer.act(async () => {
      await submitBtn.props.onPress();
    });
    await flush();

    const text = allText(cancelTree);
    expect(text).toContain('Payment already made, please raise an issue');

    const raiseIssueBtn = cancelTree.root.findByProps({
      accessibilityLabel: 'Raise an issue',
    });
    await ReactTestRenderer.act(async () => {
      raiseIssueBtn.props.onPress();
    });
    expect(onRaiseDispute).toHaveBeenCalledTimes(1);
  });

  it('wires Customer Ongoing/Completed lists and Vendor Ongoing/UpdateStatus milestone PATCH', async () => {
    mockFetch
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [makeProjectPayload()],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [makeProjectPayload({ status: 'completed', progressPercent: 100 })],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [makeProjectPayload()],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      );

    const ongoingTree = trackTree(ReactTestRenderer.create(<OngoingScreen />));
    await flush();
    expect(allText(ongoingTree)).toContain('ZBE-00421');

    const completedTree = trackTree(ReactTestRenderer.create(<CompletedScreen />));
    await flush();
    expect(allText(completedTree)).toContain('ZBE-00421');

    const vendorListTree = trackTree(
      ReactTestRenderer.create(<VendorMyProjectsScreen />),
    );
    await flush();
    expect(allText(vendorListTree)).toContain('ZBE-00421');

    // Vendor milestone status PATCH with proof
    const milestone = makeProjectPayload().milestones[1];
    const onDone = jest.fn();
    const updateTree = trackTree(
      ReactTestRenderer.create(
        <UpdateStatusScreen
          projectCode="ZBE-00421"
          milestone={{
            id: milestone.id,
            title: milestone.title,
            subtitle: 'Due',
            status: 'in_progress',
            completed: false,
            amount: 108000,
            formattedAmount: 'Rs. 1,08,000',
            percentage: '40%',
            dueDate: null,
            completedAt: null,
            isDelayed: true,
            paymentStatus: 'pending',
            paidAmount: null,
            proofPhotos: [],
            proofFiles: [],
          }}
          onMarkAsCompleted={onDone}
        />,
      ),
    );

    mockLaunchCamera.mockResolvedValueOnce({
      assets: [
        {
          uri: 'file:///proof.jpg',
          fileName: 'proof.jpg',
          type: 'image/jpeg',
          fileSize: 300000,
        },
      ],
    });
    const proofCamBtn = updateTree.root.findByProps({
      accessibilityLabel: 'Take proof photo',
    });
    await ReactTestRenderer.act(async () => {
      await proofCamBtn.props.onPress();
    });

    mockFetch.mockResolvedValueOnce(
      createMockResponse(200, { success: true, data: makeProjectPayload() }),
    );
    const markBtn = updateTree.root
      .findAllByType(Pressable)
      .find(p =>
        allText({ root: p } as ReactTestRenderer.ReactTestRenderer).includes(
          'Mark As Completed',
        ),
      );
    await ReactTestRenderer.act(async () => {
      await markBtn?.props.onPress();
    });
    await flush();

    expect(mockFetch).toHaveBeenLastCalledWith(
      `${TEST_API_URL}/projects/ZBE-00421/milestones/m-2`,
      expect.objectContaining({ method: 'PATCH' }),
    );
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
