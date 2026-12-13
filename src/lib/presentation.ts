export function clampSlide(value: number, total: number): number {
  return Math.max(1, Math.min(total, Number.isFinite(value) ? Math.trunc(value) : 1));
}
export async function restartAudio(audio: Pick<HTMLAudioElement, 'pause' | 'play' | 'currentTime' | 'src'>, src: string): Promise<void> {
  audio.pause();
  if (audio.src !== src) audio.src = src;
  audio.currentTime = 0;
  await audio.play();
}
export type DisplayMessage = { type: 'state'; slide: number; black: boolean } | { type: 'hello' } | { type: 'ping' } | { type: 'bye' };
export function isDisplayMessage(value: unknown): value is DisplayMessage {
  if (!value || typeof value !== 'object' || !('type' in value)) return false;
  if (value.type === 'hello' || value.type === 'ping' || value.type === 'bye') return true;
  return value.type === 'state' && 'slide' in value && typeof value.slide === 'number' && Number.isFinite(value.slide) && 'black' in value && typeof value.black === 'boolean';
}
