import type { CSSProperties } from "react";
import type { Slide } from "@/data/deck";

type Rect = { x: number; y: number; w: number; h: number };
type NativeSlideArtworkProps = {
  slide: Slide;
  onNavigate?: (slideId: number) => void;
  onAudioPlay?: (track: number) => void;
};

const BACKGROUND = "/animations/christmas-background.webp";

const cropMap: Record<number, Rect[]> = {
  1: [
    { x: 188.8, y: 731.2, w: 240.1, h: 220.8 },
    { x: 603.2, y: 780.8, w: 393.6, h: 121.5 },
    { x: 1100.8, y: 764.4, w: 380.8, h: 154.5 },
  ],
  9: [{ x: 309.8, y: 159, w: 960, h: 960 }],
  10: [{ x: 296, y: 184.2, w: 945, h: 945 }],
  22: [
    { x: 83.2, y: 664, w: 248, h: 208 },
    { x: 378.7, y: 664, w: 248, h: 208 },
    { x: 674.2, y: 664, w: 248, h: 208 },
    { x: 969.6, y: 664, w: 248, h: 208 },
    { x: 1265.1, y: 664, w: 248, h: 208 },
  ],
  24: [{ x: 357.5, y: 298.4, w: 885, h: 563.2 }],
  27: [{ x: 309.7, y: 298.4, w: 980.7, h: 563.2 }],
  28: [{ x: 377.6, y: 298.4, w: 844.8, h: 563.2 }],
  30: [
    { x: 328, y: 216, w: 169.6, h: 83.2 },
    { x: 340.4, y: 648, w: 144.9, h: 83.2 },
    { x: 328, y: 792, w: 169.6, h: 83.2 },
  ],
  38: [{ x: 102.4, y: 268.8, w: 406.4, h: 236.8 }],
  54: [
    { x: 112, y: 320, w: 390.4, h: 168 },
    { x: 604.8, y: 320, w: 390.4, h: 168 },
    { x: 1097.6, y: 320, w: 390.4, h: 168 },
    { x: 356.8, y: 731.2, w: 390.4, h: 168 },
    { x: 868.8, y: 731.2, w: 390.4, h: 168 },
  ],
  56: [
    { x: 131.2, y: 640, w: 380.8, h: 304.6 },
    { x: 609.6, y: 640, w: 380.8, h: 304.6 },
    { x: 1088, y: 640, w: 380.8, h: 304.6 },
  ],
  57: [
    { x: 131.2, y: 640, w: 380.8, h: 304.6 },
    { x: 609.6, y: 640, w: 380.8, h: 304.6 },
    { x: 1088, y: 640, w: 380.8, h: 304.6 },
  ],
  59: [
    { x: 83.2, y: 664, w: 248, h: 208 },
    { x: 378.7, y: 664, w: 248, h: 208 },
    { x: 674.2, y: 664, w: 248, h: 208 },
    { x: 969.6, y: 664, w: 248, h: 208 },
    { x: 1265.1, y: 664, w: 248, h: 208 },
  ],
  62: [{ x: 378, y: 299.2, w: 844, h: 563.2 }],
  63: [{ x: 332.5, y: 299.2, w: 934.9, h: 563.2 }],
  64: [{ x: 378, y: 299.2, w: 844, h: 563.2 }],
  65: [{ x: 332.5, y: 299.2, w: 934.9, h: 563.2 }],
  66: [{ x: 332.5, y: 299.2, w: 934.9, h: 563.2 }],
  68: [
    { x: 350.5, y: 216, w: 124.7, h: 83.2 },
    { x: 343.7, y: 360, w: 138.1, h: 83.2 },
    { x: 350.5, y: 504, w: 124.7, h: 83.2 },
    { x: 343.7, y: 648, w: 138.1, h: 83.2 },
    { x: 343.7, y: 792, w: 138.1, h: 83.2 },
  ],
  76: [
    { x: 115.2, y: 313.6, w: 361.6, h: 132.8 },
    { x: 619.2, y: 313.6, w: 361.6, h: 132.8 },
  ],
  89: [
    { x: 62.1, y: 70.8, w: 237.6, h: 118.8 },
    { x: 421.2, y: 80.5, w: 237.6, h: 118.8 },
    { x: 775.6, y: 38.8, w: 277.2, h: 185 },
    { x: 1207.3, y: 70.8, w: 317.9, h: 212.1 },
    { x: 43.3, y: 852.2, w: 260.2, h: 260.2 },
    { x: 1244.8, y: 684.1, w: 240, h: 160 },
    { x: 737, y: 330.2, w: 332.1, h: 221.6 },
    { x: 1248.1, y: 400, w: 310, h: 155 },
    { x: 44.9, y: 620.1, w: 268.3, h: 161 },
    { x: 447.2, y: 919.5, w: 289.8, h: 217.3 },
    { x: 833.4, y: 660.7, w: 310, h: 206.8 },
    { x: 838.3, y: 930.2, w: 312.2, h: 208.3 },
    { x: 26.4, y: 366.7, w: 277.1, h: 138.6 },
    { x: 416, y: 630.6, w: 321, h: 214.2 },
    { x: 1244.8, y: 684.1, w: 240, h: 160 },
    { x: 1265, y: 932.1, w: 260.2, h: 173.6 },
  ],
};

const flags: Record<string, string> = {
  "ŠPANĚLSKO": "🇪🇸", "ŠPANĚLSKO": "🇪🇸", "LOTYŠSKO": "🇱🇻", "KANADA": "🇨🇦",
  "THAJSKO": "🇹🇭", "VIETNAM": "🇻🇳", "FINSKO": "🇫🇮", "SLOVINSKO": "🇸🇮",
  "KAZACHSTÁN": "🇰🇿", "JIŽNÍ KOREA": "🇰🇷", "NĚMECKO": "🇩🇪",
  "ESTONSKO": "🇪🇪", "MALTA": "🇲🇹", "ÍRÁN": "🇮🇷", "RUMUNSKO": "🇷🇴",
  "ITÁLIE": "🇮🇹", "LICHTENŠTEJNSKO": "🇱🇮", "ALŽÍRSKO": "🇩🇿", "BULHARSKO": "🇧🇬",
  "NORSKO": "🇳🇴", "KYPR": "🇨🇾", "MAĎARSKO": "🇭🇺", "FRANCIE": "🇫🇷", "ARGENTINA": "🇦🇷",
  "V. BRITÁNIE": "🇬🇧", "LIBANON": "🇱🇧", "ANGOLA": "🇦🇴", "MONGOLSKO": "🇲🇳",
  "IZRAEL": "🇮🇱", "KAMERUN": "🇨🇲", "SÚDÁN": "🇸🇩", "KOSTARIKA": "🇨🇷",
  "PORTUGALSKO": "🇵🇹", "VATIKÁN": "🇻🇦", "SAN MARINO": "🇸🇲", "URUGUAY": "🇺🇾", "ČESKO": "🇨🇿",
};

const introData: Record<number, { title: string; subtitle: string; detail: string; action: string }> = {
  22: { title: "UHÁDNI SOUNDTRACK", subtitle: "PĚT HUDEBNÍCH UKÁZEK", detail: "Poznáte film nebo seriál podle hudby?", action: "PŘEHRÁT UKÁZKY" },
  23: { title: "HÁDEJ VLAJKU", subtitle: "PĚT VLAJEK · PĚT SEKUND", detail: "Uvidíš 5 vlajek, každá se ukáže na 5 sekund.", action: "SPUSTIT VÝZVU" },
  31: { title: "UHÁDNI 5 HLAVNÍCH MĚST", subtitle: "PĚT STÁTŮ · PĚT SEKUND", detail: "U každé země uveď její hlavní město.", action: "SPUSTIT VÝZVU" },
  39: { title: "UHÁDNI 5 OBRYSŮ STÁTŮ", subtitle: "PĚT OBRYSŮ · SEDM SEKUND", detail: "Poznej stát podle jeho obrysu.", action: "SPUSTIT VÝZVU" },
  47: { title: "UHÁDNI 5 TICKERŮ", subtitle: "PĚT BURZOVNÍCH ZNAČEK", detail: "Poznej společnost nebo instrument podle tickeru.", action: "SPUSTIT VÝZVU" },
  55: { title: "UHÁDNI INTERPRETA A PÍSNIČKU", subtitle: "DOHROMADY 6 BODŮ", detail: "Poslechni si ukázky a poznej interpreta.", action: "SPUSTIT VÝZVU" },
  58: { title: "UHÁDNI 5 HLÁŠEK Z FILMŮ", subtitle: "PĚT FILMOVÝCH UKÁZEK", detail: "Poznej film podle známé hlášky.", action: "SPUSTIT VÝZVU" },
  61: { title: "HÁDEJ VLAJKU", subtitle: "PĚT VLAJEK · PĚT SEKUND", detail: "Poznej stát podle jeho vlajky.", action: "SPUSTIT VÝZVU" },
  69: { title: "UHÁDNI 5 TICKERŮ", subtitle: "BURZOVNÍ KOLO", detail: "Poznej pět burzovních symbolů.", action: "SPUSTIT VÝZVU" },
  77: { title: "UHÁDNI 5 HLAVNÍCH MĚST", subtitle: "PĚT STÁTŮ · PĚT SEKUND", detail: "U každé země uveď její hlavní město.", action: "SPUSTIT VÝZVU" },
};

const countryRounds: Record<number, { heading: string; subject: string; flag?: string; symbol?: string; count: string }> = {
  24: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 1", flag: "🇪🇪", count: "01 / 05" },
  25: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 2", flag: "🇲🇹", count: "02 / 05" },
  26: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 3", flag: "🇪🇸", count: "03 / 05" },
  27: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 4", flag: "🇮🇷", count: "04 / 05" },
  28: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 5", flag: "🇷🇴", count: "05 / 05" },
  32: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "ŠPANĚLSKO", flag: "🇪🇸", count: "01 / 05" },
  33: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "LOTYŠSKO", flag: "🇱🇻", count: "02 / 05" },
  34: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "KANADA", flag: "🇨🇦", count: "03 / 05" },
  35: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "THAJSKO", flag: "🇹🇭", count: "04 / 05" },
  36: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "VIETNAM", flag: "🇻🇳", count: "05 / 05" },
  40: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 01", count: "01 / 05" },
  41: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 02", count: "02 / 05" },
  42: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 03", count: "03 / 05" },
  43: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 04", count: "04 / 05" },
  44: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 05", count: "05 / 05" },
  48: { heading: "UHÁDNI 5 TICKERŮ", subject: "WMT", symbol: "WMT", count: "01 / 05" },
  49: { heading: "UHÁDNI 5 TICKERŮ", subject: "JPY / TRY", symbol: "JPY / TRY", count: "02 / 05" },
  50: { heading: "UHÁDNI 5 TICKERŮ", subject: "ZW", symbol: "ZW", count: "03 / 05" },
  51: { heading: "UHÁDNI 5 TICKERŮ", subject: "MDLZ", symbol: "MDLZ", count: "04 / 05" },
  52: { heading: "UHÁDNI 5 TICKERŮ", subject: "PRASÁTKO", symbol: "PRASÁTKO", count: "05 / 05" },
  62: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 01", flag: "🇮🇪", count: "01 / 05" },
  63: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 02", flag: "🇺🇾", count: "02 / 05" },
  64: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 03", flag: "🇲🇳", count: "03 / 05" },
  65: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 04", flag: "🇨🇿", count: "04 / 05" },
  66: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 05", flag: "🇵🇹", count: "05 / 05" },
  70: { heading: "UHÁDNI 5 TICKERŮ", subject: "KO", symbol: "KO", count: "01 / 05" },
  71: { heading: "UHÁDNI 5 TICKERŮ", subject: "AXP", symbol: "AXP", count: "02 / 05" },
  72: { heading: "UHÁDNI 5 TICKERŮ", subject: "DIS", symbol: "DIS", count: "03 / 05" },
  73: { heading: "UHÁDNI 5 TICKERŮ", subject: "NKE", symbol: "NKE", count: "04 / 05" },
  74: { heading: "UHÁDNI 5 TICKERŮ", subject: "PEP", symbol: "PEP", count: "05 / 05" },
  78: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "FINSKO", flag: "🇫🇮", count: "01 / 05" },
  79: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "SLOVINSKO", flag: "🇸🇮", count: "02 / 05" },
  80: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "KAZACHSTÁN", flag: "🇰🇿", count: "03 / 05" },
  81: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "JIŽNÍ KOREA", flag: "🇰🇷", count: "04 / 05" },
  82: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "NĚMECKO", flag: "🇩🇪", count: "05 / 05" },
};

const cityRecap = [
  ["🇪🇸", "ŠPANĚLSKO", "MADRID"],
  ["🇱🇻", "LOTYŠSKO", "RIGA"],
  ["🇨🇦", "KANADA", "OTTAWA"],
  ["🇹🇭", "THAJSKO", "BANGKOK"],
  ["🇻🇳", "VIETNAM", "HANOJ"],
];
const outlineRecap = [
  ["NORSKO", "ŠVÉDSKO · FINSKO · RUSKO"],
  ["KYPR", "TURECKO · SÝRIE · LIBANON · IZRAEL · ŘECKO"],
  ["MAĎARSKO", "RAKOUSKO · SLOVENSKO · UKRAJINA · RUMUNSKO · SRBSKO · CHORVATSKO · SLOVINSKO"],
  ["FRANCIE", "BELGIE · LUCEMBURSKO · NĚMECKO · ŠVÝCARSKO · ITÁLIE · MONAKO · ANDORRA · ŠPANĚLSKO"],
  ["ARGENTINA", "CHILE · BOLÍVIE · PARAGUAY · BRAZÍLIE · URUGUAY"],
];
const tickerRecap54 = [
  ["WMT", "Walmart Inc.", "Americký maloobchodní řetězec"],
  ["JPY / TRY", "Japonský jen / Turecká lira", "MĚNOVÝ PÁR · nejde o firmu"],
  ["ZW", "Chicago SRW pšenice", "FUTURES NA PŠENICI · CBOT"],
  ["MDLZ", "Mezinárodní letiště Mondelēz", "Potravinářská společnost"],
  ["PRASÁTKO", "Harley-Davidson, Inc.", "Výrobce motocyklů"],
];
const tickerRecap76 = [
  ["KO", "The Coca-Cola Company", "Nápoje a nealkoholické nápoje"],
  ["AXP", "American Express Company", "Platební a finanční služby"],
  ["DIS", "The Walt Disney Company", "Zábava, film a média"],
  ["NKE", "NIKE, Inc.", "Sportovní obuv a oblečení"],
  ["PEP", "PepsiCo, Inc.", "Nápoje a potraviny"],
];
const cityRecap84 = [
  ["🇫🇮", "FINSKO", "HELSINKY"],
  ["🇸🇮", "SLOVINSKO", "LUBLAŇ"],
  ["🇰🇿", "KAZACHSTÁN", "ASTANA"],
  ["🇰🇷", "JIŽNÍ KOREA", "SOUL"],
  ["🇩🇪", "NĚMECKO", "BERLÍN"],
];
const countryGrid89 = [
  ["KANADA", 0], ["V. BRITÁNIE", 1], ["LIBANON", 2], ["ANGOLA", 3],
  ["MONGOLSKO", 4], ["IZRAEL", 5], ["KAMERUN", 6], ["SÚDÁN", 7],
  ["KOSTARIKA", 8], ["JIŽNÍ KOREA", 9], ["PORTUGALSKO", 10], ["VIETNAM", 11],
  ["VATIKÁN", 12], ["SAN MARINO", 13], ["URUGUAY", 14], ["ČESKO", 15],
];

function Crop({ slide, rect, className = "" }: { slide: Slide; rect: Rect; className?: string }) {
  const style: CSSProperties = {
    left: (rect.x / 1600 * 100) + "%",
    top: (rect.y / 1200 * 100) + "%",
    width: (rect.w / 1600 * 100) + "%",
    height: (rect.h / 1200 * 100) + "%",
    backgroundImage: "url(" + slide.image + ")",
    backgroundSize: (1600 / rect.w * 100) + "% " + (1200 / rect.h * 100) + "%",
    backgroundPosition: (rect.x / (1600 - rect.w) * 100) + "% " + (rect.y / (1200 - rect.h) * 100) + "%",
  };
  return <div className={"native-slide-crop " + className} style={style} aria-hidden="true" />;
}

function NavChip({ label, target, onNavigate }: { label: string; target: number; onNavigate?: (slideId: number) => void }) {
  return <button type="button" className="native-nav-chip" onClick={event => { event.stopPropagation(); onNavigate?.(target); }}>{label}</button>;
}

function ActionButton({ slide, onNavigate, label }: { slide: Slide; onNavigate?: (slideId: number) => void; label?: string }) {
  const link = slide.links.find(item => /SPUSTIT|ZAČÍT|POKRAČOVAT|REKAP|ZPĚT|KONEC|POKRAČOVAT/i.test(item.label));
  if (!link) return null;
  return <button type="button" className="native-action-button" onClick={event => { event.stopPropagation(); onNavigate?.(link.slide); }}>
    {label ?? link.label.replace(/→/g, "").trim()} <span aria-hidden="true">↗</span>
  </button>;
}

function Header({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return <header className="native-slide-header">
    <span className="native-eyebrow">{eyebrow}</span>
    <h1>{title}</h1>
    {subtitle && <p>{subtitle}</p>}
  </header>;
}

function AudioTiles({ slide, onAudioPlay, startIndex = 0 }: { slide: Slide; onAudioPlay?: (track: number) => void; startIndex?: number }) {
  const rects = cropMap[slide.id] ?? [];
  return <div className={"native-audio-tiles count-" + slide.audio.length}>
    {slide.audio.map((clip, index) => (
      <button key={clip.file} type="button" className="native-audio-tile" onClick={event => { event.stopPropagation(); onAudioPlay?.(startIndex + index); }}>
        {rects[index] ? <Crop slide={slide} rect={rects[index]} /> : <span className="native-audio-icon">▶</span>}
        <span className="native-audio-label">{clip.label || "UKÁZKA " + (index + 1)}</span>
      </button>
    ))}
  </div>;
}

export function NativeSlideArtwork({ slide, onNavigate, onAudioPlay }: NativeSlideArtworkProps) {
  const id = slide.id;
  const navTo = (pattern: RegExp) => slide.links.find(link => pattern.test(link.label))?.slide;
  const ftd = navTo(/FTD/i);
  const endRound = navTo(/UKONČIT 2\. KOLO/i);
  const nav = (ftd || endRound) ? <div className="native-top-nav">
    {ftd && <NavChip label="FTD $" target={ftd} onNavigate={onNavigate} />}
    {endRound && <NavChip label="UKONČIT 2. KOLO" target={endRound} onNavigate={onNavigate} />}
  </div> : null;

  if (id === 1) {
    return <div className="native-slide native-cover native-sponsors">
      <div className="native-cover-glow" />
      <span className="native-eyebrow">DĚKUJEME NAŠIM PARTNERŮM</span>
      <h1>PROJEKT PODPOŘILI</h1>
      <div className="native-sponsor-row">{(cropMap[1] ?? []).map((rect, i) => <Crop key={i} slide={slide} rect={rect} className="native-sponsor-logo" />)}</div>
    </div>;
  }

  if ([2, 3, 20, 87, 92].includes(id)) {
    const title = id === 2 ? "Zábavný kvíz znalostí" : id === 92 ? "DĚKUJEME ZA POZORNOST" : id === 87 ? "ZAČÍNÁME HRÁT TŘETÍ KOLO" : id === 20 ? "ZAČÍNÁME HRÁT DRUHÉ KOLO" : "ZAČÍNÁME HRÁT PRVNÍ KOLO";
    const subtitle = id === 92 ? "PŘEJEME VÁM HEZKÝ VEČER" : id === 2 ? "VÍM · KVÍZOVÝ VEČER" : "PŘIPRAVTE SE NA DALŠÍ KOLO";
    return <div className={"native-slide native-cover " + (id === 92 ? "native-closing" : "")}>
      <div className="native-cover-glow" />
      <div className="native-brand-mark">VÍM</div>
      <span className="native-eyebrow">{id === 92 ? "DĚKUJEME, ŽE JSTE HRÁLI" : "VÍM · VĚDOMOSTNÍ KVÍZ"}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {id !== 92 && <ActionButton slide={slide} onNavigate={onNavigate} label={id === 2 ? "VSTOUPIT DO KVÍZU" : "POKRAČOVAT"} />}
      {id === 92 && <small>NIKOLAS KADLUBJAK · RENKEI · BRANDLIFT · SIRIS BROKER</small>}
    </div>;
  }

  if (id === 4) return null;

  if (id === 12 || id === 21) {
    return <div className="native-slide native-category-picker">
      <Header eyebrow={id === 12 ? "PRVNÍ KOLO" : "DRUHÉ KOLO"} title={id === 12 ? "Vyberte téma" : "Vyberte soutěžní disciplínu"} subtitle="Vyberte jednu kategorii a pokračujte do hry." />
      <div className={"native-category-grid " + (id === 21 ? "twelve" : "six")}>
        {slide.links.map((link, index) => <button key={link.slide} type="button" className="native-category-tile" onClick={event => { event.stopPropagation(); onNavigate?.(link.slide); }}>
          <span>{String(index + 1).padStart(2, "0")}</span><strong>{link.label}</strong><i>↗</i>
        </button>)}
      </div>
    </div>;
  }

  if ([5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19].includes(id)) {
    return <div className="native-slide native-question-shell">
      {nav}
      <div className="native-question-kicker"><span>VÍM · KVÍZOVÁ OTÁZKA</span><span>OTÁZKA {id === 5 ? "01" : id === 6 ? "02" : id === 7 ? "03" : id === 8 ? "04" : id === 11 ? "05" : id === 13 ? "06" : String(id - 7).padStart(2, "0")}</span></div>
      <div className="native-question-bottom"><span>VYBERTE SPRÁVNOU ODPOVĚĎ</span><span>A · B · C · D</span></div>
    </div>;
  }

  if (id === 9 || id === 10) {
    return <div className="native-slide native-answer-result">
      <div className="native-result-orbit" />
      {cropMap[id]?.[0] && <Crop slide={slide} rect={cropMap[id][0]} className="native-result-icon" />}
      <span className="native-eyebrow">VYHODNOCENÍ ODPOVĚDI</span>
      <h1>{id === 9 ? "SPRÁVNÁ ODPOVĚĎ" : "TO NEVADÍ"}</h1>
      <p>{id === 9 ? "Výborně! Získáváte bod." : "Zkuste štěstí v další otázce."}</p>
      {nav}
      <ActionButton slide={slide} onNavigate={onNavigate} label="POKRAČOVAT" />
    </div>;
  }

  if (introData[id]) {
    const item = introData[id];
    return <div className="native-slide native-round-intro">
      {nav}
      <div className="native-intro-emblem"><span>{id === 22 || id === 55 || id === 58 ? "♫" : id === 47 || id === 69 ? "↗" : id === 39 ? "◎" : id === 23 || id === 61 ? "⚑" : "⌖"}</span></div>
      <Header eyebrow="VÍM · SOUTĚŽNÍ DISCIPLÍNA" title={item.title} subtitle={item.subtitle} />
      <p className="native-intro-detail">{item.detail}</p>
      {id === 22 && <AudioTiles slide={slide} onAudioPlay={onAudioPlay} />}
      <ActionButton slide={slide} onNavigate={onNavigate} label={item.action} />
    </div>;
  }

  if (countryRounds[id]) {
    const item = countryRounds[id];
    const crop = cropMap[id]?.[0];
    const isOutline = id >= 40 && id <= 44;
    const isTicker = Boolean(item.symbol);
    return <div className="native-slide native-timed-round">
      {nav}
      <div className="native-timed-heading">
        <span className="native-eyebrow">{item.heading}</span>
        <span className="native-round-counter">{item.count}</span>
      </div>
      <div className="native-timed-card">
        <span className="native-timed-label">{isOutline ? "POZNEJ PODLE OBRYSU" : isTicker ? "BURZOVNÍ SYMBOL" : "POZNEJ PODLE VLAJKY"}</span>
        {crop ? <Crop slide={slide} rect={crop} className="native-timed-crop" /> :
          isTicker ? <div className="native-ticker-symbol">{item.symbol}</div> :
          isOutline ? <svg className="native-outline-art" viewBox="0 0 400 300" aria-hidden="true"><path d="M183 25 L229 46 250 78 232 103 263 125 243 154 270 186 235 207 224 246 189 260 160 238 133 246 118 216 87 198 102 168 79 142 106 116 97 82 133 68 146 40Z" /></svg> :
          <div className="native-flag-hero">{item.flag ?? "🏳️"}</div>}
        <div className="native-timed-subject">{item.subject}</div>
      </div>
      <div className="native-timed-footer"><span>POZOR – UKÁZKA SE ZA CHVÍLI VYMĚNÍ</span><span>{id >= 40 && id <= 44 ? "7 SEKUND" : "5 SEKUND"}</span></div>
    </div>;
  }

  if ([29, 37, 45, 53, 67, 75, 83].includes(id)) {
    const title = id === 29 || id === 67 ? "VÝZVA DOKONČENA" : "PĚT UKÁZEK DOKONČENO";
    const subject = id === 29 || id === 67 ? "VLAJKOVÁ VÝZVA" : id === 37 || id === 83 ? "HLAVNÍ MĚSTA" : id === 45 ? "OBRYSY STÁTŮ" : "TICKERY";
    return <div className="native-slide native-round-complete">
      {nav}
      <div className="native-complete-icon">✓</div>
      <span className="native-eyebrow">SKVĚLÁ PRÁCE</span>
      <h1>{title}</h1><p>{subject}</p>
      <p className="native-complete-caption">Chcete zobrazit správné odpovědi?</p>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZOBRAZIT REKAPITULACI" />
    </div>;
  }

  if (id === 30 || id === 68) {
    const answers = id === 30
      ? [["🇪🇪", "Estonsko"], ["🇲🇹", "Malta"], ["🇪🇸", "Španělsko"], ["🇮🇷", "Írán"], ["🇷🇴", "Rumunsko"]]
      : [["🇮🇹", "Itálie"], ["🇱🇮", "Lichtenštejnsko"], ["🇩🇿", "Alžírsko"], ["🇧🇬", "Bulharsko"], ["🇮🇪", "Irsko"]];
    return <div className="native-slide native-recap-list">
      <Header eyebrow="SPRÁVNÉ ODPOVĚDI" title="Rekapitulace" subtitle="Přehled pěti správných odpovědí." />
      <div className="native-answer-list">{answers.map((answer, i) => <div key={answer[1]} className="native-answer-row">
        <span className="native-answer-number">{i + 1}</span><span className="native-answer-flag">{answer[0]}</span><strong>{answer[1]}</strong><span className="native-answer-check">✓</span>
      </div>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 38 || id === 84) {
    const items = id === 38 ? cityRecap : cityRecap84;
    return <div className="native-slide native-recap-cards">
      {nav}
      <Header eyebrow="REKAPITULACE" title="Správná hlavní města" subtitle="Pět států a jejich hlavní města." />
      <div className="native-recap-grid">{items.map((item, i) => <article key={item[1]} className="native-recap-card">
        {id === 38 && i === 0 && cropMap[38]?.[0] ? <Crop slide={slide} rect={cropMap[38][0]} className="native-recap-photo" /> : <span className="native-recap-flag">{item[0]}</span>}
        <strong>{item[1]}</strong><span>{item[2]}</span>
      </article>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 46) {
    return <div className="native-slide native-outline-recap">
      {nav}
      <Header eyebrow="REKAPITULACE · OBRYSY STÁTŮ" title="Státy a jejich sousedé" subtitle="Přehled zemí a okolních států." />
      <div className="native-outline-grid">{outlineRecap.map((item, i) => <article key={item[0]} className="native-outline-card">
        <span className="native-outline-number">0{i + 1}</span><strong>{item[0]}</strong><p>{item[1]}</p>
      </article>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 54 || id === 76) {
    const items = id === 54 ? tickerRecap54 : tickerRecap76;
    return <div className="native-slide native-ticker-recap">
      {nav}
      <Header eyebrow="REKAPITULACE" title="Burzovní symboly" subtitle="Co jednotlivé značky představují." />
      <div className="native-ticker-grid">{items.map((item, i) => <article key={item[0]} className="native-ticker-card">
        {cropMap[id]?.[i] && <Crop slide={slide} rect={cropMap[id][i]} className="native-ticker-logo" />}
        <b>{item[0]}</b><strong>{item[1]}</strong><span>{item[2]}</span>
      </article>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 56 || id === 57 || id === 59) {
    const title = id === 56 ? "Uhádni interpreta a písničku" : id === 57 ? "Originální verze" : "Filmové hlášky";
    return <div className="native-slide native-audio-round">
      {nav}
      <Header eyebrow="POSLECHOVÁ SOUTĚŽ" title={title} subtitle={id === 56 ? "Dohromady 6 bodů · tři hudební ukázky" : id === 57 ? "Originální nahrávky" : "Pět filmových ukázek"} />
      <AudioTiles slide={slide} onAudioPlay={onAudioPlay} />
      <ActionButton slide={slide} onNavigate={onNavigate} label={id === 59 ? "REKAPITULACE FILMOVÝCH HLÁŠEK" : "POKRAČOVAT"} />
    </div>;
  }

  if (id === 60) {
    return <div className="native-slide native-film-recap">
      {nav}
      <Header eyebrow="REKAPITULACE" title="Filmové hlášky" subtitle="Přehled pěti ukázek." />
      <div className="native-film-list">{[1, 2, 3, 4, 5].map(n => <div key={n}><span>{String(n).padStart(2, "0")}</span><strong>HLÁŠKA {n}</strong><small>NÁZEV FILMU DOPLNIT</small></div>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 88) {
    return <div className="native-slide native-surprise-menu">
      <Header eyebrow="TŘETÍ KOLO" title="Vyberte překvapení" subtitle="Čekají na vás dvě speciální výzvy." />
      <div className="native-surprise-grid">{slide.links.map((link, i) => <button key={link.slide} type="button" className="native-surprise-card" onClick={event => { event.stopPropagation(); onNavigate?.(link.slide); }}>
        <span>0{i + 1}</span><strong>{link.label}</strong><i>↗</i>
      </button>)}</div>
    </div>;
  }

  if (id === 89) {
    return <div className="native-slide native-country-grid-slide">
      <Header eyebrow="TŘETÍ KOLO · POZNEJ VLAJKU" title="Poznej stát podle vlajky" subtitle="Přiřaďte správný název ke každé vlajce." />
      <div className="native-country-grid">{countryGrid89.map(([name, cropIndex]) => {
        const rect = cropMap[89]?.[Number(cropIndex)];
        return <article key={name} className="native-country-card">
          {rect && <Crop slide={slide} rect={rect} className="native-country-flag-crop" />}
          <strong>{name}</strong>
        </article>;
      })}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA PŘEKVAPENÍ" />
    </div>;
  }

  if (id === 90) {
    return <div className="native-slide native-soundtrack">
      <div className="native-soundtrack-disc">♫</div>
      <Header eyebrow="TŘETÍ KOLO · HUDEBNÍ VÝZVA" title="Soundtrack" subtitle="Poznejte film nebo seriál podle hudby." />
      <div className="native-soundtrack-actions">{slide.links.map(link => <NavChip key={link.slide} label={link.label.replace(/→/g, "").trim()} target={link.slide} onNavigate={onNavigate} />)}</div>
    </div>;
  }

  if (id === 91) {
    return <div className="native-slide native-word-timer">
      <Header eyebrow="TŘETÍ KOLO · SLOVNÍ VÝZVA" title="Slovo" subtitle="Vyberte časový limit a začněte." />
      <div className="native-word-instructions">60 s <span>30 s</span><span>15 s</span><span>5 s</span><span>3 s</span><span>2 s</span><span>1 s</span></div>
      <div className="native-word-center">SLOVO</div>
    </div>;
  }

  if (id === 85 || id === 86) {
    return <div className={"native-slide native-score-event " + (id === 85 ? "jackpot" : "penalty")}>
      {nav}
      <div className="native-score-icon">{id === 85 ? "✦" : "−"}</div>
      <span className="native-eyebrow">{id === 85 ? "MIMOŘÁDNÁ ODMĚNA" : "ZTRÁTA BODŮ"}</span>
      <h1>{id === 85 ? "JACKPOT!" : "MÍNUS 5 BODŮ"}</h1>
      <p>{id === 85 ? "ZLATÁ CIHLA · +5 BODŮ" : "Pokračujte ve hře."}</p>
      <ActionButton slide={slide} onNavigate={onNavigate} label="POKRAČOVAT" />
    </div>;
  }

  return <div className="native-slide native-fallback">
    {nav}
    <Header eyebrow="VÍM · KVÍZOVÝ VEČER" title={slide.title || "Pokračujeme ve hře"} subtitle="Připravte se na další část soutěže." />
    <ActionButton slide={slide} onNavigate={onNavigate} />
  </div>;
}
