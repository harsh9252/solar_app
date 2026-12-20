import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  confirmVendorSettlement,
  downloadInvoicePdf,
  getInvoices,
  getMyPayments,
  getProjectPayments,
  getVendorSummary,
  payLegacySchedule,
  payMilestone,
  payPlatformFee,
  submitMilestoneProof,
} from '../src/api/payments';
import { paymentGateway } from '../src/api/paymentGateway';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { resetMemoryStorageForTesting } from '../src/utils/storage';
import StatusBadge from '../src/views/components/common/StatusBadge';
import ProjectCompletedScreen from '../src/views/screens/Customer/My Project/ProjectCompletedScreen';
import VendorMyRevenueScreen from '../src/views/screens/Vendor/VendorMyRevenueScreen';

const TEST_API_URL = 'https://zbe-api.onrender.com/api/v1';

const mockDownloadFile = jest.fn(async () => ({
  uri: 'file:///cache/INV-2026-001.pdf',
  status: 200,
}));
const mockShareAsync = jest.fn(async () => undefined);
const mockPickDoc = jest.fn(async () => [
  {
    uri: 'file:///tmp/neft-receipt.pdf',
    name: 'neft-receipt.pdf',
    type: 'application/pdf',
    size: 256 * 1024,
  },
]);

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
  CachesDirectoryPath: '/tmp/caches',
  downloadFile: (...args: unknown[]) => ({
    promise: (async () => {
      const res = await mockDownloadFile(...args);
      return { statusCode: res.status };
    })(),
  }),
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: (...args: unknown[]) => mockShareAsync(...args),
  },
  open: (...args: unknown[]) => mockShareAsync(...args),
}));

jest.mock('@react-native-documents/picker', () => ({
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
  isErrorWithCode: () => false,
  pick: (...args: unknown[]) => mockPickDoc(...args),
  types: { images: 'image/*', pdf: 'application/pdf' },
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

const mountedTrees: ReactTestRenderer.ReactTestRenderer[] = [];
function trackTree(tree: ReactTestRenderer.ReactTestRenderer) {
  mountedTrees.push(tree);
  return tree;
}

describe('Phase R11: Payments, Invoices, Vendor Wallet & Settlements', () => {
  const memorySecrets = new Map<string, string>();
  let fetchMock: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env.EXPO_PUBLIC_API_URL = TEST_API_URL;
    memorySecrets.clear();
    resetMemoryStorageForTesting();
    resetTokenCacheForTesting();
    setSecureStorageBackend({
      getItem: async key => memorySecrets.get(key) ?? null,
      setItem: async (key, val) => {
        memorySecrets.set(key, val);
      },
      deleteItem: async key => {
        memorySecrets.delete(key);
      },
    });
    await tokenStore.setAuthTokens({
      accessToken: 'access-token-r11',
      refreshToken: 'refresh-token-r11',
    });

    fetchMock = jest.fn();
    (globalThis as unknown as { fetch: jest.Mock }).fetch = fetchMock;
  });

  afterEach(async () => {
    await ReactTestRenderer.act(async () => {
      while (mountedTrees.length > 0) {
        mountedTrees.pop()?.unmount();
      }
    });
  });

  it('covers all 10 /payments/* endpoints, paymentGateway adapter, file validation, and protected PDF download', async () => {
    fetchMock
      // 1. GET /payments/mine
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'pay-1',
              type: 'milestone',
              title: 'Advance Milestone',
              projectCode: 'ZBE-00421',
              amount: '150000.50',
              status: 'paid',
              paymentMethod: 'online',
              transactionId: 'TXN-1001',
              paidAt: '2026-12-20T10:00:00Z',
            },
          ],
          meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
        }),
      )
      // 2. GET /payments/project/:code
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            projectCode: 'ZBE-00421',
            totalAmount: '300000',
            paidAmount: '150000',
            pendingAmount: '150000',
            status: 'pending',
            milestones: [
              {
                id: 'ms-1',
                title: 'Booking Advance',
                percentage: 50,
                amount: '150000',
                status: 'paid',
              },
              {
                id: 'ms-2',
                title: 'Material Delivery',
                percentage: 50,
                amount: '150000',
                status: 'pending',
                dueDate: '2026-12-28T00:00:00Z',
              },
            ],
          },
        }),
      )
      // 3. POST /payments/milestone/:id/pay (via gateway adapter)
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            paymentStatus: 'paid',
            transactionId: 'TXN-2002',
            invoiceId: 'inv-2',
          },
        }),
      )
      // 4. POST /payments/milestone/:id/proof
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            status: 'proof_submitted',
            proofUrl: '/files/payments/proof-1.pdf',
          },
        }),
      )
      // 5. POST /payments/schedules/:scheduleId/pay (legacy)
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { paymentStatus: 'paid', transactionId: 'TXN-LEG' },
        }),
      )
      // 6. POST /payments/fee
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { paymentStatus: 'paid', transactionId: 'TXN-FEE-1', amount: '200' },
        }),
      )
      // 7. GET /payments/invoices
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'inv-1',
              number: 'INV-ZBE-001',
              projectCode: 'ZBE-00421',
              subtotal: '127118.64',
              cgst: '11440.68',
              sgst: '11440.68',
              gstAmount: '22881.36',
              gstRate: 18,
              totalAmount: '150000',
              status: 'paid',
              issuedAt: '2026-12-20T10:00:00Z',
            },
          ],
          meta: { page: 1, limit: 20, total: 1, hasNext: false },
        }),
      )
      // 9. GET /payments/vendor/summary
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: {
            pendingBalance: '120000',
            availableBalance: '180000',
            grossEarnings: '320000',
            totalFeesDeducted: '20000',
            settlementList: [
              {
                id: 'set-1',
                projectCode: 'ZBE-00421',
                milestoneTitle: 'Booking Advance',
                grossAmount: '150000',
                feeAmount: '7500',
                netAmount: '142500',
                status: 'released',
              },
            ],
          },
        }),
      )
      // 10. POST /payments/vendor/settlements/:id/confirm
      .mockResolvedValueOnce(
        createMockResponse(200, {
          success: true,
          data: { status: 'confirmed', confirmedAt: '2026-12-20T12:00:00Z' },
        }),
      );

    // 1. History
    const mine = await getMyPayments({ status: 'paid', page: 1, limit: 20 });
    expect(mine.items).toHaveLength(1);
    expect(mine.items[0].formattedAmount).toBe('Rs. 1,50,000.50');

    // 2. Project schedule
    const proj = await getProjectPayments('ZBE-00421');
    expect(proj.formattedTotalAmount).toBe('Rs. 3,00,000');
    expect(proj.milestones).toHaveLength(2);

    // 3. Pay milestone via gateway adapter with Idempotency-Key
    const key = paymentGateway.createPaymentKey();
    const payRes = await paymentGateway.payMilestone('ms-2', {
      idempotencyKey: key,
    });
    expect(payRes.paymentStatus).toBe('paid');
    expect(fetchMock.mock.calls[2][0]).toBe(
      `${TEST_API_URL}/payments/milestone/ms-2/pay`,
    );
    expect(fetchMock.mock.calls[2][1].headers['Idempotency-Key']).toBe(key);

    // 4. Offline proof upload (valid file) + reject >10MB file
    await expect(
      submitMilestoneProof('ms-2', {
        uri: 'file:///tmp/huge.pdf',
        name: 'huge.pdf',
        type: 'application/pdf',
        size: 11 * 1024 * 1024,
      }),
    ).rejects.toThrow(/10 MB/);

    const proofRes = await submitMilestoneProof('ms-2', {
      uri: 'file:///tmp/neft.pdf',
      name: 'neft.pdf',
      type: 'application/pdf',
      size: 120_000,
    });
    expect(proofRes.status).toBe('proof_submitted');
    const proofForm = fetchMock.mock.calls[3][1].body as FormData & {
      getParts?: () => Array<{ fieldName: string }>;
    };
    if (typeof proofForm.getParts === 'function') {
      expect(proofForm.getParts().some(p => p.fieldName === 'file')).toBe(true);
    }

    // 5. Legacy schedule pay
    const leg = await payLegacySchedule('sched-1', 'key-leg');
    expect(leg.paymentStatus).toBe('paid');

    // 6. Platform fee
    const feeRes = await payPlatformFee(
      { feeType: 'capacity', requirementId: 'req-1' },
      'key-fee',
    );
    expect(feeRes.paymentStatus).toBe('paid');
    expect(fetchMock.mock.calls[5][1].headers['Idempotency-Key']).toBe('key-fee');

    // 7. Invoices with GST breakup
    const invs = await getInvoices({ projectCode: 'ZBE-00421' });
    expect(invs.items[0].formattedCgst).toBe('Rs. 11,440.68');
    expect(invs.items[0].formattedSgst).toBe('Rs. 11,440.68');

    // 8. Invoice PDF download (Authorization header, never token in URL, triggers share)
    const dl = await downloadInvoicePdf('inv-1', { invoiceNumber: 'INV-ZBE-001' });
    expect(dl.status).toBe(200);
    expect(mockDownloadFile).toHaveBeenCalledWith(
      expect.objectContaining({
        fromUrl: `${TEST_API_URL}/payments/invoices/inv-1/pdf`,
        headers: { Authorization: 'Bearer access-token-r11' },
      }),
    );
    expect(mockShareAsync).toHaveBeenCalled();

    // 9. Vendor summary
    const vSum = await getVendorSummary();
    expect(vSum.formattedAvailableBalance).toBe('Rs. 1,80,000');
    expect(vSum.formattedPendingBalance).toBe('Rs. 1,20,000');
    expect(vSum.settlementList[0].formattedFeeAmount).toBe('Rs. 7,500');
    expect(vSum.settlementList[0].formattedNetAmount).toBe('Rs. 1,42,500');

    // 10. Confirm settlement
    const cRes = await confirmVendorSettlement('set-1', 'key-set-1');
    expect(cRes.status).toBe('confirmed');
    expect(fetchMock.mock.calls[8][1].headers['Idempotency-Key']).toBe(
      'key-set-1',
    );

    // Direct payMilestone helper also works
    expect(typeof payMilestone).toBe('function');
  });

  it('renders StatusBadge for all payment statuses', async () => {
    const statuses = [
      'pending',
      'proof_submitted',
      'verified',
      'paid',
      'failed',
      'refunded',
    ];
    for (const st of statuses) {
      let tree!: ReactTestRenderer.ReactTestRenderer;
      await ReactTestRenderer.act(async () => {
        tree = trackTree(
          ReactTestRenderer.create(<StatusBadge status={st} />),
        );
      });
      expect(allText(tree).length).toBeGreaterThan(0);
    }
  });

  it('Customer ProjectCompletedScreen: schedule total matches project price, online pay is single-flight + idempotent, and invoices download PDF', async () => {
    let paid = false;
    let payCalls = 0;

    fetchMock.mockImplementation(async (url: string) => {
      if (url.endsWith('/projects/ZBE-00421')) {
        return createMockResponse(200, {
          success: true,
          data: {
            code: 'ZBE-00421',
            title: 'Rooftop Solar 5kW',
            status: 'ongoing',
            progressPercent: 40,
            totalAmount: '300000',
            paidAmount: paid ? '150000' : '0',
            pendingAmount: paid ? '150000' : '300000',
            milestones: [
              {
                id: 'ms-1',
                title: 'Booking Advance',
                amount: '150000',
                percentage: '50%',
                status: paid ? 'completed' : 'in_progress',
                paymentStatus: paid ? 'paid' : 'pending',
              },
            ],
          },
        });
      }
      if (url.endsWith('/payments/project/ZBE-00421')) {
        return createMockResponse(200, {
          success: true,
          data: {
            projectCode: 'ZBE-00421',
            totalAmount: '300000',
            paidAmount: paid ? '150000' : '0',
            pendingAmount: paid ? '150000' : '300000',
            milestones: [
              {
                id: 'ms-1',
                title: 'Booking Advance',
                percentage: 50,
                amount: '150000',
                status: paid ? 'paid' : 'pending',
              },
            ],
          },
        });
      }
      if (url.includes('/payments/invoices')) {
        return createMockResponse(200, {
          success: true,
          data: paid
            ? [
                {
                  id: 'inv-101',
                  number: 'INV-2026-101',
                  projectCode: 'ZBE-00421',
                  subtotal: '127118.64',
                  gstAmount: '22881.36',
                  gstRate: 18,
                  totalAmount: '150000',
                  status: 'paid',
                  issuedAt: '2026-12-20T10:00:00Z',
                },
              ]
            : [],
          meta: { page: 1, limit: 20, total: paid ? 1 : 0, hasNext: false },
        });
      }
      if (url.includes('/payments/mine')) {
        return createMockResponse(200, {
          success: true,
          data: paid
            ? [
                {
                  id: 'pay-101',
                  title: 'Booking Advance',
                  projectCode: 'ZBE-00421',
                  amount: '150000',
                  status: 'paid',
                  transactionId: 'TXN-999',
                  paidAt: '2026-12-20T10:00:00Z',
                },
              ]
            : [],
          meta: { page: 1, limit: 20, total: paid ? 1 : 0, hasNext: false },
        });
      }
      if (url.includes('/public/settings') || url.includes('/public/pages/')) {
        return createMockResponse(200, {
          success: true,
          data: {
            bank_name: 'HDFC Bank',
            bank_account_number: '50200012345678',
            bank_ifsc: 'HDFC0001234',
          },
        });
      }
      if (url.endsWith('/payments/milestone/ms-1/pay')) {
        payCalls += 1;
        await new Promise<void>(r => setTimeout(() => r(), 30));
        paid = true;
        return createMockResponse(200, {
          success: true,
          data: {
            paymentStatus: 'paid',
            transactionId: 'TXN-999',
            invoiceId: 'inv-101',
          },
        });
      }
      return createMockResponse(404, { success: false, error: { message: 'Not found' } });
    });

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <ProjectCompletedScreen projectCode="ZBE-00421" />,
        ),
      );
    });
    await flush();
    await flush();

    const initialText = allText(tree);
    expect(initialText).toContain('Rs. 3,00,000');
    expect(initialText).toContain('Booking Advance');

    // Open payment sheet via Pay Now
    const payNowBtn = tree.root.findByProps({ accessibilityLabel: 'Pay Now' });
    await ReactTestRenderer.act(async () => {
      payNowBtn.props.onPress();
    });
    await flush();

    // Tap confirm twice rapidly -> single-flight guarantees only 1 POST
    const confirmPayBtn = tree.root.findByProps({
      accessibilityLabel: 'Confirm Online Payment',
    });
    await ReactTestRenderer.act(async () => {
      confirmPayBtn.props.onPress();
      confirmPayBtn.props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await new Promise<void>(r => setTimeout(() => r(), 60));
    });
    await flush();

    expect(payCalls).toBe(1);
    const updatedText = allText(tree);
    expect(updatedText).toContain('Paid');
    expect(updatedText).toContain('INV-2026-101');
    expect(updatedText).toContain('Rs. 1,50,000');

    // Download invoice PDF
    const pdfBtn = tree.root.findByProps({
      accessibilityLabel: 'Download invoice INV-2026-101',
    });
    await ReactTestRenderer.act(async () => {
      await pdfBtn.props.onPress();
    });
    expect(mockDownloadFile).toHaveBeenCalledWith(
      expect.objectContaining({
        fromUrl: `${TEST_API_URL}/payments/invoices/inv-101/pdf`,
        headers: { Authorization: 'Bearer access-token-r11' },
      }),
    );
    expect(mockShareAsync).toHaveBeenCalled();
  });

  it('MilestonePaymentModal offline proof reuses same Idempotency-Key on retry and sets proof_submitted', async () => {
    let currentStatus = 'pending';
    const capturedKeys: string[] = [];

    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/projects/ZBE-00422')) {
        return createMockResponse(200, {
          success: true,
          data: {
            code: 'ZBE-00422',
            title: 'Battery System',
            status: 'ongoing',
            totalAmount: '100000',
            paidAmount: '0',
            pendingAmount: '100000',
            milestones: [
              {
                id: 'ms-off',
                title: 'Final Milestone',
                amount: '100000',
                status: 'in_progress',
                paymentStatus: currentStatus,
              },
            ],
          },
        });
      }
      if (url.endsWith('/payments/project/ZBE-00422')) {
        return createMockResponse(200, {
          success: true,
          data: {
            projectCode: 'ZBE-00422',
            totalAmount: '100000',
            paidAmount: '0',
            pendingAmount: '100000',
            milestones: [
              {
                id: 'ms-off',
                title: 'Final Milestone',
                amount: '100000',
                status: currentStatus,
              },
            ],
          },
        });
      }
      if (url.includes('/payments/invoices') || url.includes('/payments/mine')) {
        return createMockResponse(200, {
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, hasNext: false },
        });
      }
      if (url.includes('/public/settings')) {
        return createMockResponse(200, {
          success: true,
          data: {
            bank_name: 'ICICI Bank',
            bank_account_number: '000111222333',
            bank_ifsc: 'ICIC0000001',
          },
        });
      }
      if (url.endsWith('/payments/milestone/ms-off/proof')) {
        const headers = (init?.headers ?? {}) as Record<string, string>;
        capturedKeys.push(headers['Idempotency-Key']);
        if (capturedKeys.length === 1) {
          return createMockResponse(500, {
            success: false,
            error: { code: 'SERVER_ERROR', message: 'Temporary upload failure' },
          });
        }
        currentStatus = 'proof_submitted';
        return createMockResponse(200, {
          success: true,
          data: { status: 'proof_submitted' },
        });
      }
      return createMockResponse(200, { success: true, data: {} });
    });

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(
          <ProjectCompletedScreen projectCode="ZBE-00422" />,
        ),
      );
    });
    await flush();
    await flush();

    await ReactTestRenderer.act(async () => {
      tree.root.findByProps({ accessibilityLabel: 'Pay Now' }).props.onPress();
    });
    await flush();

    await ReactTestRenderer.act(async () => {
      tree.root
        .findByProps({ accessibilityLabel: 'Offline Bank Proof' })
        .props.onPress();
    });
    await flush();

    expect(allText(tree)).toContain('ICICI Bank');

    await ReactTestRenderer.act(async () => {
      await tree.root
        .findByProps({ accessibilityLabel: 'Pick proof PDF or file' })
        .props.onPress();
    });

    const submitProofBtn = tree.root.findByProps({
      accessibilityLabel: 'Submit Payment Proof',
    });

    // First attempt fails -> shows server error
    await ReactTestRenderer.act(async () => {
      await submitProofBtn.props.onPress();
    });
    await flush();
    expect(allText(tree)).toContain('Temporary upload failure');

    // Retry -> reuses EXACT same Idempotency-Key and succeeds
    await ReactTestRenderer.act(async () => {
      await submitProofBtn.props.onPress();
    });
    await flush();

    expect(capturedKeys).toHaveLength(2);
    expect(capturedKeys[0]).toBeTruthy();
    expect(capturedKeys[0]).toBe(capturedKeys[1]);
    expect(allText(tree)).toContain('Proof Submitted');
  });

  it('VendorMyRevenueScreen: shows pending vs available balance, gross/fee/net settlements, confirms settlement, and downloads invoice PDF', async () => {
    let confirmed = false;

    fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/payments/vendor/summary')) {
        return createMockResponse(200, {
          success: true,
          data: {
            pendingBalance: confirmed ? '0' : '142500',
            availableBalance: confirmed ? '285000' : '142500',
            grossEarnings: '300000',
            totalFeesDeducted: '15000',
            settlementList: [
              {
                id: 'set-99',
                projectCode: 'ZBE-00421',
                milestoneTitle: 'Booking Advance',
                settlementDate: '2026-12-20T00:00:00Z',
                grossAmount: '150000',
                feeAmount: '7500',
                netAmount: '142500',
                status: confirmed ? 'confirmed' : 'released',
              },
            ],
          },
        });
      }
      if (url.includes('/payments/mine')) {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'txn-v1',
              title: 'Booking Advance Settlement',
              projectCode: 'ZBE-00421',
              amount: '142500',
              status: confirmed ? 'confirmed' : 'paid',
              paidAt: '2026-12-20T10:00:00Z',
            },
          ],
          meta: { page: 1, limit: 50, total: 1, hasNext: false },
        });
      }
      if (url.includes('/payments/invoices')) {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'vinv-1',
              number: 'INV-VEND-01',
              projectCode: 'ZBE-00421',
              totalAmount: '150000',
              gstAmount: '22881.36',
              gstRate: 18,
              status: 'paid',
              issuedAt: '2026-12-20T00:00:00Z',
            },
          ],
          meta: { page: 1, limit: 30, total: 1, hasNext: false },
        });
      }
      if (url.endsWith('/payments/vendor/settlements/set-99/confirm')) {
        const headers = (init?.headers ?? {}) as Record<string, string>;
        expect(headers['Idempotency-Key']).toBeTruthy();
        confirmed = true;
        return createMockResponse(200, {
          success: true,
          data: { status: 'confirmed' },
        });
      }
      return createMockResponse(404, { success: false, error: { message: 'Not found' } });
    });

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = trackTree(
        ReactTestRenderer.create(<VendorMyRevenueScreen />),
      );
    });
    await flush();
    await flush();

    const text = allText(tree);
    expect(text).toContain('Rs. 1,42,500');
    expect(text).toContain('Platform fee deducted');
    expect(text).toContain('-Rs. 7,500');
    expect(text).toContain('Rs. 1,50,000');
    expect(text).toContain('INV-VEND-01');

    // Confirm settlement receipt
    const confirmBtn = tree.root.findByProps({
      accessibilityLabel: 'Confirm settlement set-99 received',
    });
    await ReactTestRenderer.act(async () => {
      await confirmBtn.props.onPress();
    });
    await flush();
    await flush();

    const afterText = allText(tree);
    expect(afterText).toContain('Rs. 2,85,000');
    expect(afterText).toContain('Confirmed');

    // Download vendor invoice PDF
    const pdfBtn = tree.root.findByProps({
      accessibilityLabel: 'Download invoice INV-VEND-01',
    });
    await ReactTestRenderer.act(async () => {
      await pdfBtn.props.onPress();
    });
    expect(mockDownloadFile).toHaveBeenCalledWith(
      expect.objectContaining({
        fromUrl: `${TEST_API_URL}/payments/invoices/vinv-1/pdf`,
      }),
    );
    expect(mockShareAsync).toHaveBeenCalled();
  });
});
