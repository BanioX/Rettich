import { beforeEach, describe, expect, it, vi } from 'vitest';

const destroy = vi.fn();
const getDocument = vi.fn();
const options: { workerSrc: string } = { workerSrc: '' };

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: options,
  getDocument: (arguments_: unknown) => getDocument(arguments_) as unknown,
}));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: '/own/pdf.worker.mjs' }));

const page = (items: unknown[]) => ({ getTextContent: () => Promise.resolve({ items }) });
const text = (str: string, x: number, y: number) => ({
  str,
  width: 10,
  transform: [1, 0, 0, 1, x, y],
});

function stubPdf(pages: ReturnType<typeof page>[]) {
  const getPage = vi.fn((number: number) => Promise.resolve(pages[number - 1]));
  getDocument.mockReturnValue({
    promise: Promise.resolve({ numPages: pages.length, getPage }),
    destroy,
  });
  return getPage;
}

describe('readPdfText', () => {
  beforeEach(() => {
    destroy.mockReset();
    getDocument.mockReset();
  });

  it('reads the lines of a text PDF with the self-hosted worker and cleans up', async () => {
    stubPdf([page([text('Milch', 10, 700), text('1.20', 200, 700), { type: 'marker' }])]);
    const { readPdfText } = await import('./read-pdf');
    const result = await readPdfText(new ArrayBuffer(4));
    expect(result).toContain('Milch');
    expect(result).toContain('1.20');
    expect(options.workerSrc).toBe('/own/pdf.worker.mjs');
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it('reads at most ten pages', async () => {
    const getPage = stubPdf(Array.from({ length: 14 }, () => page([text('x', 1, 1)])));
    const { readPdfText } = await import('./read-pdf');
    await readPdfText(new ArrayBuffer(4));
    expect(getPage).toHaveBeenCalledTimes(10);
  });

  it('cleans up when reading fails', async () => {
    getDocument.mockReturnValue({ promise: Promise.reject(new Error('broken')), destroy });
    const { readPdfText } = await import('./read-pdf');
    await expect(readPdfText(new ArrayBuffer(4))).rejects.toThrow('broken');
    expect(destroy).toHaveBeenCalledTimes(1);
  });
});
