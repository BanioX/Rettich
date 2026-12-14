import { brand } from '@fridgeai/core';
import type { Messages } from './messages';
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
 * The English catalogue (ADR-0116), in sections following the word list in `docs/marke.md`,
 * section 10. `messages.en.test.ts` checks that it fills every key of the German one.
 */
export const english: Part<Messages> = {
  appName: brand.name,
  navLabel: 'Main navigation',
  locale: 'en-GB',
  placeholder: 'Coming soon.',
  loading: 'Loading …',
  ...englishA,
  ...englishB,
  ...englishC,
  ...englishD,
  ...englishE,
  ...englishF,
  language: {
    intro: 'The app speaks German or English. Switching reloads it; your data stays.',
    choose: 'Sprache · Language',
    names: { 'de-CH': 'Deutsch', en: 'English' },
  },
  notFound: {
    title: 'Page not found',
    text: 'This page does not exist.',
  },
};

/** The sections do not overlap, so the spread is the whole catalogue; the test checks every key. */
export const messages = english as Messages;
