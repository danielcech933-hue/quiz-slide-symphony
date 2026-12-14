import registry from './deck.json';
const pointers = import.meta.glob<{ url: string }>('../assets/*.asset.json', { eager: true, import: 'default' });
function assetUrl(filename: string): string {
  const pointer = pointers[`../assets/${filename}.asset.json`];
  if (!pointer) throw new Error(`Missing original presentation asset: ${filename}`);
  return pointer.url;
}
function imageUrl(filename: string): string {
  return filename.endsWith('.svg') ? `/slides/${filename}` : assetUrl(filename);
}
export type Slide = {
  id: number;
  title: string;
  image: string;
  audio: { file: string; label: string; url: string }[];
  links: { label: string; slide: number }[];
  notes: string;
};
export const slides: Slide[] = registry.map(slide => ({ ...slide, image: imageUrl(slide.image), audio: slide.audio.map(clip => ({ ...clip, url: assetUrl(clip.file) })) }));
