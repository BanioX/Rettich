import { afterEach, describe, expect, it } from 'vitest';
import { appLanguage, chooseLanguage, chosenLanguage, suggestedLanguage } from './language';

describe('the language of this device (ADR-0116)', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('speaks German until the person chooses, whatever the device prefers', () => {
    expect(chosenLanguage()).toBeNull();
    expect(appLanguage()).toBe('de-CH');
  });

  it('keeps the choice and ignores unknown values', () => {
    chooseLanguage('en');
    expect(appLanguage()).toBe('en');
    window.localStorage.setItem('fridgeai:language', 'fr');
    expect(chosenLanguage()).toBeNull();
    expect(appLanguage()).toBe('de-CH');
  });

  it('suggests German for German devices and English for all others', () => {
    expect(suggestedLanguage(['de-CH', 'en'])).toBe('de-CH');
    expect(suggestedLanguage(['de'])).toBe('de-CH');
    expect(suggestedLanguage(['fr-CH', 'de-CH'])).toBe('en');
    expect(suggestedLanguage(['en-GB'])).toBe('en');
    expect(suggestedLanguage([])).toBe('de-CH');
  });
});
