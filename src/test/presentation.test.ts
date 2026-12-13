import { describe, expect, it, vi } from 'vitest';
import { clampSlide, isDisplayMessage, restartAudio } from '@/lib/presentation';
describe('Presentation rules', () => {
  it('does not navigate before the first slide', () => { expect(clampSlide(0,92)).toBe(1); });
  it('does not navigate beyond the 92 original slides', () => { expect(clampSlide(93,92)).toBe(92); });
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
  it('only accepts well-formed synchronization messages', () => { expect(isDisplayMessage({type:'state',slide:22,black:false})).toBe(true); expect(isDisplayMessage({type:'state',slide:'22',black:false})).toBe(false); });
});
