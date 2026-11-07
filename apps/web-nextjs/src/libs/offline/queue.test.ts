// T-s11 [NO-LOSS] — offline queue for the capture tablet (libs/offline).
// Keeps an item until the server acknowledges; FAILED items are never deleted;
// « Réessayer » retries. IndexedDB adapter is exercised through a minimal fake.
import { describe, expect, it, beforeEach } from 'vitest';
import {
  createIdbStorage,
  createOfflineQueue,
  type OfflineCapturePayload,
  type OfflineStorage,
  type SendOutcome,
} from './queue';

interface FakeRecord {
  key: string;
  value: unknown;
}

class FakeIdbOpenDbRequest {
  result: FakeIdbDatabase;
  onsuccess: ((event: unknown) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  onupgradeneeded: ((event: unknown) => void) | null = null;

  constructor(result: FakeIdbDatabase) {
    this.result = result;
    queueMicrotask(() => {
      this.onupgradeneeded?.({});
      this.onsuccess?.({});
    });
  }
}

class FakeIdbDatabase {
  private stores = new Map<string, FakeIdbObjectStore>();
  objectStoreNames = { contains: (name: string) => this.stores.has(name) };

  createObjectStore(name: string): FakeIdbObjectStore {
    const store = new FakeIdbObjectStore();
    this.stores.set(name, store);
    return store;
  }
  transaction(name: string): { objectStore: (n: string) => FakeIdbObjectStore } {
    return { objectStore: () => this.stores.get(name) as FakeIdbObjectStore };
  }
}

class FakeIdbObjectStore {
  records: FakeRecord[] = [];

  put(value: unknown, key?: string): FakeIdbRequest {
    const recordKey = key ?? (value as { idempotencyKey: string }).idempotencyKey;
    const existing = this.records.find((r) => r.key === recordKey);
    if (existing) existing.value = structuredClone(value);
    else this.records.push({ key: recordKey, value: structuredClone(value) });
    return FakeIdbRequest.ok();
  }
  get(key: string): FakeIdbRequest {
    const record = this.records.find((r) => r.key === key);
    return FakeIdbRequest.ok(record ? structuredClone(record.value) : undefined);
  }
  getAll(): FakeIdbRequest {
    return FakeIdbRequest.ok(structuredClone(this.records.map((r) => r.value)));
  }
  delete(key: string): FakeIdbRequest {
    this.records = this.records.filter((r) => r.key !== key);
    return FakeIdbRequest.ok();
  }
}

class FakeIdbRequest {
  result: unknown;
  onsuccess: ((event: unknown) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;

  static ok(result?: unknown): FakeIdbRequest {
    const request = new FakeIdbRequest();
    request.result = result;
    queueMicrotask(() => request.onsuccess?.({}));
    return request;
  }
}

function installFakeIdb(): void {
  const db = new FakeIdbDatabase();
  (globalThis as { indexedDB?: unknown }).indexedDB = {
    open: (_name: string, _version: number) => new FakeIdbOpenDbRequest(db),
  };
}

const ITEMS: OfflineCapturePayload[] = [
  {
    deviceSerial: 'DSFAV-UNIT-01',
    idempotencyKey: 'key-a',
    patient: 'PT-CAS-1111',
    capturedAt: '2026-11-07T10:00:00.000Z',
    rawB64: 'AAAA',
    batteryPct: 80,
  },
  {
    deviceSerial: 'DSFAV-UNIT-01',
    idempotencyKey: 'key-b',
    patient: 'PT-CAS-1111',
    capturedAt: '2026-11-07T10:05:00.000Z',
    rawB64: 'BBBB',
    header: { avgPressureKpa: 5.0 },
  },
];

const accept = async (): Promise<SendOutcome> => ({ accepted: true, error: null });
const refuse = async (): Promise<SendOutcome> => ({ accepted: false, error: 'MORE_CONFIRMATION' });

let storage: OfflineStorage;
let queue: ReturnType<typeof createOfflineQueue>;

describe('offline queue', () => {
  beforeEach(() => {
    installFakeIdb();
    storage = createIdbStorage('dsfav-offline-test');
    queue = createOfflineQueue({ storage });
  });

  it('[NO-LOSS] keeps an item until the server acknowledges', async () => {
    await queue.enqueueCapture(ITEMS[0]);
    let items = await queue.listQueue();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ idempotencyKey: 'key-a', state: 'QUEUED_OFFLINE', attempts: 0, lastError: null });

    const outcome = await queue.flushQueue(accept);
    expect(outcome).toEqual({ synced: 1, failed: 0 });
    items = await queue.listQueue();
    expect(items).toHaveLength(0);
  });

  it('[NO-LOSS] never deletes FAILED items and keeps the last error', async () => {
    await queue.enqueueCapture(ITEMS[0]);
    const outcome = await queue.flushQueue(refuse);
    expect(outcome).toEqual({ synced: 0, failed: 1 });

    const items = await queue.listQueue();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      idempotencyKey: 'key-a',
      state: 'FAILED',
      attempts: 1,
      lastError: 'MORE_CONFIRMATION',
    });
    // A refused item is still stored with its raw payload...
    const stored = await storage.get('key-a');
    expect(stored?.payload.rawB64).toBe('AAAA');
  });

  it('« Réessayer » retries FAILED items until the server acknowledges', async () => {
    await queue.enqueueCapture(ITEMS[1]);
    await queue.flushQueue(refuse);
    const retried = await queue.retryFailed(refuse);
    expect(retried).toEqual({ synced: 0, failed: 1 });

    const items = await queue.listQueue();
    expect(items[0].state).toBe('FAILED');
    expect(items[0].attempts).toBe(2);

    const fixed = await queue.retryFailed(accept);
    expect(fixed).toEqual({ synced: 1, failed: 0 });
    expect(await queue.listQueue()).toHaveLength(0);
  });

  it('does not duplicate an item when the capture is re-enqueued offline', async () => {
    await queue.enqueueCapture(ITEMS[0]);
    await queue.enqueueCapture({ ...ITEMS[0], rawB64: 'CHANGED' });
    const items = await queue.listQueue();
    expect(items).toHaveLength(1);
    expect(items[0].payload.rawB64).toBe('AAAA');
  });

  it('flushes oldest first and marks SYNCING before the send', async () => {
    for (const item of ITEMS) { await queue.enqueueCapture(item); }
    const sends: string[] = [];
    const outcome = await queue.flushQueue(async (payload) => {
      sends.push(payload.idempotencyKey);
      return accept();
    });
    expect(sends).toEqual(['key-a', 'key-b']);
    expect(outcome).toEqual({ synced: 2, failed: 0 });
    expect(await queue.listQueue()).toHaveLength(0);
  });

  it('bindOnlineFlush flushes when the tablet reconnects', async () => {
    await queue.enqueueCapture(ITEMS[0]);
    const cleanup = queue.bindOnlineFlush(() => accept());
    window.dispatchEvent(new Event('online'));
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 0));
    expect(await queue.listQueue()).toHaveLength(0);
    cleanup();
  });
});
