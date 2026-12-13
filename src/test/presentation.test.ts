import { describe, expect, it, vi } from 'vitest';
import { clampSlide, isDisplayMessage, restartAudio, resolveSessionId, toggleAudioPlayback } from '@/lib/presentation';
describe('Presentation rules', () => {
  it('does not navigate before the first slide', () => { expect(clampSlide(0,92)).toBe(1); });
  it('does not navigate beyond the 92 original slides', () => { expect(clampSlide(93,92)).toBe(92); });
  it('reuses the presenter session saved in the URL after a page refresh', () => {
    const createId = vi.fn(() => 'new-session');
    expect(resolveSessionId('existing-session', createId)).toBe('existing-session');
    expect(createId).not.toHaveBeenCalled();
  });
  it('creates a session ID when the URL does not contain one yet', () => {
    const createId = vi.fn(() => 'new-session');
    expect(resolveSessionId('', createId)).toBe('new-session');
    expect(createId).toHaveBeenCalledOnce();
  });
  it('restarts the same audio from zero on every entry, including backwards and replay', async () => {
    const audio = { pause:vi.fn(), play:vi.fn().mockResolvedValue(undefined), currentTime:37, src:'original.mp3' };
    await restartAudio(audio,'original.mp3'); expect(audio.currentTime).toBe(0);
    audio.currentTime=19;
    await restartAudio(audio,'original.mp3'); expect(audio.currentTime).toBe(0);
    expect(audio.pause).toHaveBeenCalledTimes(2); expect(audio.play).toHaveBeenCalledTimes(2);
  });
  it('stops the previous track before starting another original sample', async () => {
    const audio = { pause:vi.fn(), play:vi.fn().mockResolvedValue(undefined), currentTime:37, src:'sample-1.mp3' };
    await restartAudio(audio,'sample-2.mp3'); expect(audio.src).toBe('sample-2.mp3'); expect(audio.currentTime).toBe(0);
    expect(audio.pause.mock.invocationCallOrder[0]).toBeLessThan(audio.play.mock.invocationCallOrder[0]!);
  });
  it('pauses the active track when Play/Pause is toggled while playing', async () => {
    const audio = { paused: false, ended: false, currentTime: 12, duration: 60, pause: vi.fn(), play: vi.fn().mockResolvedValue(undefined) };
    await expect(toggleAudioPlayback(audio)).resolves.toBe('paused');
    expect(audio.pause).toHaveBeenCalledOnce();
    expect(audio.play).not.toHaveBeenCalled();
  });
  it('resumes a paused track from its current position', async () => {
    const audio = { paused: true, ended: false, currentTime: 12, duration: 60, pause: vi.fn(), play: vi.fn().mockResolvedValue(undefined) };
    await expect(toggleAudioPlayback(audio)).resolves.toBe('playing');
    expect(audio.currentTime).toBe(12);
    expect(audio.play).toHaveBeenCalledOnce();
  });
  it('restarts an ended track from zero when Play is pressed again', async () => {
    const audio = { paused: true, ended: true, currentTime: 60, duration: 60, pause: vi.fn(), play: vi.fn().mockResolvedValue(undefined) };
    await toggleAudioPlayback(audio);
    expect(audio.currentTime).toBe(0);
    expect(audio.play).toHaveBeenCalledOnce();
  });
  it('only accepts well-formed synchronization messages', () => { expect(isDisplayMessage({type:'state',slide:22,black:false})).toBe(true); expect(isDisplayMessage({type:'state',slide:'22',black:false})).toBe(false); });
});
