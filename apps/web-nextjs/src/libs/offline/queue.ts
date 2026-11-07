export interface OfflineCapturePayload {
  deviceSerial: string;
  idempotencyKey: string;
  patient: string;
  capturedAt: string;
  rawB64: string;
  batteryPct?: number;
  header?: Record<string, unknown>;
}

export type OfflineState = 'QUEUED_OFFLINE' | 'SYNCING' | 'FAILED';

export interface OfflineQueueItem {
  payload: OfflineCapturePayload;
  idempotencyKey: string;
  state: OfflineState;
  attempts: number;
  lastError: string | null;
  createdAt: number;
}

export interface OfflineStorage {
  put(item: OfflineQueueItem): Promise<void>;
  get(key: string): Promise<OfflineQueueItem | undefined>;
  getAll(): Promise<OfflineQueueItem[]>;
  delete(key: string): Promise<void>;
}

export interface SendOutcome { accepted: boolean; error: string | null }
export type SendCapture = (payload: OfflineCapturePayload) => Promise<SendOutcome>;

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

export function createIdbStorage(databaseName = 'dsfav-offline'): OfflineStorage {
  let database: Promise<IDBDatabase> | undefined;
  const open = () => {
    if (!database) {
      database = new Promise((resolve, reject) => {
        const request = indexedDB.open(databaseName, 1);
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains('captures')) {
            request.result.createObjectStore('captures', { keyPath: 'idempotencyKey' });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
      });
    }
    return database;
  };
  const store = async (mode: IDBTransactionMode) => (await open()).transaction('captures', mode).objectStore('captures');
  return {
    async put(item) { await requestResult((await store('readwrite')).put(item)); },
    async get(key) { return requestResult((await store('readonly')).get(key)); },
    async getAll() { return requestResult((await store('readonly')).getAll()); },
    async delete(key) { await requestResult((await store('readwrite')).delete(key)); },
  };
}

export function createOfflineQueue({ storage }: { storage: OfflineStorage }) {
  async function enqueueCapture(payload: OfflineCapturePayload): Promise<void> {
    const existing = await storage.get(payload.idempotencyKey);
    if (existing) return;
    await storage.put({
      payload: structuredClone(payload),
      idempotencyKey: payload.idempotencyKey,
      state: 'QUEUED_OFFLINE',
      attempts: 0,
      lastError: null,
      createdAt: Date.now(),
    });
  }

  async function listQueue(): Promise<OfflineQueueItem[]> {
    return (await storage.getAll()).sort((a, b) => a.createdAt - b.createdAt);
  }

  async function flushItems(send: SendCapture, filter: (item: OfflineQueueItem) => boolean) {
    let synced = 0;
    let failed = 0;
    for (const item of await listQueue()) {
      if (!filter(item)) continue;
      item.state = 'SYNCING';
      item.attempts += 1;
      await storage.put(item);
      try {
        const outcome = await send(item.payload);
        if (outcome.accepted) {
          await storage.delete(item.idempotencyKey);
          synced += 1;
        } else {
          item.state = 'FAILED';
          item.lastError = outcome.error ?? 'SYNC_FAILED';
          await storage.put(item);
          failed += 1;
        }
      } catch (error) {
        item.state = 'FAILED';
        item.lastError = error instanceof Error ? error.message : 'NETWORK_ERROR';
        await storage.put(item);
        failed += 1;
      }
    }
    return { synced, failed };
  }

  return {
    enqueueCapture,
    listQueue,
    flushQueue: (send: SendCapture) => flushItems(send, (item) => item.state !== 'FAILED'),
    retryFailed: (send: SendCapture) => flushItems(send, (item) => item.state === 'FAILED'),
    bindOnlineFlush(send: SendCapture) {
      const handleOnline = () => { void flushItems(send, (item) => item.state !== 'FAILED'); };
      if (typeof window !== 'undefined') window.addEventListener('online', handleOnline);
      return () => { if (typeof window !== 'undefined') window.removeEventListener('online', handleOnline); };
    },
  };
}
