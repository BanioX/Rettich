/**
 * Parked functions (ADR-0101): built and tested, but out of sight until they are switched on
 * again. Nothing is deleted: their data stays in the database and in the backup.
 *
 * Switching on: the device key `fridgeai:unpark` holds «all» or a comma list, for development and
 * the E2E suite. Unit tests see everything, unless the key says «none».
 */
export type Parked = 'achievements' | 'ritual' | 'climate';

const KEY = 'fridgeai:unpark';

export function isParked(feature: Parked): boolean {
  let value: string | null = null;
  try {
    value = window.localStorage.getItem(KEY);
  } catch {
    // No storage: the default holds.
  }
  if (value === null) {
    return import.meta.env.MODE !== 'test';
  }
  if (value === 'none') {
    return true;
  }
  return !(value === 'all' || value.split(',').includes(feature));
}
