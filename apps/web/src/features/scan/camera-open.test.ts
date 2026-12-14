import { describe, expect, it, vi } from 'vitest';
import { openScanCamera, setTorch, tuneForCodes, VIDEO_SIZE } from './camera';

const fakeTrack = (deviceId = 'a', stop = vi.fn()) =>
  ({ getSettings: () => ({ deviceId }), stop }) as unknown as MediaStreamTrack;

const fakeStream = (track: MediaStreamTrack) =>
  ({ getVideoTracks: () => [track], getTracks: () => [track] }) as unknown as MediaStream;

const device = (deviceId: string, label: string) =>
  ({ deviceId, label, kind: 'videoinput', groupId: '' }) as MediaDeviceInfo;

describe('tuneForCodes', () => {
  it('applies focus and zoom one by one and survives a refused setting', async () => {
    const applyConstraints = vi
      .fn()
      .mockRejectedValueOnce(new Error('refused'))
      .mockResolvedValue(undefined);
    const track = {
      getCapabilities: () => ({ zoom: { min: 1, max: 4 }, focusMode: ['continuous'], torch: true }),
      applyConstraints,
    } as unknown as MediaStreamTrack;
    const features = await tuneForCodes(track);
    expect(features.torch).toBe(true);
    expect(applyConstraints).toHaveBeenCalledTimes(2);
    expect(applyConstraints).toHaveBeenNthCalledWith(1, {
      advanced: [{ focusMode: 'continuous' }],
    });
    expect(applyConstraints).toHaveBeenNthCalledWith(2, { advanced: [{ zoom: 2 }] });
  });

  it('asks for nothing when the camera offers nothing', async () => {
    const applyConstraints = vi.fn();
    const track = { getCapabilities: () => ({}), applyConstraints } as unknown as MediaStreamTrack;
    await tuneForCodes(track);
    expect(applyConstraints).not.toHaveBeenCalled();
  });
});

describe('setTorch', () => {
  it('reports whether the light could be switched', async () => {
    const ok = {
      applyConstraints: vi.fn().mockResolvedValue(undefined),
    } as unknown as MediaStreamTrack;
    const refused = {
      applyConstraints: vi.fn().mockRejectedValue(new Error('no torch')),
    } as unknown as MediaStreamTrack;
    expect(await setTorch(ok, true)).toBe(true);
    expect(await setTorch(refused, true)).toBe(false);
  });
});

describe('openScanCamera', () => {
  it('keeps the first stream when it already is the main lens', async () => {
    const first = fakeStream(fakeTrack('main'));
    const getUserMedia = vi.fn().mockResolvedValue(first);
    const media = {
      getUserMedia,
      enumerateDevices: vi.fn().mockResolvedValue([device('main', 'Back Camera')]),
    } as unknown as MediaDevices;
    expect(await openScanCamera(media)).toBe(first);
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(getUserMedia).toHaveBeenCalledWith({
      video: { facingMode: { ideal: 'environment' }, ...VIDEO_SIZE },
      audio: false,
    });
  });

  it('switches to the main lens and stops the first stream', async () => {
    const stop = vi.fn();
    const first = fakeStream(fakeTrack('wide', stop));
    const second = fakeStream(fakeTrack('main'));
    const getUserMedia = vi.fn().mockResolvedValueOnce(first).mockResolvedValueOnce(second);
    const media = {
      getUserMedia,
      enumerateDevices: vi
        .fn()
        .mockResolvedValue([
          device('wide', 'Back Ultra Wide Camera'),
          device('main', 'Back Camera'),
        ]),
    } as unknown as MediaDevices;
    expect(await openScanCamera(media)).toBe(second);
    expect(stop).toHaveBeenCalled();
    expect(getUserMedia).toHaveBeenLastCalledWith({
      video: { deviceId: { exact: 'main' }, ...VIDEO_SIZE },
      audio: false,
    });
  });

  it('falls back to a back camera when the main lens is busy', async () => {
    const first = fakeStream(fakeTrack('wide'));
    const again = fakeStream(fakeTrack('wide'));
    const getUserMedia = vi
      .fn()
      .mockResolvedValueOnce(first)
      .mockRejectedValueOnce(new Error('busy'))
      .mockResolvedValueOnce(again);
    const media = {
      getUserMedia,
      enumerateDevices: vi.fn().mockResolvedValue([device('main', 'Back Camera')]),
    } as unknown as MediaDevices;
    expect(await openScanCamera(media)).toBe(again);
    expect(getUserMedia).toHaveBeenCalledTimes(3);
  });

  it('keeps the first stream when the devices cannot be listed', async () => {
    const first = fakeStream(fakeTrack('x'));
    const media = {
      getUserMedia: vi.fn().mockResolvedValue(first),
      enumerateDevices: vi.fn().mockRejectedValue(new Error('no')),
    } as unknown as MediaDevices;
    expect(await openScanCamera(media)).toBe(first);
  });
});
