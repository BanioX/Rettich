import { afterEach, describe, expect, it } from 'vitest';
import { isParked } from './parked';

describe('parked functions (ADR-0101)', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('are parked when the device says «none», as in the live app', () => {
    window.localStorage.setItem('fridgeai:unpark', 'none');
    expect(isParked('achievements')).toBe(true);
    expect(isParked('ritual')).toBe(true);
    expect(isParked('climate')).toBe(true);
  });

  it('come back one by one or all at once', () => {
    window.localStorage.setItem('fridgeai:unpark', 'climate');
    expect(isParked('climate')).toBe(false);
    expect(isParked('achievements')).toBe(true);
    window.localStorage.setItem('fridgeai:unpark', 'all');
    expect(isParked('ritual')).toBe(false);
  });

  it('stay visible to unit tests by default, so their own tests keep running', () => {
    expect(isParked('achievements')).toBe(false);
  });
});
