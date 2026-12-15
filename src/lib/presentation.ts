export function clampSlide(value: number, total: number): number {
  return Math.max(0, Math.min(total, Number.isFinite(value) ? Math.trunc(value) : 0));
}
export async function restartAudio(audio: Pick<HTMLAudioElement, 'pause' | 'play' | 'currentTime' | 'src'>, src: string): Promise<void> {
  audio.pause();
  if (audio.src !== src) audio.src = src;
  audio.currentTime = 0;
  await audio.play();
}
export function parseUsedCategories(value: string | undefined): number[] {
  if (!value) return [];
  return [...new Set(value.split(',').map(part => Number(part.trim())).filter(id => Number.isSafeInteger(id) && id > 0))];
}

export const WHEEL_SPIN_DURATION_MS = 5400;
export const WHEEL_TO_COUNTDOWN_DELAY_MS = 2000;

export function getRemainingCountdownSeconds(durationSeconds: number, startedAt: number, now = Date.now()): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  if (!Number.isFinite(startedAt) || startedAt <= 0) return Math.ceil(durationSeconds);
  return Math.max(0, Math.ceil((durationSeconds * 1000 - (now - startedAt)) / 1000));
}

export const WHEEL_SEGMENT_VALUES = [10, 15, 20, 10, 15, 20] as const;
const WHEEL_SEGMENT_CENTERS_DEG = [-60, 0, 60, 120, 180, 240] as const;

export function createWheelSpin(currentRotation: number, random: () => number = Math.random): { rotation: number; result: (typeof WHEEL_SEGMENT_VALUES)[number] } {
  const safeRandom = (value: number) => Number.isFinite(value) ? Math.min(0.999999999, Math.max(0, value)) : 0;
  const segmentIndex = Math.floor(safeRandom(random()) * WHEEL_SEGMENT_VALUES.length);
  const targetAngle = ((270 - WHEEL_SEGMENT_CENTERS_DEG[segmentIndex]!) % 360 + 360) % 360;
  const safeRotation = Number.isFinite(currentRotation) ? Math.max(0, currentRotation) : 0;
  const currentAngle = ((safeRotation % 360) + 360) % 360;
  const alignment = (targetAngle - currentAngle + 360) % 360;
  const extraTurns = 5 + Math.floor(safeRandom(random()) * 3);
  return { rotation: safeRotation + alignment + extraTurns * 360, result: WHEEL_SEGMENT_VALUES[segmentIndex]! };
}

export type DisplayMessage =
  | { type: 'state'; slide: number; black: boolean; step?: number; enteredAt?: number; revealStartedAt?: number | null; timerStartedAt?: number | null; usedCategories?: number[]; wheelRotation?: number; wheelFromRotation?: number; wheelResult?: number; wheelSpinStartedAt?: number; countdownStartedAt?: number; introElapsedMs?: number; introVariant?: 'intro' | 'ori'; introStartedAt?: number }
  | { type: 'hello' }
  | { type: 'ping' }
  | { type: 'bye' };
export function isDisplayMessage(value: unknown): value is DisplayMessage {
  if (!value || typeof value !== 'object' || !('type' in value)) return false;
  if (value.type === 'hello' || value.type === 'ping' || value.type === 'bye') return true;
  if (value.type !== 'state' || !('slide' in value) || typeof value.slide !== 'number' || !Number.isSafeInteger(value.slide) || value.slide < 0 || !('black' in value) || typeof value.black !== 'boolean') return false;
  if ('step' in value && value.step !== undefined && (typeof value.step !== 'number' || !Number.isSafeInteger(value.step) || value.step < 0)) return false;
  if ('enteredAt' in value && value.enteredAt !== undefined && (typeof value.enteredAt !== 'number' || !Number.isFinite(value.enteredAt) || value.enteredAt < 0)) return false;
  if ('revealStartedAt' in value && value.revealStartedAt !== undefined && value.revealStartedAt !== null && (typeof value.revealStartedAt !== 'number' || !Number.isFinite(value.revealStartedAt) || value.revealStartedAt < 0)) return false;
  if ('timerStartedAt' in value && value.timerStartedAt !== undefined && value.timerStartedAt !== null && (typeof value.timerStartedAt !== 'number' || !Number.isFinite(value.timerStartedAt) || value.timerStartedAt < 0)) return false;
  if ('usedCategories' in value && value.usedCategories !== undefined && (!Array.isArray(value.usedCategories) || value.usedCategories.some(id => typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1))) return false;
  if ('wheelRotation' in value && value.wheelRotation !== undefined && (typeof value.wheelRotation !== 'number' || !Number.isFinite(value.wheelRotation) || value.wheelRotation < 0)) return false;
  if ('wheelFromRotation' in value && value.wheelFromRotation !== undefined && (typeof value.wheelFromRotation !== 'number' || !Number.isFinite(value.wheelFromRotation) || value.wheelFromRotation < 0)) return false;
  if ('wheelResult' in value && value.wheelResult !== undefined && ![0, 10, 15, 20].includes(value.wheelResult as number)) return false;
  if ('wheelSpinStartedAt' in value && value.wheelSpinStartedAt !== undefined && (typeof value.wheelSpinStartedAt !== 'number' || !Number.isFinite(value.wheelSpinStartedAt) || value.wheelSpinStartedAt < 0)) return false;
  if ('countdownStartedAt' in value && value.countdownStartedAt !== undefined && (typeof value.countdownStartedAt !== 'number' || !Number.isFinite(value.countdownStartedAt) || value.countdownStartedAt < 0)) return false;
  if ('introElapsedMs' in value && value.introElapsedMs !== undefined && (typeof value.introElapsedMs !== 'number' || !Number.isFinite(value.introElapsedMs) || value.introElapsedMs < 0)) return false;
  if ('introVariant' in value && value.introVariant !== undefined && value.introVariant !== 'intro' && value.introVariant !== 'ori') return false;
  if ('introStartedAt' in value && value.introStartedAt !== undefined && (typeof value.introStartedAt !== 'number' || !Number.isFinite(value.introStartedAt) || value.introStartedAt < 0)) return false;
  return true;
}


export async function toggleAudioPlayback(
  audio: Pick<HTMLAudioElement, 'paused' | 'pause' | 'play' | 'ended' | 'currentTime' | 'duration'>,
): Promise<'playing' | 'paused'> {
  if (!audio.paused) {
    audio.pause();
    return 'paused';
  }

  if (
    audio.ended ||
    (Number.isFinite(audio.duration) && audio.duration > 0 && audio.currentTime >= audio.duration)
  ) {
    audio.currentTime = 0;
  }

  await audio.play();
  return 'playing';
}


export function resolveSessionId(
  session: string | undefined,
  createId: () => string,
): string {
  const existing = session?.trim();
  return existing || createId();
}


/** Slides whose answers A–D reveal themselves after the slide is entered. */
export const AUTO_REVEAL_SLIDE_IDS: readonly number[] = [5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19];
export const AUTO_REVEAL_FIRST_DELAY_MS = 1500;
export const AUTO_REVEAL_INTERVAL_MS = 900;

export function isAutoRevealSlide(slideId: number): boolean {
  return AUTO_REVEAL_SLIDE_IDS.includes(slideId);
}

/** Delay from slide entry for each answer, in reveal order; empty for other slides. */
export function autoRevealSchedule(slideId: number, answerCount = 4): number[] {
  if (!isAutoRevealSlide(slideId)) return [];
  return Array.from({ length: Math.max(0, answerCount) }, (_, index) => AUTO_REVEAL_FIRST_DELAY_MS + index * AUTO_REVEAL_INTERVAL_MS);
}

/** A timed step never lowers the step and never jumps past the answer it reveals. */
export function applyAutoRevealStep(currentStep: number, revealedStep: number): number {
  return Math.max(currentStep, revealedStep);
}

/**
 * Starts the reveal timers for one slide entry and returns a function that cancels them.
 * Only the moderator window calls this; the audience window follows the broadcast step.
 */
export function startAutoReveal(
  slideId: number,
  answerCount: number,
  elapsedMs: number,
  onStep: (step: number) => void,
): () => void {
  const timers = autoRevealSchedule(slideId, answerCount).map((delay, index) =>
    setTimeout(() => onStep(index + 1), Math.max(0, delay - elapsedMs)),
  );
  return () => timers.forEach(timer => clearTimeout(timer));
}


/** Compare audio URLs after resolving relative paths against the current page. */
export function isSameAudioSource(currentSrc: string, requestedSrc: string, baseUrl: string): boolean {
  try {
    return new URL(currentSrc, baseUrl).href === new URL(requestedSrc, baseUrl).href;
  } catch {
    return currentSrc === requestedSrc;
  }
}


/** Slides 22, 56 and 57 contain audio samples that the moderator starts manually. Slide 90 also waits for the moderator's countdown start. */
export function shouldAutoPlaySlideAudio(slideId: number, hasAudio: boolean, hasManualAudioButtons: boolean): boolean {
  return hasAudio && ![22, 56, 57, 90].includes(slideId) && !hasManualAudioButtons;
}
