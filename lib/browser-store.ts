"use client";
import { useSyncExternalStore } from "react";

// localStorage can throw (private mode, blocked storage). Every access goes through these helpers.
export const store = {
  get(key: string) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key: string, value: string) { try { localStorage.setItem(key, value); notify(); } catch { /* storage unavailable */ } },
};

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
};

export const FREE_RUN_KEY = "authpilot-free-run-target";
const PROGRESS_KEY = "authpilot-progress";

let cachedRaw: string | null | undefined;
let cachedValue: Record<string, boolean> = {};
const emptyProgress: Record<string, boolean> = {};

function readProgress() {
  const raw = store.get(PROGRESS_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try { cachedValue = raw ? JSON.parse(raw) : {}; } catch { cachedValue = {}; }
  }
  return cachedValue;
}

/** Checklist progress persisted in this browser. Server render and first paint see an empty checklist. */
export function useProgress() {
  const completed = useSyncExternalStore(subscribe, readProgress, () => emptyProgress);
  const toggle = (key: string) => store.set(PROGRESS_KEY, JSON.stringify({ ...readProgress(), [key]: !readProgress()[key] }));
  return { completed, toggle };
}

/** Inputs/targets of the one anonymous free live check, newline separated. Null until it has been used. */
export function useFreeRun() {
  return useSyncExternalStore(subscribe, () => store.get(FREE_RUN_KEY), () => null);
}
