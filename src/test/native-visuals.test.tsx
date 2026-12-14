import { renderToStaticMarkup } from 'react-dom/server';
import { NativeSlideArtwork } from '@/components/NativeSlideArtwork';
import { FlagArtwork, CountryOutline } from '@/components/FlagArtwork';
import { slides } from '@/data/deck';

describe('Native visual system coverage', () => {
  it('renders every slide with a native template or its dedicated category-board renderer', () => {
    expect(slides).toHaveLength(92);
    for (const slide of slides) {
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      if (slide.id === 4) {
        expect(markup).toBe('');
      } else {
        expect(markup).toContain('native-slide');
      }
    }
  });

  it('renders every country flag as native vector artwork, never as a cropped slide image', () => {
    const codes = ["EE","MT","ES","IR","RO","LV","CA","TH","VN","IT","LI","DZ","BG","IE","FI","SI","KZ","KR","DE","GB","LB","AO","MN","IL","CM","SD","CR","PT","VA","SM","UY","CZ"];
    for (const code of codes) {
      const markup = renderToStaticMarkup(<FlagArtwork code={code} />);
      expect(markup).toContain('<svg');
      expect(markup).toContain('Vlajka:');
      expect(markup).not.toContain('>?</text>');
    }
    const slide28 = renderToStaticMarkup(<NativeSlideArtwork slide={slides[27]} step={0} />);
    expect(slide28).toContain('Vlajka: Rumunsko');
  });

  it('uses a distinct silhouette for each country in the outline round', () => {
    const codes = ['NO', 'CY', 'HU', 'FR', 'AR'] as const;
    const paths = codes.map(code => renderToStaticMarkup(<CountryOutline code={code} />));
    expect(new Set(paths).size).toBe(5);
  });

  it('uses the real film titles from the deck notes on the film recap slide', () => {
    const recap = renderToStaticMarkup(<NativeSlideArtwork slide={slides[59]} step={0} />);
    for (const title of ['Císařův pekař – Pekařův císař', 'Forrest Gump', 'Kurva, hoši, guten tag!', 'Marečku, podejte mi pero!', 'Sněženky a machři']) {
      expect(recap).toContain(title);
    }
    expect(recap).not.toContain('DOPLNIT');
  });

  it('does not use old full-slide crop artifacts in native audio and recap cards', () => {
    const audio = renderToStaticMarkup(<NativeSlideArtwork slide={slides[58]} step={0} />);
    const recap = renderToStaticMarkup(<NativeSlideArtwork slide={slides[59]} step={0} />);
    expect(audio).toContain('native-audio-wave');
    expect(recap).not.toContain('NÁZEV FILMU DOPLNIT');
  });
});
