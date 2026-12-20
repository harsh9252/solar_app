import React from 'react';
import {
  Alert,
  AppState,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
} from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
  getThreadMessages,
  getThreads,
  markThreadRead,
  mergeAndDedupeMessages,
  sendMessage,
} from '../src/api/chat';
import { ApiError } from '../src/api/errors';
import {
  resetTokenCacheForTesting,
  setSecureStorageBackend,
  tokenStore,
} from '../src/api/tokenStore';
import { AuthProvider } from '../src/controllers/AuthContext';
import { ChatProvider } from '../src/controllers/ChatContext';
import { resetMemoryStorageForTesting } from '../src/utils/storage';
import ChatScreen from '../src/views/screens/Customer/ChatScreen';
import ChatConversationScreen from '../src/views/screens/Customer/ChatConversationScreen';
import VendorChatScreen from '../src/views/screens/Vendor/VendorChatScreen';
import VendorChatConversationScreen from '../src/views/screens/Vendor/VendorChatConversationScreen';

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
  };
}

function getAllText(root: ReactTestRenderer.ReactTestInstance): string {
  return root
    .findAllByType(Text)
    .map(node => {
      const ch = node.props.children;
      return Array.isArray(ch) ? ch.join('') : String(ch ?? '');
    })
    .join(' | ');
}

function getApiCalls(fetchMock: jest.Mock): Array<{ url: string; method: string }> {
  return fetchMock.mock.calls.map(([url, init]) => ({
    url: String(url),
    method: String((init as RequestInit)?.method || 'GET').toUpperCase(),
  }));
}

async function flushMicrotasks(ticks = 6): Promise<void> {
  for (let i = 0; i < ticks; i += 1) {
    await ReactTestRenderer.act(async () => {
      await Promise.resolve();
    });
  }
}

describe('Phase R10: Project Chat (REST + Foreground Polling)', () => {
  let memorySecureStore: Record<string, string> = {};
  let appStateListeners: Array<(state: string) => void> = [];
  let appStateSpy: jest.SpyInstance;
  let alertSpy: jest.SpyInstance;
  let lastAppendedAttachmentName: string | undefined;
  let formDataAppendSpy: jest.SpyInstance;

  beforeEach(async () => {
    jest.clearAllMocks();
    memorySecureStore = {};
    lastAppendedAttachmentName = undefined;
    resetMemoryStorageForTesting();
    resetTokenCacheForTesting();

    const origAppend = FormData.prototype.append;
    formDataAppendSpy = jest
      .spyOn(FormData.prototype, 'append')
      .mockImplementation(function (this: FormData, key: string, value: unknown) {
        if (key === 'attachments[]' && value && typeof value === 'object' && 'name' in value) {
          lastAppendedAttachmentName = String((value as { name?: string }).name);
        }
        return origAppend.call(this, key, value as Blob);
      });

    setSecureStorageBackend({
      getItem: async key => memorySecureStore[key] ?? null,
      setItem: async (key, val) => {
        memorySecureStore[key] = val;
      },
      removeItem: async key => {
        delete memorySecureStore[key];
      },
    });

    await tokenStore.setAuthTokens({
      accessToken: 'chat-access-token',
      refreshToken: 'chat-refresh-token',
    });

    (globalThis as Record<string, unknown>).EXPO_PUBLIC_API_URL = TEST_API_URL;

    appStateListeners = [];
    (AppState as unknown as { currentState: string }).currentState = 'active';
    appStateSpy = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_event: string, cb: (state: string) => void) => {
        appStateListeners.push(cb);
        return {
          remove: () => {
            appStateListeners = appStateListeners.filter(fn => fn !== cb);
          },
        } as unknown as ReturnType<typeof AppState.addEventListener>;
      });

    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    appStateSpy.mockRestore();
    alertSpy.mockRestore();
    formDataAppendSpy.mockRestore();
  });

  it('API service: getThreads, getThreadMessages (?after&limit), sendMessage (5MB PDF ok, 15MB blocked, .exe 400), markThreadRead POST, 403 outsider, dedupe', async () => {
    const fetchMock = jest.fn(async (input: string, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();

      if (url === `${TEST_API_URL}/chat/threads` && method === 'GET') {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 't-1',
              projectCode: 'ZBE-00101',
              projectTitle: '5kW Hybrid Solar',
              participant: {
                name: 'GreenPower India',
                avatarUrl: '/files/avatars/gp.png',
              },
              lastMessage: {
                id: 'm-10',
                text: 'Site visit confirmed',
                createdAt: '2026-12-20T09:15:00.000Z',
              },
              unreadCount: 2,
              projectStatus: 'ongoing',
            },
          ],
        });
      }

      if (
        url === `${TEST_API_URL}/chat/threads/t-1/messages?limit=50&after=m-10` &&
        method === 'GET'
      ) {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'm-11',
              threadId: 't-1',
              senderId: 'vendor-1',
              senderRole: 'vendor',
              text: 'Please check quote',
              attachments: [
                {
                  id: 'att-1',
                  name: 'quote.pdf',
                  url: '/files/chat/quote.pdf',
                  mimeType: 'application/pdf',
                },
              ],
              createdAt: '2026-12-20T09:20:00.000Z',
            },
          ],
        });
      }

      if (url === `${TEST_API_URL}/chat/threads/t-1/messages` && method === 'POST') {
        const body = init?.body;
        if (typeof body === 'string') {
          return createMockResponse(201, {
            success: true,
            data: {
              id: 'm-12',
              threadId: 't-1',
              senderRole: 'customer',
              text: JSON.parse(body).text,
              createdAt: '2026-12-20T09:21:00.000Z',
            },
          });
        }
        // Multipart upload check
        const fd = body as FormData & { _parts?: Array<[string, unknown]> };
        const entries: Array<[string, unknown]> = Array.isArray(fd._parts)
          ? fd._parts
          : typeof (fd as unknown as { entries?: () => Iterable<[string, unknown]> }).entries === 'function'
            ? Array.from((fd as unknown as { entries: () => Iterable<[string, unknown]> }).entries())
            : [];
        const hasAttachment = entries.some(([k]) => k === 'attachments[]');
        const fileName = lastAppendedAttachmentName || 'doc.pdf';
        if (hasAttachment && fileName.endsWith('.exe')) {
          return createMockResponse(400, {
            success: false,
            error: {
              code: 'INVALID_FILE_TYPE',
              message: 'Unsupported file type (.exe). Only images and PDF are allowed.',
            },
          });
        }
        return createMockResponse(201, {
          success: true,
          data: {
            id: 'm-13',
            threadId: 't-1',
            senderRole: 'customer',
            text: '',
            attachments: [
              {
                id: 'att-2',
                name: fileName,
                url: '/files/chat/doc.pdf',
                mimeType: 'application/pdf',
              },
            ],
            createdAt: '2026-12-20T09:22:00.000Z',
          },
        });
      }

      if (url === `${TEST_API_URL}/chat/threads/t-1/read` && method === 'POST') {
        return createMockResponse(200, {
          success: true,
          data: { unreadCount: 0 },
        });
      }

      if (
        url === `${TEST_API_URL}/chat/threads/t-outsider/messages?limit=50` &&
        method === 'GET'
      ) {
        return createMockResponse(403, {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'You are not a participant of this chat thread.',
          },
        });
      }

      return createMockResponse(404, {
        success: false,
        error: { code: 'NOT_FOUND', message: 'Not found' },
      });
    });

    (globalThis as Record<string, unknown>).fetch = fetchMock;

    // 1. Threads
    const threads = await getThreads();
    expect(threads).toHaveLength(1);
    expect(threads[0].name).toBe('GreenPower India');
    expect(threads[0].projectCode).toBe('ZBE-00101');
    expect(threads[0].unreadCount).toBe(2);
    expect(threads[0].avatarUrl).toBe(`${TEST_API_URL}/files/avatars/gp.png`);

    // 2. Messages with ?after=m-10&limit=50
    const msgs = await getThreadMessages('t-1', {
      after: 'm-10',
      limit: 50,
      currentRole: 'customer',
    });
    expect(msgs).toHaveLength(1);
    expect(msgs[0].sender).toBe('other');
    expect(msgs[0].attachments[0].url).toBe(`${TEST_API_URL}/files/chat/quote.pdf`);
    expect(msgs[0].attachments[0].fileType).toBe('PDF');

    // 3. Text send
    const textMsg = await sendMessage('t-1', {
      text: 'Hello vendor',
      currentRole: 'customer',
    });
    expect(textMsg.id).toBe('m-12');
    expect(textMsg.text).toBe('Hello vendor');

    // 4. 5MB PDF ok
    const pdfMsg = await sendMessage('t-1', {
      attachments: [
        {
          uri: 'file:///tmp/site_plan.pdf',
          name: 'site_plan.pdf',
          type: 'application/pdf',
          size: 5 * 1024 * 1024,
        },
      ],
      currentRole: 'customer',
    });
    expect(pdfMsg.id).toBe('m-13');
    expect(pdfMsg.attachments[0].name).toBe('site_plan.pdf');

    // Verify no manual Content-Type on FormData
    const postCalls = fetchMock.mock.calls.filter(
      ([u, i]) =>
        String(u).endsWith('/chat/threads/t-1/messages') &&
        (i as RequestInit)?.method === 'POST' &&
        typeof (i as RequestInit)?.body !== 'string',
    );
    const multipartHeaders = (postCalls[0][1] as RequestInit)
      .headers as Record<string, string>;
    expect(multipartHeaders['Content-Type']).toBeUndefined();
    expect(multipartHeaders.Authorization).toBe('Bearer chat-access-token');

    // 5. 15MB file blocked on client without network call
    const callsBefore15Mb = fetchMock.mock.calls.length;
    await expect(
      sendMessage('t-1', {
        attachments: [
          {
            uri: 'file:///tmp/huge.pdf',
            name: 'huge.pdf',
            type: 'application/pdf',
            size: 15 * 1024 * 1024,
          },
        ],
      }),
    ).rejects.toThrow(/10 MB limit/i);
    expect(fetchMock.mock.calls.length).toBe(callsBefore15Mb);

    // 6. .exe rejected by server with 400
    await expect(
      sendMessage('t-1', {
        attachments: [
          {
            uri: 'file:///tmp/malware.exe',
            name: 'malware.exe',
            type: 'application/octet-stream',
            size: 1024,
          },
        ],
      }),
    ).rejects.toThrow(/Unsupported file type/i);

    // 7. markThreadRead uses POST
    const readRes = await markThreadRead('t-1');
    expect(readRes.success).toBe(true);

    // 8. Outsider token 403
    try {
      await getThreadMessages('t-outsider');
      throw new Error('Expected 403');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(403);
      expect((err as ApiError).message).toMatch(/not a participant/i);
    }

    // 9. Dedupe by id
    const merged = mergeAndDedupeMessages(
      [
        {
          id: 'm-1',
          threadId: 't-1',
          sender: 'user',
          senderId: null,
          senderRole: 'customer',
          senderName: null,
          text: 'First',
          attachments: [],
          createdAt: '2026-12-20T09:00:00.000Z',
          time: '9:00 AM',
          status: 'sent',
        },
      ],
      [
        {
          id: 'm-1',
          threadId: 't-1',
          sender: 'user',
          senderId: null,
          senderRole: 'customer',
          senderName: null,
          text: 'First',
          attachments: [],
          createdAt: '2026-12-20T09:00:00.000Z',
          time: '9:00 AM',
          status: 'sent',
        },
        {
          id: 'm-2',
          threadId: 't-1',
          sender: 'other',
          senderId: null,
          senderRole: 'vendor',
          senderName: null,
          text: 'Second',
          attachments: [],
          createdAt: '2026-12-20T09:01:00.000Z',
          time: '9:01 AM',
          status: 'sent',
        },
      ],
    );
    expect(merged.map(m => m.id)).toEqual(['m-1', 'm-2']);
  });

  it('Room polling: loads history, marks read on open, polls ?after=<lastId> every 5s in foreground only, stops in background, dedupes & marks read on incoming message', async () => {
    jest.useFakeTimers({
      doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'],
    });

    let pollCount = 0;
    const fetchMock = jest.fn(async (input: string, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();

      if (url === `${TEST_API_URL}/chat/threads/t-1/messages?limit=50`) {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: '100',
              threadId: 't-1',
              senderRole: 'customer',
              text: 'Initial message',
              createdAt: '2026-12-20T10:00:00.000Z',
            },
          ],
        });
      }

      if (url === `${TEST_API_URL}/chat/threads/t-1/messages?limit=50&after=100`) {
        pollCount += 1;
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: '100',
              threadId: 't-1',
              senderRole: 'customer',
              text: 'Initial message',
              createdAt: '2026-12-20T10:00:00.000Z',
            },
            {
              id: '101',
              threadId: 't-1',
              senderRole: 'vendor',
              text: 'Reply from vendor',
              attachments: [
                {
                  id: 'img-1',
                  name: 'site.jpg',
                  url: '/files/chat/site.jpg',
                  mimeType: 'image/jpeg',
                },
              ],
              createdAt: '2026-12-20T10:00:05.000Z',
            },
          ],
        });
      }

      if (url === `${TEST_API_URL}/chat/threads/t-1/messages?limit=50&after=101`) {
        pollCount += 1;
        return createMockResponse(200, { success: true, data: [] });
      }

      if (url === `${TEST_API_URL}/chat/threads/t-1/read` && method === 'POST') {
        return createMockResponse(200, { success: true, data: { unreadCount: 0 } });
      }

      return createMockResponse(404, { success: false, error: { message: 'Not found' } });
    });

    (globalThis as Record<string, unknown>).fetch = fetchMock;

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <ChatConversationScreen
          threadId="t-1"
          vendorName="GreenPower India"
          vendorTag="5kW Hybrid (ZBE-00101)"
          isFocused={true}
        />,
      );
    });
    await flushMicrotasks();

    expect(getAllText(tree.root)).toContain('Initial message');
    // Marked read on open
    const readCallsAfterOpen = getApiCalls(fetchMock).filter(c =>
      c.url.endsWith('/chat/threads/t-1/read'),
    );
    expect(readCallsAfterOpen).toHaveLength(1);

    // Advance 5 seconds -> poll ?after=100
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5000);
    });
    await flushMicrotasks();

    expect(pollCount).toBe(1);
    const screenText = getAllText(tree.root);
    expect(screenText).toContain('Reply from vendor');
    // Deduplicated: 'Initial message' appears only once
    expect(screenText.match(/Initial message/g)?.length).toBe(1);

    // AuthImage rendered for /files/chat/site.jpg with Authorization header (never token in URL)
    const images = tree.root.findAllByType(Image);
    const chatImg = images.find(img =>
      String(img.props.source?.uri || '').includes('/files/chat/site.jpg'),
    );
    expect(chatImg).toBeDefined();
    expect(chatImg?.props.source.uri).toBe(`${TEST_API_URL}/files/chat/site.jpg`);
    expect(chatImg?.props.source.headers.Authorization).toBe(
      'Bearer chat-access-token',
    );

    // Marked read again when incoming vendor message arrived
    const readCallsAfterNewMsg = getApiCalls(fetchMock).filter(c =>
      c.url.endsWith('/chat/threads/t-1/read'),
    );
    expect(readCallsAfterNewMsg.length).toBe(2);

    // Move app to background -> polling MUST stop
    await ReactTestRenderer.act(async () => {
      (AppState as unknown as { currentState: string }).currentState = 'background';
      appStateListeners.forEach(cb => cb('background'));
    });

    const pollsBeforeBg = pollCount;
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(15000);
    });
    await flushMicrotasks();
    expect(pollCount).toBe(pollsBeforeBg);

    // Return to foreground -> polling resumes
    await ReactTestRenderer.act(async () => {
      (AppState as unknown as { currentState: string }).currentState = 'active';
      appStateListeners.forEach(cb => cb('active'));
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5000);
    });
    await flushMicrotasks();
    expect(pollCount).toBe(pollsBeforeBg + 1);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('Optimistic send + retry on failure and attachment validation in VendorChatConversationScreen', async () => {
    jest.useFakeTimers({
      doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'],
    });
    let shouldFailNextPost = true;
    const fetchMock = jest.fn(async (input: string, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();

      if (url === `${TEST_API_URL}/chat/threads/t-2/messages?limit=50`) {
        return createMockResponse(200, { success: true, data: [] });
      }
      if (url === `${TEST_API_URL}/chat/threads/t-2/read` && method === 'POST') {
        return createMockResponse(200, { success: true, data: { unreadCount: 0 } });
      }
      if (url === `${TEST_API_URL}/chat/threads/t-2/messages` && method === 'POST') {
        if (shouldFailNextPost) {
          shouldFailNextPost = false;
          return createMockResponse(500, {
            success: false,
            error: { code: 'SERVER_ERROR', message: 'Temporary server error' },
          });
        }
        return createMockResponse(201, {
          success: true,
          data: {
            id: '205',
            threadId: 't-2',
            senderRole: 'vendor',
            text: 'On my way',
            createdAt: '2026-12-20T10:10:00.000Z',
          },
        });
      }
      return createMockResponse(404, { success: false, error: { message: 'Not found' } });
    });

    (globalThis as Record<string, unknown>).fetch = fetchMock;

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <VendorChatConversationScreen
          threadId="t-2"
          customerName="Akash Sangwan"
          customerTag="5kW Solar (ZBE-00202)"
        />,
      );
    });
    await flushMicrotasks();

    const input = tree.root.findByType(TextInput);
    const sendBtn = tree.root.findByProps({ accessibilityLabel: 'Send message' });

    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('On my way');
    });
    await ReactTestRenderer.act(async () => {
      sendBtn.props.onPress();
    });
    await flushMicrotasks();

    // Failed optimistic bubble shows Retry action
    expect(getAllText(tree.root)).toContain('On my way');
    expect(getAllText(tree.root)).toContain('Failed · Tap to retry');

    const retryBtn = tree.root.findByProps({
      accessibilityLabel: 'Retry sending message',
    });
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    await flushMicrotasks();

    expect(getAllText(tree.root)).not.toContain('Failed · Tap to retry');
    expect(getAllText(tree.root)).toContain('On my way');

    // Test 15MB attachment blocked via document picker
    mockPickDoc.mockResolvedValueOnce([
      {
        uri: 'file:///tmp/too_big.pdf',
        name: 'too_big.pdf',
        type: 'application/pdf',
        size: 15 * 1024 * 1024,
      },
    ]);
    const attachBtn = tree.root.findByProps({ accessibilityLabel: 'Attach file' });
    await ReactTestRenderer.act(async () => {
      attachBtn.props.onPress();
    });
    const alertButtons = alertSpy.mock.calls[0][2] as Array<{
      text: string;
      onPress?: () => void;
    }>;
    const docOption = alertButtons.find(b => b.text === 'PDF / Document');
    await ReactTestRenderer.act(async () => {
      docOption?.onPress?.();
    });
    await flushMicrotasks();

    expect(getAllText(tree.root)).toContain('exceeds the 10 MB limit');

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('Threads list, sum(unread) tab badge, mark read on open -> back clears unread to 0, 60s foreground polling', async () => {
    jest.useFakeTimers({
      doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'],
    });

    let threadsPayload = [
      {
        id: 't-1',
        projectCode: 'ZBE-00101',
        projectTitle: '5kW Solar',
        participant: { name: 'GreenPower India' },
        lastMessage: { id: 'm-1', text: 'Quote ready', createdAt: '2026-12-20T09:00:00.000Z' },
        unreadCount: 2,
        projectStatus: 'ongoing',
      },
      {
        id: 't-2',
        projectCode: 'ZBE-00102',
        projectTitle: '3kW Rooftop',
        participant: { name: 'BrightSolar Co.' },
        lastMessage: { id: 'm-2', text: 'Completed!', createdAt: '2026-12-20T08:00:00.000Z' },
        unreadCount: 3,
        projectStatus: 'completed',
      },
    ];

    const fetchMock = jest.fn(async (input: string, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();

      if (url === `${TEST_API_URL}/public/settings`) {
        return createMockResponse(200, { success: true, data: { otpLength: 4 } });
      }
      if (url === `${TEST_API_URL}/auth/me`) {
        return createMockResponse(200, {
          success: true,
          data: {
            user: { id: 'cust-1', name: 'Chandra', phone: '9999999999' },
            roles: ['customer'],
            activeRole: 'customer',
          },
        });
      }
      if (url === `${TEST_API_URL}/chat/threads` && method === 'GET') {
        return createMockResponse(200, { success: true, data: threadsPayload });
      }
      if (url === `${TEST_API_URL}/chat/threads/t-1/messages?limit=50`) {
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'm-1',
              threadId: 't-1',
              senderRole: 'vendor',
              text: 'Quote ready',
              createdAt: '2026-12-20T09:00:00.000Z',
            },
          ],
        });
      }
      if (url === `${TEST_API_URL}/chat/threads/t-1/read` && method === 'POST') {
        threadsPayload = threadsPayload.map(t =>
          t.id === 't-1' ? { ...t, unreadCount: 0 } : t,
        );
        return createMockResponse(200, { success: true, data: { unreadCount: 0 } });
      }
      return createMockResponse(200, { success: true, data: [] });
    });

    (globalThis as Record<string, unknown>).fetch = fetchMock;

    let tree!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      tree = ReactTestRenderer.create(
        <AuthProvider>
          <ChatProvider>
            <ChatScreen />
          </ChatProvider>
        </AuthProvider>,
      );
    });
    await flushMicrotasks(10);

    // Sum of unread (2 + 3 = 5) shown on Chats tab badge
    const badge5 = tree.root.findByProps({
      accessibilityLabel: '5 unread messages',
    });
    expect(badge5).toBeDefined();
    expect(getAllText(tree.root)).toContain('GreenPower India');
    expect(getAllText(tree.root)).toContain('BrightSolar Co.');

    // Open thread t-1 -> marks read -> go back -> sum(unread) = 3, t-1 unread = 0
    const threadBtn = tree.root.findByProps({
      accessibilityLabel: 'GreenPower India, 5kW Solar (ZBE-00101)',
    });
    await ReactTestRenderer.act(async () => {
      threadBtn.props.onPress();
    });
    await flushMicrotasks(8);

    expect(getAllText(tree.root)).toContain('Quote ready');

    const backBtn = tree.root.findByProps({ accessibilityLabel: 'Back' });
    await ReactTestRenderer.act(async () => {
      backBtn.props.onPress();
    });
    await flushMicrotasks(8);

    const badge3 = tree.root.findByProps({
      accessibilityLabel: '3 unread messages',
    });
    expect(badge3).toBeDefined();

    // Verify 60s foreground poll refreshes thread list
    const threadsCallsBefore60s = getApiCalls(fetchMock).filter(c =>
      c.url.endsWith('/chat/threads'),
    ).length;

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(60000);
    });
    await flushMicrotasks(6);

    const threadsCallsAfter60s = getApiCalls(fetchMock).filter(c =>
      c.url.endsWith('/chat/threads'),
    ).length;
    expect(threadsCallsAfter60s).toBeGreaterThan(threadsCallsBefore60s);

    // Pull-to-refresh works
    const scroll = tree.root.findAllByType(ScrollView)[0];
    const rc = scroll.props.refreshControl as React.ReactElement<
      React.ComponentProps<typeof RefreshControl>
    >;
    await ReactTestRenderer.act(async () => {
      rc.props.onRefresh?.();
    });
    await flushMicrotasks(6);

    await ReactTestRenderer.act(async () => {
      tree.unmount();
    });
  });

  it('VendorChatScreen renders threads, supports Retry on error, and filters by status', async () => {
    jest.useFakeTimers({
      doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'],
    });
    let failFirst = true;
    const fetchMock = jest.fn(async (input: string) => {
      const url = String(input);
      if (url === `${TEST_API_URL}/chat/threads`) {
        if (failFirst) {
          failFirst = false;
          return createMockResponse(500, {
            success: false,
            error: { code: 'SERVER_ERROR', message: 'Server error' },
          });
        }
        return createMockResponse(200, {
          success: true,
          data: [
            {
              id: 'vt-1',
              projectCode: 'ZBE-00301',
              projectTitle: '10kW Commercial',
              participant: { name: 'Akash Sangwan' },
              lastMessage: { id: 'vm-1', text: 'When is inspection?' },
              unreadCount: 1,
              projectStatus: 'ongoing',
            },
            {
              id: 'vt-2',
              projectCode: 'ZBE-00302',
              projectTitle: '3kW Residential',
              participant: { name: 'Priya Gupta' },
              lastMessage: { id: 'vm-2', text: 'Thanks for installing!' },
              unreadCount: 0,
              projectStatus: 'completed',
            },
          ],
        });
      }
      return createMockResponse(200, { success: true, data: [] });
    });

    (globalThis as Record<string, unknown>).fetch = fetchMock;

    let tree: ReactTestRenderer.ReactTestRenderer | undefined;
    try {
      await ReactTestRenderer.act(async () => {
        tree = ReactTestRenderer.create(<VendorChatScreen />);
      });
      await flushMicrotasks(6);

      // Error banner + Retry shown
      const retryBtn = tree!.root.findByProps({ accessibilityLabel: 'Retry' });
      await ReactTestRenderer.act(async () => {
        retryBtn.props.onPress();
      });
      await flushMicrotasks(6);

      expect(getAllText(tree!.root)).toContain('Akash Sangwan');
      expect(getAllText(tree!.root)).toContain('Priya Gupta');

      // Filter to Completed
      const completedPill = tree!.root
        .findAllByProps({ accessibilityRole: 'button' })
        .find(p => {
          const texts = p.findAllByType(Text);
          return texts.some(t => t.props.children === 'Completed');
        });
      expect(completedPill).toBeDefined();
      await ReactTestRenderer.act(async () => {
        completedPill?.props.onPress();
      });
      await flushMicrotasks(4);

      expect(getAllText(tree!.root)).not.toContain('Akash Sangwan');
      expect(getAllText(tree!.root)).toContain('Priya Gupta');
    } finally {
      if (tree) {
        await ReactTestRenderer.act(async () => {
          tree?.unmount();
        });
      }
    }
  });
});
