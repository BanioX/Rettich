// Refreshes the shipped catalog (ADR-0045, ADR-0104): the full Swiss Open Food Facts dump every
// time, and the shop websites (ALDI SUISSE, SPAR Schweiz) with --shops. Raw data goes to a
// temporary folder, never into git.
//
//   NODE_USE_ENV_PROXY=1 node scripts/catalog/refresh.mjs [--shops]
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const raw = mkdtempSync(join(tmpdir(), 'rettich-catalog-'));
const shops = process.argv.includes('--shops');
const run = (script, ...args) =>
  execFileSync(process.execPath, [`scripts/catalog/${script}`, ...args], { stdio: 'inherit' });

run('off-dump.mjs', join(raw, 'off.jsonl'));
if (shops) {
  run('crawl-aldi.mjs', join(raw, 'aldi.jsonl'));
  run('crawl-spar.mjs', join(raw, 'spar.jsonl'));
}
run(
  'build.mjs',
  join(raw, 'off.jsonl'),
  shops ? join(raw, 'aldi.jsonl') : '-',
  shops ? join(raw, 'spar.jsonl') : '-',
);
