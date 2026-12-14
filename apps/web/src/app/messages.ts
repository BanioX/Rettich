import { startLanguage } from './language';
import type { messages as german } from './messages.de-CH';

/** The catalogue's shape with plain strings, so every language fills the same keys (ADR-0116). */
type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends (...args: infer A) => infer R
      ? (...args: A) => Widen<R>
      : { readonly [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof german>;

/**
 * The texts of the app in the language of this device. Top-level await: every module that reads
 * a text waits until the one chosen catalogue is loaded; the other one never is.
 */
export const messages: Messages =
  startLanguage === 'en'
    ? (await import('./messages.en')).messages
    : (await import('./messages.de-CH')).messages;

document.documentElement.lang = startLanguage;
