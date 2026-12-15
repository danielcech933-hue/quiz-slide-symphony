import { describe, expect, it } from 'vitest';
import registry from '@/data/deck.json';
import { slides } from '@/data/deck';
import { animationManifest } from '@/data/animationManifest';
import { wrapCategory } from '@/lib/category-text';
import { FILM_RECAP_SLIDE_ID, FILM_RECAP_TITLES } from '@/data/filmRecap';

describe('Original quiz deck integrity', () => {
  it('wraps multi-word category labels on real whitespace', () => {
    expect(wrapCategory('ČESKÁ TRADIČNÍ KUCHYNĚ')).toEqual(['ČESKÁ TRADIČNÍ', 'KUCHYNĚ']);
    expect(wrapCategory('EXCEL TABULKY')).toEqual(['EXCEL TABULKY']);
    expect(wrapCategory('HPP – SMLOUVY')).toEqual(['HPP – SMLOUVY']);
  });

  it('keeps the five film recap answers in the supplied left-to-right order', () => {
    expect(FILM_RECAP_SLIDE_ID).toBe(60);
    expect(FILM_RECAP_TITLES.map((film) => film.title)).toEqual([
      "Císařův pekař – Pekařův císař",
      "Forrest Gump",
      "Kurva, hoši, guten tag!",
      "Marečku, podejte mi pero!",
      "Sněženky a machři",
    ]);
    expect(FILM_RECAP_TITLES.map((film) => film.lines.join(" "))).toEqual(
      FILM_RECAP_TITLES.map((film) => film.title),
    );
    expect(FILM_RECAP_TITLES.every((film) => film.lines.length >= 1 && film.lines.length <= 3)).toBe(true);
    const slide = registry.find((item) => item.id === 60)!;
    expect(slide.title).toBe("REKAPITULACE – HLÁŠKY Z FILMŮ");
    expect(slide.notes).toContain("5. Sněženky a machři");
    expect(slide.title).not.toContain("DOPLNIT");
  });

  it('contains the complete 92-slide source deck in consecutive order', () => {
    expect(registry).toHaveLength(92);
    expect(registry.map((slide) => slide.id)).toEqual(
      Array.from({ length: 92 }, (_, index) => index + 1),
    );
  });

  it('keeps the first- and second-round category menus separate and complete', () => {
    const firstRound = registry.find(slide => slide.id === 4)!;
    const secondRound = registry.find(slide => slide.id === 21)!;
    const firstRoundTargets = new Set(firstRound.links.map(link => link.slide));
    const secondRoundTargets = secondRound.links.map(link => link.slide);
    expect(secondRoundTargets).toHaveLength(12);
    expect(new Set(secondRoundTargets).size).toBe(12);
    expect(secondRoundTargets.some(target => firstRoundTargets.has(target))).toBe(false);
  });

  it('defines exactly four clickable third-round disciplines on slide 88', () => {
    const menu = registry.find(slide => slide.id === 88)!;
    expect(menu.title).toBe("TŘETÍ KOLO – VÝBĚR DISCIPLÍNY");
    expect(menu.links).toEqual([
      { label: "Filmy", slide: 89 },
      { label: "Povolání", slide: 89 },
      { label: "Činnosti a situace", slide: 89 },
      { label: "Osobnosti", slide: 89 },
    ]);
    expect(registry.find(slide => slide.id === 89)?.title).toBe("KOLO ŠTĚSTÍ");
    expect(registry.find(slide => slide.id === 90)?.title).toBe("ODPOČET TŘETÍHO KOLA");
    expect(registry.find(slide => slide.id === 90)?.links).toEqual([]);
    expect(registry).toHaveLength(92);
    expect(animationManifest[88]?.transition).toEqual({ effect: "switch", durationMs: 2000 });
    expect(animationManifest[89]?.transition?.effect).toBe("warp");
    expect(animationManifest[89]?.kind).toBeUndefined();
  });

  it('adds Mixkit Percussions 04 as the background track to the eight requested recap slides only', () => {
    const targetIds = [60, 68, 76, 84, 54, 46, 38, 30];
    for (const id of targetIds) {
      expect(registry.find(slide => slide.id === id)?.audio).toEqual([
        { file: '/mixkit-percussions-04-736.mp3', label: 'Mixkit Percussions 04 – podkres' },
      ]);
    }
    const targetSet = new Set(targetIds);
    for (const slide of registry) {
      if (!targetSet.has(slide.id) && slide.id !== 1) {
        expect(slide.audio.some(clip => clip.file === '/mixkit-percussions-04-736.mp3')).toBe(false);
      }
    }
  });

  it('adds the stopky countdown sound to every timed challenge slide and slide 90 only', () => {
    const countdownIds = [24, 25, 26, 27, 28, 32, 33, 34, 35, 36, 40, 41, 42, 43, 44, 48, 49, 50, 51, 52, 62, 63, 64, 65, 66, 70, 71, 72, 73, 74, 78, 79, 80, 81, 82];
    const targetIds = [...countdownIds, 90];
    for (const id of targetIds) {
      expect(registry.find(slide => slide.id === id)?.audio).toEqual([
        expect.objectContaining({ file: '/STOPKY.wav', label: 'Stopky – zvuk odpočtu' }),
      ]);
    }
    const targetSet = new Set(targetIds);
    for (const slide of registry) {
      if (!targetSet.has(slide.id)) {
        expect(slide.audio.some(clip => clip.file === '/STOPKY.wav')).toBe(false);
      }
    }
  });

  it('resolves every slide image and audio file through its asset pointer', () => {
    expect(slides).toHaveLength(registry.length);
    for (const slide of slides) {
      expect(slide.image.startsWith('/__l5e/assets-v1/')).toBe(true);
      for (const clip of slide.audio) {
        if (clip.file.startsWith('/')) {
          expect(clip.url).toBe(clip.file);
        } else {
          expect(clip.url.startsWith('/__l5e/assets-v1/')).toBe(true);
        }
        expect(clip.file).toBeTruthy();
        expect(clip.label.trim().length).toBeGreaterThan(0);
      }
    }
    expect(slides.find(slide => slide.id === 1)?.audio).toEqual([
      expect.objectContaining({ file: '/Moja_skladba_3_oriznuto.m4a', label: 'Úvodní hudba', url: '/Moja_skladba_3_oriznuto.m4a' }),
    ]);
  });

  it('uses the seven supplied questions and routes only each correct answer to the solution slide', () => {
    const expected = new Map([
      [8, { title: "Která země vyhrála první mistrovství světa ve fotbale v roce 1930?", correct: "C" }],
      [11, { title: "Proč se kovová lžíce zdá chladnější než dřevěná, když mají obě stejnou teplotu?", correct: "B" }],
      [14, { title: "Co na burze přesně označuje pojem „Short Squeeze“?", correct: "B" }],
      [15, { title: "Která banka působící na českém trhu je nejstarší a její kořeny sahají až do roku 1825?", correct: "C" }],
      [17, { title: "Které 3 údaje jsou podle zákoníku práce povinnými náležitostmi pracovní smlouvy, bez kterých smlouva nevznikne?", correct: "B" }],
      [18, { title: "Co přesně je „cmunda po kaplicku“?", correct: "B" }],
      [19, { title: "Co v pivovarnictví přesně vyjadřuje označení „12° pivo“ (dvanáctka)?", correct: "C" }],
    ]);
    for (const [id, value] of expected) {
      const slide = registry.find((item) => item.id === id)!;
      expect(slide.title).toBe(value.title);
      expect(slide.links).toHaveLength(4);
      for (const link of slide.links) {
        const target = link.label.startsWith(`${value.correct})`) ? 9 : 10;
        expect(link.slide).toBe(target);
      }
    }
  });
  it('restores interactive animation definitions for answer, countdown and ending slides', () => {
    expect(animationManifest[4]?.kind).toBe("categories");
    expect(animationManifest[5]?.items).toHaveLength(4);
    expect(animationManifest[24]?.transition?.autoAdvanceMs).toBe(5000);
    expect(animationManifest[40]?.transition?.autoAdvanceMs).toBe(7000);
    expect(animationManifest[59]?.items).toHaveLength(5);
    expect(animationManifest[89]?.kind).toBeUndefined();
    expect(animationManifest[90]?.kind).toBeUndefined();
    expect(animationManifest[91]?.timerDelaysMs).toEqual([0, 30000, 45000, 50000, 53000, 55000, 56000]);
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
