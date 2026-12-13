import { useSyncExternalStore } from 'react';

export interface Progress { watched: string[]; saved: string[] }

/**
 * Persistence boundary. To add accounts later, implement this against an API and pass it to
 * `createProgressStore`. `subscribe` lets a remote source push changes, as other tabs do here.
 */
export interface ProgressAdapter {
  load(): Progress | Promise<Progress>;
  save(p: Progress): void | Promise<void>;
  subscribe?(onChange: (p: Progress) => void): () => void;
}

const KEY = 'mcu-explorer:progress:v1';
const empty: Progress = { watched: [], saved: [] };

export function parseProgress(raw: string | null): Progress {
  try {
    const v = JSON.parse(raw ?? '') as Partial<Progress>;
    const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((i): i is string => typeof i === 'string'))] : []);
    return { watched: ids(v.watched), saved: ids(v.saved) };
  } catch { return empty; }
}

export const localAdapter: ProgressAdapter = {
  load: () => { try { return parseProgress(localStorage.getItem(KEY)); } catch { return empty; } },
  save: (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode or full: keep working in memory */ } },
  subscribe: (cb) => {
    if (typeof window === 'undefined') return () => {};
    const on = (e: StorageEvent) => { if (e.key === KEY || e.key === null) cb(parseProgress(e.newValue)); };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  },
};

export function createProgressStore(adapter: ProgressAdapter) {
  let state = empty;
  const listeners = new Set<() => void>();
  const set = (p: Progress) => { state = p; listeners.forEach((l) => l()); };
  const loaded = adapter.load();
  if (loaded instanceof Promise) void loaded.then(set); else state = loaded;
  adapter.subscribe?.(set);
  const update = (p: Progress) => { set(p); void adapter.save(p); };
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  return {
    get: () => state,
    subscribe: (l: () => void) => { listeners.add(l); return () => void listeners.delete(l); },
    toggleWatched: (id: string) => update({ ...state, watched: flip(state.watched, id) }),
    toggleSaved: (id: string) => update({ ...state, saved: flip(state.saved, id) }),
    save: (ids: string[]) => update({ ...state, saved: [...new Set([...state.saved, ...ids])] }),
    clear: () => update(empty),
  };
}

export const progress = createProgressStore(localAdapter);
export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.get);
