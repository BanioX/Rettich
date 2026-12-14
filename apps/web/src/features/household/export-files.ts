import { brand } from '@fridgeai/core';
import type { LocalDate } from '@fridgeai/core';

/**
 * The largest file «Importieren» reads. A backup with many spot photos (each at most 450'000
 * characters, ADR-0056) stays far below; a larger file is no backup of this app, and reading it
 * whole could stall a phone.
 */
export const MAX_BACKUP_BYTES = 64 * 1024 * 1024;

/** «onestrand-food-2026-11-06.json»: the date tells exports apart; a suffix marks protected ones. */
export const exportFileName = (today: LocalDate, extension: 'json', suffix?: string) =>
  `${brand.filePrefix}-${today}${suffix === undefined ? '' : `-${suffix}`}.${extension}`;

/** Hands a file to the browser's download (no server involved). */
export function saveFile(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before the URL goes away.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
