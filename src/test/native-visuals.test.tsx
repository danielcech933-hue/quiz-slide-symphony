import { renderToStaticMarkup } from 'react-dom/server';
import { NativeSlideArtwork } from '@/components/NativeSlideArtwork';
import { AnimatedSlide } from '@/components/AnimatedSlide';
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

  it('uses the winter frame as the shared native-slide background layer', () => {
    const regular = [
      slides.find(slide => slide.id === 1)!,
      slides.find(slide => slide.id === 32)!,
      slides.find(slide => slide.id === 54)!,
      slides.find(slide => slide.id === 86)!,
    ];
    for (const slide of regular) {
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain('class="native-slide');
    }
  });

  it('adds the winter edge frame to the special category board while keeping its content above it', () => {
    const categorySlide = slides.find(slide => slide.id === 4)!;
    const markup = renderToStaticMarkup(
      <AnimatedSlide
        slide={categorySlide}
        step={0}
        enteredAt={0}
        revealStartedAt={null}
        timerStartedAt={null}
      />
    );
    expect(markup).toContain('category-board-winter-frame');
    expect(markup).toContain('category-board-backdrop');
    expect(markup).toContain('category-board-content');
    expect(markup.indexOf('category-board-winter-frame')).toBeLessThan(markup.indexOf('category-board-content'));
  });

  it('uses city photos on slides 38 and 84, with only the city name below slide 84 photos', () => {
    const slide38 = slides.find(slide => slide.id === 38)!;
    const slide84 = slides.find(slide => slide.id === 84)!;
    const slide38Markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide38} step={0} />);
    const slide84Markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide84} step={0} />);

    for (const [path, city] of [
      ['/madrid.jpg', 'MADRID'],
      ['/riga.jpg', 'RIGA'],
      ['/ottawa.jpg', 'OTTAWA'],
      ['/bangkok.jpg', 'BANGKOK'],
      ['/hanoj-hlavni-mesto-vietnamu-00.jpg', 'HANOJ'],
    ]) {
      expect(slide38Markup).toContain(`src="${path}"`);
      expect(slide38Markup).toContain(`alt="${city}"`);
    }
    for (const [path, city] of [
      ['/helsinky.jpeg', 'HELSINKY'],
      ['/lublaň.jpg', 'LUBLAŇ'],
      ['/astana.jpg', 'ASTANA'],
      ['/soul.jpg', 'SOUL'],
      ['/berlín.jpg', 'BERLÍN'],
    ]) {
      expect(slide84Markup).toContain(`src="${path}"`);
      expect(slide84Markup).toContain(`alt="${city}"`);
      expect(slide84Markup).toContain(`<span>${city}</span>`);
    }
    expect(slide38Markup.match(/native-recap-photo/g)).toHaveLength(5);
    expect(slide84Markup.match(/native-recap-photo/g)).toHaveLength(5);
    for (const country of ['FINSKO', 'SLOVINSKO', 'KAZACHSTÁN', 'JIŽNÍ KOREA', 'NĚMECKO']) {
      expect(slide84Markup).toContain(`<strong>${country}</strong>`);
    }
    expect(slide38Markup).not.toContain('native-recap-flag');
    expect(slide84Markup).not.toContain('native-recap-flag');
    for (const country of ['FINSKO', 'SLOVINSKO', 'KAZACHSTÁN', 'JIŽNÍ KOREA', 'NĚMECKO']) {
      expect(slide84Markup).toContain(`<strong>${country}</strong>`);
    }
  });

  it('uses the uploaded national flag images on slides 32–36 in the correct country order', () => {
    const expected = [
      { id: 32, src: '/vlajka španělska.webp', alt: 'Vlajka ŠPANĚLSKO' },
      { id: 33, src: '/vlajka lotyšska.webp', alt: 'Vlajka LOTYŠSKO' },
      { id: 34, src: '/vlajka kanady.webp', alt: 'Vlajka KANADA' },
      { id: 35, src: '/vlajka thajska.webp', alt: 'Vlajka THAJSKO' },
      { id: 36, src: '/vlajka vietnamu.webp', alt: 'Vlajka VIETNAM' },
    ];
    for (const item of expected) {
      const slide = slides.find(candidate => candidate.id === item.id)!;
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain(`src="${item.src}"`);
      expect(markup).toContain(`alt="${item.alt}"`);
      expect(markup).toContain('native-flag-hero-image');
    }
  });

  it('uses the uploaded black-and-white outline images on slides 40–44 in country order', () => {
    const expected = [
      { id: 40, src: '/obrys_norsko.png', alt: 'Obrys státu OBRYS 01' },
      { id: 41, src: '/obrys_kypr.png', alt: 'Obrys státu OBRYS 02' },
      { id: 42, src: '/obrys_madarsko.png', alt: 'Obrys státu OBRYS 03' },
      { id: 43, src: '/obrys_francie.png', alt: 'Obrys státu OBRYS 04' },
      { id: 44, src: '/obrys_argentina.png', alt: 'Obrys státu OBRYS 05' },
    ];
    for (const item of expected) {
      const slide = slides.find(candidate => candidate.id === item.id)!;
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain(`src="${item.src}"`);
      expect(markup).toContain(`alt="${item.alt}"`);
      expect(markup).toContain('native-outline-hero-image');
    }
  });

  it('renders only the five coloured outline images in image-only cards on slide 46', () => {
    const recap = renderToStaticMarkup(<NativeSlideArtwork slide={slides[45]!} step={0} />);
    const expected = [
      '/obrys norsko barevný.jpg',
      '/obrys kypr barevný.jpg',
      '/obrys madarsko barevný.jpg',
      '/obrys francie barevný.jpg',
      '/obrys argentina barevný.jpg',
    ];
    for (const src of expected) expect(recap).toContain(`src="${src}"`);
    expect(recap.match(/native-outline-recap-image/g)).toHaveLength(5);
    expect(recap.match(/class="native-outline-card"/g)).toHaveLength(5);
    const cardsMarkup = recap.slice(recap.indexOf('<div class="native-outline-grid">'), recap.indexOf('</div><button'));
    expect(cardsMarkup).not.toContain('native-outline-number');
    expect(cardsMarkup).not.toContain('<strong');
    expect(cardsMarkup).not.toContain('<p');
    for (const country of ['NORSKO', 'KYPR', 'MAĎARSKO', 'FRANCIE', 'ARGENTINA']) {
      expect(cardsMarkup).toContain(`class="native-outline-card-title">${country}</span>`);
    }
  });

  it('shows the uploaded looping reaction GIF on slide 86 only and keeps slide 85 as the jackpot', () => {
    const slide86 = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 86)!} step={0} />);
    const slide85 = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 85)!} step={0} />);
    expect(slide86).toContain('src="/slide-86-laugh.gif"');
    expect(slide86).toContain('native-penalty-gif');
    expect(slide86).toContain('POKRAČOVAT');
    expect(slide85).not.toContain('slide-86-laugh.gif');
    expect(slide85).toContain('JACKPOT!');
  });

  it('uses the uploaded national flag images on slides 78–82 in the correct country order', () => {
    const expected = [
      { id: 78, src: '/vlajka finska.webp', alt: 'Vlajka FINSKO' },
      { id: 79, src: '/vlajka slovinska.webp', alt: 'Vlajka SLOVINSKO' },
      { id: 80, src: '/vlajka kazachstán.png', alt: 'Vlajka KAZACHSTÁN' },
      { id: 81, src: '/vlajka jižní korea.webp', alt: 'Vlajka JIŽNÍ KOREA' },
      { id: 82, src: '/vlajka německa.png', alt: 'Vlajka NĚMECKO' },
    ];
    for (const item of expected) {
      const slide = slides.find(candidate => candidate.id === item.id)!;
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain(`src="${item.src}"`);
      expect(markup).toContain(`alt="${item.alt}"`);
      expect(markup).toContain('native-flag-hero-image');
    }
  });

  it('uses the uploaded national flag images on slides 62–66 in the correct order', () => {
    const expected = [
      { id: 62, src: '/vlajka italie.webp', alt: 'Vlajka VLAJKA 01' },
      { id: 63, src: '/vlajka lichtenštejnska.webp', alt: 'Vlajka VLAJKA 02' },
      { id: 64, src: '/vlajka alžírska.svg', alt: 'Vlajka VLAJKA 03' },
      { id: 65, src: '/vlajka bulharska.webp', alt: 'Vlajka VLAJKA 04' },
      { id: 66, src: '/vlajka irska.svg', alt: 'Vlajka VLAJKA 05' },
    ];
    for (const item of expected) {
      const slide = slides.find(candidate => candidate.id === item.id)!;
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain(`src="${item.src}"`);
      expect(markup).toContain(`alt="${item.alt}"`);
      expect(markup).toContain('native-flag-hero-image');
    }
  });

  it('uses the same five small flag images in slide 68 recap, preserving slide 30 flags', () => {
    const recap68 = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 68)!} step={0} />);
    const expected = [
      '/vlajka italie.webp',
      '/vlajka lichtenštejnska.webp',
      '/vlajka alžírska.svg',
      '/vlajka bulharska.webp',
      '/vlajka irska.svg',
    ];
    for (const src of expected) expect(recap68).toContain(`src="${src}"`);
    expect(recap68.match(/native-answer-flag-image/g)).toHaveLength(5);
    expect(recap68).toContain('Itálie');
    expect(recap68).toContain('Lichtenštejnsko');
    expect(recap68).toContain('Alžírsko');
    expect(recap68).toContain('Bulharsko');
    expect(recap68).toContain('Irsko');
  });

  it('reveals partner logos in stable phases and cross-fades the intro finale on slide 1', () => {
    const intro = slides.find(slide => slide.id === 1)!;
    const firstPartner = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={5000} />);
    const allPartners = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={17000} />);
    const finale = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={21000} />);

    expect(firstPartner).toContain('data-intro-phase="partners-1"');
    expect(firstPartner).toContain('native-intro-partner-grid count-1');
    expect(firstPartner).toContain('RENKEI');
    expect(allPartners).toContain('data-intro-phase="partners-4"');
    expect(allPartners.match(/class="native-intro-partner native-intro-partner--/g)).toHaveLength(4);
    expect(finale).toContain('data-intro-phase="finale"');
    expect(finale).toContain('native-intro-heading-group--partners');
    expect(finale).toContain('native-intro-heading-group--finale');
    expect(finale).toContain('native-intro-partner-grid is-finale');
    expect(finale).toContain('ZÁBAVNÝ KVÍZ ZNALOSTÍ');
    for (const logo of ['/sponsors/renkei.webp', '/sponsors/brandlift.webp', '/sponsors/siris.webp', '/sponsors/vintas.webp']) {
      expect(finale).toContain(`src="${logo}"`);
    }
  });

  it('uses the five uploaded first-round flag images on slides 24–28 in the correct order', () => {
    const expected = [
      { id: 24, src: '/vlajka estonska.webp', alt: 'Vlajka UKÁZKA 1' },
      { id: 25, src: '/vlajka malty.webp', alt: 'Vlajka UKÁZKA 2' },
      { id: 26, src: '/vlajka španělska.webp', alt: 'Vlajka UKÁZKA 3' },
      { id: 27, src: '/vlajka iránu.webp', alt: 'Vlajka UKÁZKA 4' },
      { id: 28, src: '/vlajka rumunska.png', alt: 'Vlajka UKÁZKA 5' },
    ];
    for (const item of expected) {
      const slide = slides.find(candidate => candidate.id === item.id)!;
      const markup = renderToStaticMarkup(<NativeSlideArtwork slide={slide} step={0} />);
      expect(markup).toContain(`src="${item.src}"`);
      expect(markup).toContain(`alt="${item.alt}"`);
      expect(markup).toContain('native-flag-hero-image');
    }
  });

  it('uses the correct five small flag images in slide 30 and slide 68 recaps', () => {
    const recap30 = renderToStaticMarkup(<NativeSlideArtwork slide={slides[29]!} step={0} />);
    const recap68 = renderToStaticMarkup(<NativeSlideArtwork slide={slides[67]!} step={0} />);
    const paths30 = [
      '/vlajka estonska.webp',
      '/vlajka malty.webp',
      '/vlajka španělska.webp',
      '/vlajka iránu.webp',
      '/vlajka rumunska.png',
    ];
    const paths68 = [
      '/vlajka italie.webp',
      '/vlajka lichtenštejnska.webp',
      '/vlajka alžírska.svg',
      '/vlajka bulharska.webp',
      '/vlajka irska.svg',
    ];
    for (const path of paths30) expect(recap30).toContain(`src="${path}"`);
    for (const path of paths68) expect(recap68).toContain(`src="${path}"`);
    expect(recap30.match(/native-answer-flag-image/g)).toHaveLength(5);
    expect(recap68.match(/native-answer-flag-image/g)).toHaveLength(5);
  });

  it('shows the five uploaded logo images on slides 54 and 76 with only the ticker below each image', () => {
    const recap54 = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 54)!} step={0} />);
    const recap76 = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 76)!} step={0} />);
    const logos54 = [
      '/ticker-logos/walmart.svg',
      '/ticker-logos/jpy-try-coin.jpg',
      '/ticker-logos/wheat.jpg',
      '/ticker-logos/mondelez.webp',
      '/ticker-logos/harley-davidson.png',
    ];
    const logos76 = [
      '/ticker-logos/coca-cola.png',
      '/ticker-logos/american-express.png',
      '/ticker-logos/walt-disney.jpg',
      '/ticker-logos/nike.svg',
      '/ticker-logos/pepsi.webp',
    ];
    for (const src of logos54) expect(recap54).toContain(`src="${src}"`);
    for (const src of logos76) expect(recap76).toContain(`src="${src}"`);
    expect(recap54.match(/native-ticker-logo-image/g)).toHaveLength(5);
    expect(recap76.match(/<img class="native-ticker-logo-image/g)).toHaveLength(5);
    for (const symbol of ['WMT', 'JPY / TRY', 'ZW', 'MDLZ', 'HOG']) expect(recap54).toContain(symbol);
    for (const symbol of ['KO', 'AXP', 'DIS', 'NKE', 'PEP']) expect(recap76).toContain(symbol);
    expect(recap76).toContain('native-ticker-logo-image--light');
    for (const description of ['The Coca-Cola Company', 'American Express Company', 'The Walt Disney Company', 'NIKE, Inc.', 'PepsiCo, Inc.']) {
      expect(recap76).not.toContain(description);
    }
    expect(recap76).not.toContain('Nápoje a nealkoholické nápoje');
    expect(recap76).not.toContain('Platební a finanční služby');
    expect(recap76).not.toContain('Zábava, film a média');
    expect(recap76).not.toContain('Sportovní obuv a oblečení');
    expect(recap76).not.toContain('Nápoje a potraviny');
  });

  it('uses HOG instead of the old pig placeholder on ticker slide 52 and its recap', () => {
    const tickerSlide = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 52)!} step={0} />);
    const recapSlide = renderToStaticMarkup(<NativeSlideArtwork slide={slides.find(slide => slide.id === 54)!} step={0} />);
    expect(tickerSlide).toContain('HOG');
    expect(tickerSlide).not.toContain('PRASÁTKO');
    expect(recapSlide).toContain('HOG');
    expect(recapSlide).not.toContain('PRASÁTKO');
    expect(recapSlide).toContain('native-ticker-logo-image');
    expect(recapSlide).not.toContain('Harley-Davidson, Inc.');
  });

  it('reveals partner logos in music order and resolves to the VÍM finale', () => {
    const intro = slides[0]!;
    const opening = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={0} />);
    expect(opening).toContain("PROJEKT PODPOŘILI");
    expect(opening).not.toContain('alt="RENKEI"');

    const firstReveal = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={5000} />);
    expect(firstReveal).toContain('alt="RENKEI"');
    expect(firstReveal).not.toContain('alt="BRANDLIFT"');

    const secondReveal = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={8000} />);
    expect(secondReveal).toContain('alt="RENKEI"');
    expect(secondReveal).toContain('alt="BRANDLIFT"');
    expect(secondReveal).not.toContain('alt="SIRIS"');

    const allPartners = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={17500} />);
    for (const partner of ['RENKEI', 'BRANDLIFT', 'SIRIS', 'VINTAS']) expect(allPartners).toContain(`alt="${partner}"`);

    const finale = renderToStaticMarkup(<NativeSlideArtwork slide={intro} step={0} introElapsedMs={22000} />);
    expect(finale).toContain('native-intro-brand-mark');
    expect(finale).toContain('VÍM · VĚDOMOSTNÍ KVÍZ');
    expect(finale).toContain('native-intro-partner-grid is-finale');
  });

  it('renders remaining country flags as native vector artwork', () => {
    const codes = ["LV","CA","TH","VN","IT","LI","DZ","BG","IE","FI","SI","KZ","KR","DE","GB","LB","AO","MN","IL","CM","SD","CR","PT","VA","SM","UY","CZ"];
    for (const code of codes) {
      const markup = renderToStaticMarkup(<FlagArtwork code={code} />);
      expect(markup).toContain('<svg');
      expect(markup).toContain('Vlajka:');
      expect(markup).not.toContain('>?</text>');
    }
  });

  it('uses a distinct silhouette for each country in the outline round', () => {
    const codes = ['NO', 'CY', 'HU', 'FR', 'AR'] as const;
    const paths = codes.map(code => renderToStaticMarkup(<CountryOutline code={code} />));
    expect(new Set(paths).size).toBe(5);
  });

  it('uses the real film titles from the deck notes on the film recap slide', () => {
    const recap = renderToStaticMarkup(<NativeSlideArtwork slide={slides[59]!} step={0} />);
    for (const title of ['Císařův pekař – Pekařův císař', 'Forrest Gump', 'Kurva, hoši, guten tag!', 'Marečku, podejte mi pero!', 'Sněženky a machři']) {
      expect(recap).toContain(title);
    }
    expect(recap).not.toContain('DOPLNIT');
  });

  it('does not use old full-slide crop artifacts in native audio and recap cards', () => {
    const audio = renderToStaticMarkup(<NativeSlideArtwork slide={slides[58]!} step={0} />);
    const recap = renderToStaticMarkup(<NativeSlideArtwork slide={slides[59]!} step={0} />);
    expect(audio).toContain('native-audio-wave');
    expect(recap).not.toContain('NÁZEV FILMU DOPLNIT');
  });
});
