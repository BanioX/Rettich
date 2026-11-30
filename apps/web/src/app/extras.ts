import { useSyncExternalStore } from 'react';

/**
 * Rettich starts with «Einfach», the bare minimum (ADR-0099); «Normal» shows the essentials, and everything else is an extra a person switches on
 * under «Einstellungen › Funktionen», as a whole («Erweitert») or group by group (ADR-0095). Hiding an extra hides
 * its entry points only: its data stays, in the database and in the backup.
 */
export const EXTRA_GROUPS = [
  'household',
  'spots',
  'organize',
  'cooking',
  'nutrition',
  'insights',
  'routines',
  'hints',
] as const;

export type ExtraGroup = (typeof EXTRA_GROUPS)[number];

export interface ExtrasState {
  /** «Einfach» (ADR-0099): Start shows only «Heute essen» and «Einkauf»; no extra is shown. */
  simple: boolean;
  /** «Erweitert»: off shows «Normal» only, whatever the groups say. */
  on: boolean;
  groups: Record<ExtraGroup, boolean>;
}

const KEY = 'fridgeai:extras';
const CHANGE = 'rettich-extras-change';

const allGroups = (value: boolean) =>
  Object.fromEntries(EXTRA_GROUPS.map((group) => [group, value])) as Record<ExtraGroup, boolean>;

/** Everything shown: how Rettich looked before ADR-0095, and how it stays for people with data. */
export const ALL_EXTRAS: ExtrasState = { simple: false, on: true, groups: allGroups(true) };

/** «Normal», the essentials (named «Basis» until ADR-0099). «Erweitert» then shows every group. */
export const ESSENTIALS: ExtrasState = { simple: false, on: false, groups: allGroups(true) };

/** «Einfach», the bare minimum (ADR-0099); chosen under «Funktionen». */
export const SIMPLE: ExtrasState = { ...ESSENTIALS, simple: true };

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Unknown or broken values count as «shown», so nobody loses a function by accident. */
export function parseExtras(raw: string | null): ExtrasState {
  if (raw === null) {
    return ALL_EXTRAS;
  }
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) {
      return ALL_EXTRAS;
    }
    const { simple, on, groups } = value as { simple?: unknown; on?: unknown; groups?: unknown };
    const stored = typeof groups === 'object' && groups !== null ? groups : {};
    return {
      simple: simple === true,
      on: on !== false,
      groups: Object.fromEntries(
        EXTRA_GROUPS.map((group) => [group, (stored as Record<string, unknown>)[group] !== false]),
      ) as Record<ExtraGroup, boolean>,
    };
  } catch {
    return ALL_EXTRAS;
  }
}

let cache: { raw: string | null; state: ExtrasState } | undefined;
/** Only when the browser refuses storage (private mode): the choice holds until the page closes. */
let fallback: string | null = null;

function rawValue(): string | null {
  try {
    return storage()?.getItem(KEY) ?? fallback;
  } catch {
    return fallback;
  }
}

/** The current choice on this device; the same object while nothing changed (for React). */
export function readExtras(): ExtrasState {
  const raw = rawValue();
  if (cache?.raw !== raw) {
    cache = { raw, state: parseExtras(raw) };
  }
  return cache.state;
}

export function writeExtras(state: ExtrasState): void {
  const raw = JSON.stringify(state);
  try {
    storage()?.setItem(KEY, raw);
    fallback = null;
  } catch {
    fallback = raw;
  }
  window.dispatchEvent(new Event(CHANGE));
}

/**
 * A household was just created on this device: start with «Erweitert», once (ADR-0108; until then
 * «Einfach», ADR-0099). «Einfach» and «Normal» stay one tap away under «Funktionen».
 */
export function startWithEssentials(): void {
  try {
    if (storage()?.getItem(KEY) === null) {
      writeExtras(ALL_EXTRAS);
    }
  } catch {
    // Without storage Rettich shows everything, as before.
  }
}

export function isShown(state: ExtrasState, group: ExtraGroup): boolean {
  return !state.simple && state.on && state.groups[group];
}

/**
 * The name of what this device shows: «Einfach» (ADR-0099), «Normal» (nothing extra), «Erweitert» (every group) or an
 * own choice in between.
 */
export type ExtrasLevel = 'simple' | 'basis' | 'extended' | 'custom';

export function extrasLevel(state: ExtrasState): ExtrasLevel {
  if (state.simple) {
    return 'simple';
  }
  const shown = EXTRA_GROUPS.filter((group) => isShown(state, group)).length;
  if (shown === 0) {
    return 'basis';
  }
  return shown === EXTRA_GROUPS.length ? 'extended' : 'custom';
}

function subscribe(listener: () => void): () => void {
  window.addEventListener(CHANGE, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(CHANGE, listener);
    window.removeEventListener('storage', listener);
  };
}

/** The choice, live: every surface follows a switch at once, also in other tabs. */
export function useExtras(): ExtrasState {
  return useSyncExternalStore(subscribe, readExtras, readExtras);
}

/** «Einfach»: the bare minimum on Start (ADR-0099). */
export function useSimple(): boolean {
  return useExtras().simple;
}

/** Whether one group's entry points are shown. */
export function useExtra(group: ExtraGroup): boolean {
  return isShown(useExtras(), group);
}

/** Every group at once, shown or not: for pages with several extra sections. */
export function shownGroups(state: ExtrasState): Record<ExtraGroup, boolean> {
  return Object.fromEntries(EXTRA_GROUPS.map((group) => [group, isShown(state, group)])) as Record<
    ExtraGroup,
    boolean
  >;
}

export function useShownGroups(): Record<ExtraGroup, boolean> {
  return shownGroups(useExtras());
}
