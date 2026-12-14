import { describe, expect, it } from 'vitest';
import { messages as german } from './messages.de-CH';
import { english, messages } from './messages.en';

/** Every text of a catalogue as `path → value`; a function counts as one text. */
function leaves(value: unknown, path = ''): Map<string, unknown> {
  const found = new Map<string, unknown>();
  if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      for (const [inner, leaf] of leaves(child, `${path}.${key}`)) found.set(inner, leaf);
    }
  } else {
    found.set(path, value);
  }
  return found;
}

const germanTexts = leaves(german);
const englishTexts = leaves(english);
const missing = [...germanTexts.keys()].filter((path) => !englishTexts.has(path));

describe('the English catalogue (ADR-0116)', () => {
  it('only fills keys the German catalogue has', () => {
    const extra = [...englishTexts.keys()].filter((path) => !germanTexts.has(path));
    expect(extra).toEqual([]);
  });

  it('fills every key of the German catalogue', () => {
    expect(missing).toEqual([]);
  });

  it('keeps the shape of every text: a function stays a function', () => {
    for (const [path, value] of englishTexts) {
      expect(typeof value, path).toBe(typeof germanTexts.get(path));
    }
  });

  it('never names the technical name', () => {
    expect(JSON.stringify(english)).not.toMatch(/Rettich/);
    expect(messages.navLabel).toBe('Main navigation');
    expect(messages.locale).toBe('en-GB');
  });
});
