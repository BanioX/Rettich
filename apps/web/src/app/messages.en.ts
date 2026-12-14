import { brand } from '@fridgeai/core';
import type { Messages } from './messages';
import { messages as german } from './messages.de-CH';
import { englishA } from './en/part-a';
import { englishB } from './en/part-b';
import { englishC } from './en/part-c';
import { englishD } from './en/part-d';
import { englishE } from './en/part-e';
import { englishF } from './en/part-f';

/** Any part of the catalogue, down to single texts. */
export type Part<T> = T extends string | number | ((...args: never[]) => unknown)
  ? T
  : { readonly [K in keyof T]?: Part<T[K]> };

/**
 * The English catalogue (ADR-0116), filled section by section following the word list in
 * `docs/marke.md`, section 10. Until it is complete, missing texts fall back to German and the
 * language switch stays hidden (`ENGLISH_READY`); `messages.en.test.ts` counts what is left.
 */
export const english: Part<Messages> = {
  appName: brand.name,
  navLabel: 'Main navigation',
  placeholder: 'Coming soon.',
  loading: 'Loading …',
  ...englishA,
  ...englishB,
  ...englishC,
  ...englishD,
  ...englishE,
  ...englishF,
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist.',
  },
};

/** Every text is translated; the switch follows with the English data (categories, recipes). */
export const ENGLISH_READY = true;

function merge(base: unknown, part: unknown): unknown {
  if (part === undefined) return base;
  if (typeof part !== 'object' || part === null || Array.isArray(part)) return part;
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(part)) {
    result[key] = merge((base as Record<string, unknown>)[key], value);
  }
  return result;
}

export const messages = merge(german, english) as Messages;
