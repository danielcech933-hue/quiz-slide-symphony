export function clampSlide(value: number, total: number): number {
  return Math.max(1, Math.min(total, Number.isFinite(value) ? Math.trunc(value) : 1));
}
export async function restartAudio(audio: Pick<HTMLAudioElement, 'pause' | 'play' | 'currentTime' | 'src'>, src: string): Promise<void> {
  audio.pause();
  if (audio.src !== src) audio.src = src;
  audio.currentTime = 0;
  await audio.play();
}
export type DisplayMessage =
  | { type: 'state'; slide: number; black: boolean; step?: number; enteredAt?: number; revealStartedAt?: number | null; timerStartedAt?: number | null }
  | { type: 'hello' }
  | { type: 'ping' }
  | { type: 'bye' };
export function isDisplayMessage(value: unknown): value is DisplayMessage {
  if (!value || typeof value !== 'object' || !('type' in value)) return false;
  if (value.type === 'hello' || value.type === 'ping' || value.type === 'bye') return true;
  if (value.type !== 'state' || !('slide' in value) || typeof value.slide !== 'number' || !Number.isFinite(value.slide) || !('black' in value) || typeof value.black !== 'boolean') return false;
  if ('step' in value && value.step !== undefined && (typeof value.step !== 'number' || !Number.isFinite(value.step))) return false;
  if ('enteredAt' in value && value.enteredAt !== undefined && (typeof value.enteredAt !== 'number' || !Number.isFinite(value.enteredAt))) return false;
  if ('revealStartedAt' in value && value.revealStartedAt !== undefined && value.revealStartedAt !== null && (typeof value.revealStartedAt !== 'number' || !Number.isFinite(value.revealStartedAt))) return false;
  if ('timerStartedAt' in value && value.timerStartedAt !== undefined && value.timerStartedAt !== null && (typeof value.timerStartedAt !== 'number' || !Number.isFinite(value.timerStartedAt))) return false;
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
