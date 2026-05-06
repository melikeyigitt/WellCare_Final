import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@wc_sync_queue_v1';

let memoryQueue = null;
let loadPromise = null;

async function load() {
  if (memoryQueue) return memoryQueue;
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        memoryQueue = raw ? JSON.parse(raw) : [];
      } catch (e) {
        console.warn('[syncQueue] load failed', e);
        memoryQueue = [];
      }
      return memoryQueue;
    })();
  }
  return loadPromise;
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memoryQueue || []));
  } catch (e) {
    console.warn('[syncQueue] persist failed', e);
  }
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export async function enqueue({ table, op, payload }) {
  const q = await load();
  const item = {
    id: genId(),
    table,
    op,
    payload,
    attempts: 0,
    enqueuedAt: new Date().toISOString(),
    nextAttemptAt: new Date().toISOString(),
  };
  q.push(item);
  await persist();
  return item;
}

export async function peekDue(now = Date.now()) {
  const q = await load();
  return q.filter((i) => Date.parse(i.nextAttemptAt) <= now);
}

export async function size() {
  const q = await load();
  return q.length;
}

export async function remove(id) {
  const q = await load();
  const idx = q.findIndex((i) => i.id === id);
  if (idx >= 0) {
    q.splice(idx, 1);
    await persist();
  }
}

export async function backoff(id) {
  const q = await load();
  const item = q.find((i) => i.id === id);
  if (!item) return;
  item.attempts += 1;
  const delayMs = Math.min(5 * 60 * 1000, 1000 * Math.pow(2, item.attempts));
  item.nextAttemptAt = new Date(Date.now() + delayMs).toISOString();
  await persist();
}

export async function clear() {
  memoryQueue = [];
  await persist();
}
