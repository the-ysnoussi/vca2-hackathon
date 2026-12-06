'use client';

// Demo session kept in localStorage: who is logged in (by code) and each code's progress.
// No real auth in the demo (docs/PLAN.md); Lane B can replace this with a server session later.
import { useMemo, useSyncExternalStore } from 'react';
import { PEOPLE, roleById, type Person, type Role } from './content';
import { SCOPE } from '@/lib/base';

/** scores: per role skill, 0..100, measured by the evaluation */
/** finished: the courses finished in the demo, last one last (drives « Félicitations » and the map after it) */
type Progress = { roleId?: string; bilanDone?: boolean; scores?: number[]; finished?: string[] };
type Store = { current: string | null; progress: Record<string, Progress> };

const KEY = `hr-demo-v1${SCOPE}`;
const EMPTY: Store = { current: null, progress: {} };
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === KEY && fn();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

function read(): Store {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return EMPTY;
  }
}

function write(next: Store) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function login(code: string) {
  const s = read();
  write({ ...s, current: code });
}

export function logout() {
  write({ ...read(), current: null });
}

export function saveProgress(patch: Progress) {
  const s = read();
  if (!s.current) return;
  write({ ...s, progress: { ...s.progress, [s.current]: { ...s.progress[s.current], ...patch } } });
}

/** Forget this person's role and bilan, so the demo can be replayed from the cards. */
export function resetProgress() {
  const s = read();
  if (!s.current) return;
  const progress = { ...s.progress };
  delete progress[s.current];
  write({ ...s, progress });
}

/** Demo tool: erase one account's data (or every account's), so its onboarding starts over. */
export function eraseDemo(code?: string) {
  if (!code) return write(EMPTY);
  const s = read();
  const progress = { ...s.progress };
  delete progress[code];
  write({ current: s.current === code ? null : s.current, progress });
}

export function progressOf(code: string): Progress {
  return read().progress[code] ?? {};
}

const noop = () => () => {};

/** False during the server render and hydration, true once we can read localStorage. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export type Session = { person: Person; role: Role | null; bilanDone: boolean; scores: number[] | null; finished: string[] } | null;

export function useSession(): Session {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY), () => null);
  return useMemo(() => {
    if (!raw) return null;
    let s: Store;
    try {
      s = { ...EMPTY, ...JSON.parse(raw) };
    } catch {
      return null;
    }
    const person = s.current ? PEOPLE[s.current] : undefined;
    if (!person) return null;
    const p = s.progress[person.code] ?? {};
    return { person, role: roleById(p.roleId), bilanDone: !!p.bilanDone, scores: p.scores ?? null, finished: p.finished ?? [] };
  }, [raw]);
}
