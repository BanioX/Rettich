import { beforeEach, describe, expect, it, vi } from 'vitest';

const detector = vi.fn();
const prepare = vi.fn();

vi.mock('barcode-detector/ponyfill', () => ({
  BarcodeDetector: function BarcodeDetector(options: unknown) {
    detector(options);
  },
  prepareZXingModule: (options: unknown) => {
    prepare(options);
  },
}));
vi.mock('zxing-wasm/reader/zxing_reader.wasm?url', () => ({ default: '/own/zxing.wasm' }));

describe('loadCodeReader', () => {
  beforeEach(() => {
    vi.resetModules();
    detector.mockClear();
    prepare.mockClear();
  });

  it('builds one detector for the pack formats and reuses it', async () => {
    const { loadCodeReader, SCAN_FORMATS } = await import('./barcode');
    const first = await loadCodeReader();
    const second = await loadCodeReader();
    expect(second).toBe(first);
    expect(detector).toHaveBeenCalledTimes(1);
    expect(detector).toHaveBeenCalledWith({ formats: [...SCAN_FORMATS] });
    expect(SCAN_FORMATS).toContain('ean_13');
  });

  it('serves the wasm from our own origin and leaves other files to the library', async () => {
    const { loadCodeReader } = await import('./barcode');
    await loadCodeReader();
    const call = prepare.mock.calls[0]?.[0] as {
      overrides: { locateFile: (path: string, prefix: string) => string };
    };
    expect(call.overrides.locateFile('zxing_reader.wasm', '/cdn/')).toBe('/own/zxing.wasm');
    expect(call.overrides.locateFile('other.js', '/cdn/')).toBe('/cdn/other.js');
  });
});
