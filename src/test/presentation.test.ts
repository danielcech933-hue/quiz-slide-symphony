import { afterEach, describe, expect, it, vi } from 'vitest';
import { getQuestionPrompt } from '@/components/QuestionArtwork';
import { presenterMusicTracks } from '@/data/presenterMusic';
import { animationManifest, COUNTDOWN_COMPACT_FONT_SIZE, COUNTDOWN_COMPACT_OFFSET_Y, COUNTDOWN_MASK_COLOR, COUNTDOWN_COMPACT_RADIUS_X, COUNTDOWN_COMPACT_RADIUS_Y, getCountdownMaskGeometry } from '@/data/animationManifest';
import { createWheelSpin, getRemainingCountdownSeconds, WHEEL_SPIN_DURATION_MS, WHEEL_TO_COUNTDOWN_DELAY_MS, AUTO_REVEAL_FIRST_DELAY_MS, AUTO_REVEAL_INTERVAL_MS, AUTO_REVEAL_SLIDE_IDS, applyAutoRevealStep, autoRevealSchedule, isAutoRevealSlide, startAutoReveal, clampSlide, isDisplayMessage, isSameAudioSource, parseUsedCategories, restartAudio, resolveSessionId, shouldAutoPlaySlideAudio, toggleAudioPlayback } from '@/lib/presentation';
describe('Moderator music tracks', () => {
  it('lists the two uploaded tracks from the public folder', () => {
    expect(presenterMusicTracks.map(track => track.title)).toEqual(['We Are the Champions', 'Rocky Theme']);
    expect(presenterMusicTracks.map(track => track.url)).toEqual([
      '/Queen - We Are The Champions (Official Video Remastered).mp3',
      '/Rocky Balboa - Theme Song (HD).mp3',
    ]);
  });
});

describe('Question prompt separation', () => {
  it('removes all answer choices from question titles without changing the prompt', () => {
    expect(getQuestionPrompt('V jakém státě bylo založeno divadlo MCHAT? A) Bělorusko B) Ukrajina C) Rusko D) Lotyšsko'))
      .toBe('V jakém státě bylo založeno divadlo MCHAT?');
    expect(getQuestionPrompt('Jaký je úřední jazyk Guatemaly? A) Gruzínsky B) Estonsky C) Katalánsky D) Španělsky'))
      .toBe('Jaký je úřední jazyk Guatemaly?');
    expect(getQuestionPrompt('V jaké kapele hrál zpěvák Robie Williams? A) Take That B) Backstreet Boys C) U2 D) Nickelback'))
      .toBe('V jaké kapele hrál zpěvák Robie Williams?');
    expect(getQuestionPrompt('Jakým znakem musí v Excelu začínat běžný vzorec? B) Znakem procenta A) Mřížkou C) Hvězdičkou D) Rovná se'))
      .toBe('Jakým znakem musí v Excelu začínat běžný vzorec?');
  });

  it('leaves a plain question unchanged when there are no inline answer choices', () => {
    expect(getQuestionPrompt('Kolik je 2 + 2?')).toBe('Kolik je 2 + 2?');
  });
});

describe('Slide audio autoplay', () => {
  it('keeps soundtrack samples on slides 22, 56 and 57 manual-only', () => {
    for (const slideId of [22, 56, 57]) {
      expect(shouldAutoPlaySlideAudio(slideId, true, false)).toBe(false);
    }
  });

  it('autoplays stopky on all short countdown slides but waits for moderator on slide 90', () => {
    for (const slideId of [24, 25, 26, 27, 28, 32, 33, 34, 35, 36, 40, 41, 42, 43, 44, 48, 49, 50, 51, 52, 62, 63, 64, 65, 66, 70, 71, 72, 73, 74, 78, 79, 80, 81, 82]) {
      expect(shouldAutoPlaySlideAudio(slideId, true, false)).toBe(true);
    }
    expect(shouldAutoPlaySlideAudio(90, true, false)).toBe(false);
  });



  it('autoplays the background track on all eight recap slides', () => {
    for (const slideId of [60, 68, 76, 84, 54, 46, 38, 30]) {
      expect(shouldAutoPlaySlideAudio(slideId, true, false)).toBe(true);
    }
  });

  it('continues autoplaying ordinary slide audio', () => {
    expect(shouldAutoPlaySlideAudio(20, true, false)).toBe(true);
  });

  it('does not autoplay slides with dedicated audio buttons', () => {
    expect(shouldAutoPlaySlideAudio(59, true, true)).toBe(false);
    expect(shouldAutoPlaySlideAudio(59, false, false)).toBe(false);
  });
});

describe('Wheel of fortune', () => {
  it('chooses among six sectors containing 10, 15 and 20 seconds twice each', () => {
    const expected = [10, 15, 20, 10, 15, 20];
    const centers = [-60, 0, 60, 120, 180, 240];
    expected.forEach((value, index) => {
      const samples = [(index + 0.25) / 6, 0.5];
      const spin = createWheelSpin(720, () => samples.shift() ?? 0);
      expect(spin.result).toBe(value);
      expect(spin.rotation).toBeGreaterThan(720 + 5 * 360);
      const pointerAngle = ((centers[index]! + spin.rotation) % 360 + 360) % 360;
      expect(pointerAngle).toBeCloseTo(270, 6);
    });
  });

  it('continues from the previous rotation and adds several full turns', () => {
    const spin = createWheelSpin(2310, () => 0);
    expect(spin.result).toBe(10);
    expect(spin.rotation).toBeGreaterThan(2310 + 5 * 360);
  });
});

describe('Third-round countdown', () => {
  it('uses the time drawn by the wheel and does not start before the moderator starts it', () => {
    expect(getRemainingCountdownSeconds(15, 0, 100000)).toBe(15);
    expect(getRemainingCountdownSeconds(10, 5000, 5000)).toBe(10);
    expect(getRemainingCountdownSeconds(20, 5000, 12500)).toBe(13);
    expect(getRemainingCountdownSeconds(10, 5000, 15000)).toBe(0);
  });

  it('waits for the wheel to finish and shows its result for two seconds before slide 90', () => {
    expect(WHEEL_SPIN_DURATION_MS).toBe(5400);
    expect(WHEEL_TO_COUNTDOWN_DELAY_MS).toBe(2000);
    expect(WHEEL_SPIN_DURATION_MS + WHEEL_TO_COUNTDOWN_DELAY_MS).toBe(7400);
  });
});

describe('Opening music transitions', () => {
  it('uses gentle fades into slide 1 and from the music intro to slide 2', () => {
    expect(animationManifest[1]?.transition).toEqual({ effect: 'fade', durationMs: 950 });
    expect(animationManifest[2]?.transition).toEqual({ effect: 'fade', durationMs: 1250 });
  });
});

describe('Presentation rules', () => {
  it('keeps the separate intro video at slide 0 before the 92 original slides', () => { expect(clampSlide(0,92)).toBe(0); expect(clampSlide(-5,92)).toBe(0); expect(clampSlide(1,92)).toBe(1); });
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
  it('recognizes relative and absolute forms of the same audio URL', () => {
    expect(isSameAudioSource('https://quiz.example/audio/sample.mp3', '/audio/sample.mp3', 'https://quiz.example/')).toBe(true);
    expect(isSameAudioSource('/audio/sample.mp3', 'https://quiz.example/audio/sample.mp3', 'https://quiz.example/')).toBe(true);
    expect(isSameAudioSource('https://quiz.example/audio/one.mp3', '/audio/two.mp3', 'https://quiz.example/')).toBe(false);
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
  it('parses unique positive category slide IDs from the URL', () => {
    expect(parseUsedCategories('5,8,5,14')).toEqual([5, 8, 14]);
    expect(parseUsedCategories('5,not-a-number,0,-2,8')).toEqual([5, 8]);
    expect(parseUsedCategories('')).toEqual([]);
  });
  it('accepts valid projector state and rejects invalid slide or animation values', () => {
    expect(isDisplayMessage({ type: 'state', slide: 22, black: false, step: 2, enteredAt: 1000, revealStartedAt: null, timerStartedAt: 2000, usedCategories: [5, 8], wheelRotation: 2400, wheelFromRotation: 300, wheelResult: 15, wheelSpinStartedAt: 3000, countdownStartedAt: 4000, introElapsedMs: 12400 })).toBe(true);
    expect(isDisplayMessage({ type: 'state', slide: 89, black: false, wheelResult: 12 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 90, black: false, countdownStartedAt: -1 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 1, black: false, introElapsedMs: -1 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 22, black: false, usedCategories: [5, 0] })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 0, black: false })).toBe(true);
    expect(isDisplayMessage({ type: 'state', slide: 0, black: false, introVariant: 'ori', introStartedAt: 1797345000000 })).toBe(true);
    expect(isDisplayMessage({ type: 'state', slide: 0, black: false, introVariant: 'other' })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 0, black: false, introStartedAt: -1 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: -1, black: false })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 1.5, black: false })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 2, black: false, step: -1 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: 2, black: false, enteredAt: -10 })).toBe(false);
    expect(isDisplayMessage({ type: 'state', slide: '22', black: false })).toBe(false);
  });
});

describe('Automatic answer reveal', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('applies to exactly the 12 answer slides 5–8, 11 and 13–19', () => {
    expect([...AUTO_REVEAL_SLIDE_IDS]).toEqual([5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19]);
    const matching = Array.from({ length: 92 }, (_, i) => i + 1).filter(isAutoRevealSlide);
    expect(matching).toEqual([5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19]);
  });

  it('covers every slide that has answer cards and no other slide', () => {
    const answerSlides = Object.entries(animationManifest)
      .filter(([, config]) => config.kind === 'answers')
      .map(([id]) => Number(id))
      .sort((a, b) => a - b);
    expect(answerSlides).toEqual([...AUTO_REVEAL_SLIDE_IDS]);
    for (const id of answerSlides) expect(animationManifest[id]?.items).toHaveLength(4);
  });

  it('reveals A at 1500 ms and B, C, D 900 ms apart', () => {
    expect(AUTO_REVEAL_FIRST_DELAY_MS).toBe(1500);
    expect(AUTO_REVEAL_INTERVAL_MS).toBe(900);
    expect(autoRevealSchedule(5)).toEqual([1500, 2400, 3300, 4200]);
    expect(autoRevealSchedule(19)).toEqual([1500, 2400, 3300, 4200]);
  });

  it('schedules nothing on slides outside the set', () => {
    for (const id of [1, 4, 9, 10, 12, 20, 89]) expect(autoRevealSchedule(id)).toEqual([]);
  });

  it('fires the steps in order at the scheduled times and then stops', () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    startAutoReveal(5, 4, 0, onStep);
    vi.advanceTimersByTime(1499); expect(onStep).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1); expect(onStep.mock.calls).toEqual([[1]]);
    vi.advanceTimersByTime(899); expect(onStep).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1); expect(onStep.mock.calls).toEqual([[1], [2]]);
    vi.advanceTimersByTime(900); expect(onStep.mock.calls).toEqual([[1], [2], [3]]);
    vi.advanceTimersByTime(900); expect(onStep.mock.calls).toEqual([[1], [2], [3], [4]]);
    vi.advanceTimersByTime(60000); expect(onStep).toHaveBeenCalledTimes(4);
  });

  it('catches up to the slide-entry clock when the effect starts late', () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    const cancel = startAutoReveal(5, 4, 2000, onStep);

    vi.advanceTimersByTime(0);
    expect(onStep.mock.calls).toEqual([[1]]);
    vi.advanceTimersByTime(399);
    expect(onStep).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(onStep.mock.calls).toEqual([[1], [2]]);
    vi.advanceTimersByTime(900);
    expect(onStep.mock.calls).toEqual([[1], [2], [3]]);
    vi.advanceTimersByTime(900);
    expect(onStep.mock.calls).toEqual([[1], [2], [3], [4]]);
    cancel();
  });

  it('cancels pending steps when the slide is left', () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    const cancel = startAutoReveal(6, 4, 0, onStep);
    vi.advanceTimersByTime(1500);
    cancel();
    vi.advanceTimersByTime(60000);
    expect(onStep.mock.calls).toEqual([[1]]);
  });

  it('starts no timers on a slide outside the set', () => {
    vi.useFakeTimers();
    const onStep = vi.fn();
    startAutoReveal(9, 4, 0, onStep);
    vi.advanceTimersByTime(60000);
    expect(onStep).not.toHaveBeenCalled();
  });

  it('does not skip or hide answers when the moderator advances by hand', () => {
    expect(applyAutoRevealStep(0, 1)).toBe(1);
    expect(applyAutoRevealStep(2, 1)).toBe(2);
    expect(applyAutoRevealStep(2, 2)).toBe(2);
    expect(applyAutoRevealStep(4, 3)).toBe(4);
  });
});


describe('Readable countdown overlays', () => {
  const idsFor = (from: number) => Object.entries(animationManifest)
    .filter(([, config]) => config.kind === 'countdown' && config.countdown?.from === from)
    .map(([id]) => Number(id))
    .sort((a, b) => a - b);

  it('covers every 5-second and 7-second countdown slide', () => {
    expect(idsFor(5)).toEqual([
      24, 25, 26, 27, 28,
      32, 33, 34, 35, 36,
      48, 49, 50, 51, 52,
      62, 63, 64, 65, 66,
      70, 71, 72, 73, 74,
      78, 79, 80, 81, 82,
    ]);
    expect(idsFor(7)).toEqual([40, 41, 42, 43, 44]);
    expect([...idsFor(5), ...idsFor(7)]).toHaveLength(35);
  });

  it('uses a large, high-contrast numeral and a soft mask color', () => {
    expect(COUNTDOWN_COMPACT_FONT_SIZE).toBeGreaterThanOrEqual(90);
    expect(COUNTDOWN_MASK_COLOR).toBe('#000e1e');
  });

  it('keeps every countdown in the top-left safe area, away from the flag, ticker and answer content', () => {
    const countdownSlides = Object.values(animationManifest).filter(config => config.kind === 'countdown' && config.countdown);
    expect(countdownSlides).toHaveLength(35);
    for (const config of countdownSlides) {
      const source = config.countdown!.rect;
      const geometry = getCountdownMaskGeometry(source);
      expect(source[0]).toBeLessThan(250);
      expect(source[1]).toBeLessThan(250);
      expect(geometry.rx).toBe(COUNTDOWN_COMPACT_RADIUS_X);
      expect(geometry.ry).toBe(COUNTDOWN_COMPACT_RADIUS_Y);
      expect(geometry.cy + geometry.ry).toBeLessThan(300);
      expect(geometry.cx + geometry.rx).toBeLessThan(350);
      expect(geometry.fontSize).toBe(COUNTDOWN_COMPACT_FONT_SIZE);
    }
    expect(COUNTDOWN_COMPACT_OFFSET_Y).toBe(10);
  });
});
