import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { metaCsp, parseHeadersFile } from '../scripts/static-headers.ts';

const headers = readFileSync(resolve(import.meta.dirname, '../public/_headers'), 'utf8');
const header = parseHeadersFile(headers)[0]?.headers.find(
  ([name]) => name === 'Content-Security-Policy',
)?.[1];
const directives = (policy: string) => policy.split(';').map((part) => part.trim());

describe('the CSP also as <meta> (GitHub Pages has no own headers, ADR-0100)', () => {
  it('says the same as the header, without frame-ancestors (a header-only directive)', () => {
    expect(header).toBeDefined();
    const meta = metaCsp(headers);
    expect(meta['http-equiv']).toBe('Content-Security-Policy');
    expect(directives(meta.content)).toEqual(
      directives(header ?? '').filter((part) => !part.startsWith('frame-ancestors')),
    );
    expect(meta.content).toContain("script-src 'self'");
    expect(meta.content).not.toContain('frame-ancestors');
  });

  it('refuses a headers file without a policy', () => {
    expect(() => metaCsp('/*\n  X-Frame-Options: DENY\n')).toThrow(/Content-Security-Policy/);
  });
});
