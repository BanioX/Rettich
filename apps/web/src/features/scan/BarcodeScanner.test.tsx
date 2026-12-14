import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { messages } from '../../app/messages.de-CH';
import { BarcodeScanner } from './BarcodeScanner';

const t = messages.scanner;

const detect = vi.fn();
const openScanCamera = vi.fn();

vi.mock('./barcode', () => ({
  loadCodeReader: () => Promise.resolve({ detect }),
}));
vi.mock('./camera', () => ({
  openScanCamera: (media: MediaDevices) => openScanCamera(media) as Promise<MediaStream>,
  tuneForCodes: () => Promise.resolve({ continuousFocus: false, torch: false }),
  setTorch: () => Promise.resolve(true),
}));

function fakeCamera() {
  const stop = vi.fn();
  const track = { stop };
  openScanCamera.mockResolvedValue({
    getTracks: () => [track],
    getVideoTracks: () => [track],
  });
  return stop;
}

beforeEach(() => {
  detect.mockReset();
  openScanCamera.mockReset();
  Object.defineProperty(navigator, 'mediaDevices', { value: {}, configurable: true });
  HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, 'mediaDevices');
});

describe('BarcodeScanner: fallbacks', () => {
  it('hands over the typed number, trimmed, and clears the field', async () => {
    const onCode = vi.fn();
    render(<BarcodeScanner onCode={onCode} />);
    const field = screen.getByLabelText(t.manual);
    await userEvent.type(field, ' 7610200 {Enter}');
    expect(onCode).toHaveBeenCalledWith('7610200');
    expect((field as HTMLInputElement).value).toBe('');
  });

  it('ignores an empty number', async () => {
    const onCode = vi.fn();
    render(<BarcodeScanner onCode={onCode} />);
    await userEvent.click(screen.getByRole('button', { name: t.manualSubmit }));
    expect(onCode).not.toHaveBeenCalled();
  });

  it('explains a device without a camera and keeps the manual way', async () => {
    Reflect.deleteProperty(navigator, 'mediaDevices');
    render(<BarcodeScanner onCode={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: t.start }));
    expect((await screen.findByRole('status')).textContent).toBe(t.unavailable);
    expect(screen.getByLabelText(t.manual)).toBeDefined();
  });

  it('explains a blocked camera', async () => {
    openScanCamera.mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    render(<BarcodeScanner onCode={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: t.start }));
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(t.denied);
    });
    expect(screen.getByRole('button', { name: t.start })).toBeDefined();
  });

  it('treats any other camera error as «no camera»', async () => {
    openScanCamera.mockRejectedValue(new Error('boom'));
    render(<BarcodeScanner onCode={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: t.start }));
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(t.unavailable);
    });
  });
});

describe('BarcodeScanner: photo', () => {
  const file = new File(['x'], 'pack.jpg', { type: 'image/jpeg' });
  const bitmap = { close: vi.fn() };
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', () => Promise.resolve(bitmap));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function photoInput(container: HTMLElement) {
    const input = container.querySelector<HTMLInputElement>('input[type=file]:not([capture])');
    if (input === null) {
      throw new Error('no photo input');
    }
    return input;
  }

  it('reads the code from a photo', async () => {
    detect.mockResolvedValue([{ rawValue: '4001686301' }]);
    const onCode = vi.fn();
    const { container } = render(<BarcodeScanner onCode={onCode} />);
    fireEvent.change(photoInput(container), { target: { files: [file] } });
    await waitFor(() => {
      expect(onCode).toHaveBeenCalledWith('4001686301');
    });
    expect(bitmap.close).toHaveBeenCalled();
  });

  it('says so when the photo holds no code', async () => {
    detect.mockResolvedValue([]);
    const onCode = vi.fn();
    const { container } = render(<BarcodeScanner onCode={onCode} />);
    fireEvent.change(photoInput(container), { target: { files: [file] } });
    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(t.noCode);
    });
    expect(onCode).not.toHaveBeenCalled();
  });
});

describe('BarcodeScanner: camera', () => {
  it('scans after a tap, hands over the code and stops the camera', async () => {
    const stop = fakeCamera();
    detect.mockResolvedValue([{ rawValue: '7610000000017' }]);
    const onCode = vi.fn();
    render(<BarcodeScanner onCode={onCode} />);
    // Nothing starts before the tap (CLAUDE.md: camera only after a user action).
    expect(openScanCamera).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: t.start }));
    await waitFor(() => {
      expect(onCode).toHaveBeenCalledWith('7610000000017');
    });
    expect(stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: t.start })).toBeDefined();
  });

  it('stops on request', async () => {
    const stop = fakeCamera();
    detect.mockResolvedValue([]);
    render(<BarcodeScanner onCode={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: t.start }));
    await userEvent.click(await screen.findByRole('button', { name: t.stop }));
    expect(stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: t.start })).toBeDefined();
  });
});
