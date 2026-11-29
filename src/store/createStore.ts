import {useSyncExternalStore} from 'react';
import {storage} from './storage';

export type Store<T> = {
  get: () => T;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
  /** Subscribe to one slice. The selector must return a stable reference (a field, not a new object). */
  use: <S>(selector: (state: T) => S) => S;
};

/** A tiny MMKV-backed store: synchronous reads at startup, writes persisted on every change. */
export function createStore<T extends object>(key: string, initial: T): Store<T> {
  let state = initial;
  try {
    const raw = storage.getString(key);
    if (raw) {
      // Spread over defaults so fields added in later versions get their default.
      state = {...initial, ...JSON.parse(raw)};
    }
  } catch {
    state = initial;
  }

  const listeners = new Set<() => void>();
  const get = () => state;
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const set: Store<T>['set'] = next => {
    const value = typeof next === 'function' ? (next as (c: T) => T)(state) : next;
    if (value === state) {
      return;
    }
    state = value;
    try {
      storage.set(key, JSON.stringify(state));
    } catch {
      // Keep working in memory if the disk write fails.
    }
    listeners.forEach(listener => listener());
  };
  const use = <S,>(selector: (s: T) => S) =>
    useSyncExternalStore(subscribe, () => selector(state), () => selector(initial));

  return {get, set, subscribe, use};
}
