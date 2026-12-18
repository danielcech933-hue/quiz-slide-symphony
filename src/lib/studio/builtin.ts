import { slides } from '@/data/deck';

/**
 * The finished VÍM quiz show lives in the library as a protected built-in project.
 * It is played by the original presenter console, not by the Studio editor.
 */
export const VIM_PROJECT = {
  id: 'vim',
  name: 'VÍM – Kvízová show',
  typeLabel: 'Kvíz / prezentace',
  description: 'Původní hotová kvízová show s moderátorskou režií',
  /** 92 original slides plus the intro video. */
  slideCount: slides.length + 1,
  cover: slides[0]?.image ?? '',
} as const;
