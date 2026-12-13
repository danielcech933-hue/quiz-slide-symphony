import { describe, expect, it } from 'vitest';
import registry from '@/data/deck.json';
import { slides } from '@/data/deck';

describe('Original quiz deck integrity', () => {
  it('contains the complete 92-slide source deck in consecutive order', () => {
    expect(registry).toHaveLength(92);
    expect(registry.map((slide) => slide.id)).toEqual(
      Array.from({ length: 92 }, (_, index) => index + 1),
    );
  });

  it('resolves every slide image and audio file through its asset pointer', () => {
    expect(slides).toHaveLength(registry.length);
    for (const slide of slides) {
      expect(slide.image.startsWith('/__l5e/assets-v1/')).toBe(true);
      for (const clip of slide.audio) {
        expect(clip.url.startsWith('/__l5e/assets-v1/')).toBe(true);
        expect(clip.file).toBeTruthy();
        expect(clip.label.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps every internal navigation target inside the deck', () => {
    const ids = new Set(registry.map((slide) => slide.id));
    for (const slide of registry) {
      expect(slide.image).toBeTruthy();
      expect(Array.isArray(slide.audio)).toBe(true);
      expect(Array.isArray(slide.links)).toBe(true);
      expect(typeof slide.notes).toBe('string');
      for (const link of slide.links) {
        expect(ids.has(link.slide), `slide ${slide.id} links to missing slide ${link.slide}`).toBe(true);
        expect(link.label.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
