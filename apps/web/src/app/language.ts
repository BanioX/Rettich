/**
 * The language of the app on this device (ADR-0116): German (Switzerland) or English. The choice is
 * read once at start; changing it reloads the page, so only the chosen catalogue is ever loaded.
 */
export type Language = 'de-CH' | 'en';

export const LANGUAGES: readonly Language[] = ['de-CH', 'en'];

const KEY = 'fridgeai:language';

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** The chosen language, or `null` before the person has chosen one. */
export function chosenLanguage(): Language | null {
  try {
    const value = storage()?.getItem(KEY) ?? null;
    return LANGUAGES.find((language) => language === value) ?? null;
  } catch {
    return null;
  }
}

/** Without a choice the app speaks German, as it always did: nobody's app changes by itself. */
export function appLanguage(): Language {
  return chosenLanguage() ?? 'de-CH';
}

/** The language this page loaded with; a new choice takes effect after the reload. */
export const startLanguage: Language = appLanguage();

/** What to offer at first start: English when the device does not prefer German. */
export function suggestedLanguage(preferred: readonly string[] = navigator.languages): Language {
  const first = preferred[0]?.toLowerCase() ?? 'de';
  return first.startsWith('de') ? 'de-CH' : 'en';
}

/** Stores the choice. The caller reloads, so the other catalogue is loaded from the start. */
export function chooseLanguage(language: Language): void {
  try {
    storage()?.setItem(KEY, language);
  } catch {
    // Storage refused: the app keeps speaking the language it started with.
  }
}
