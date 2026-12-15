import { useEffect, useRef, useState } from "react";
import type { Slide } from "@/data/deck";
import { CountryOutline, FlagArtwork, type OutlineCountryCode } from "@/components/FlagArtwork";
import { getRemainingCountdownSeconds, WHEEL_SPIN_DURATION_MS } from "@/lib/presentation";

type NativeSlideArtworkProps = {
  slide: Slide;
  step?: number | undefined;
  hiddenCategorySlideIds?: number[] | undefined;
  onNavigate?: ((slideId: number) => void) | undefined;
  onResetCategories?: (() => void) | undefined;
  onAudioPlay?: ((track: number) => void) | undefined;
  wheelRotation?: number | undefined;
  wheelFromRotation?: number | undefined;
  wheelResult?: number | undefined;
  wheelSpinStartedAt?: number | undefined;
  onWheelSpin?: (() => void) | undefined;
  countdownStartedAt?: number | undefined;
  introElapsedMs?: number | undefined;
  onCountdownStart?: (() => void) | undefined;
  onCountdownReturn?: (() => void) | undefined;
};

const BACKGROUND = "/animations/christmas-background.webp";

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

const INTRO_PARTNERS = [
  { id: "renkei", name: "RENKEI", src: "/sponsors/renkei.webp" },
  { id: "brandlift", name: "BRANDLIFT", src: "/sponsors/brandlift.webp" },
  { id: "siris", name: "SIRIS", src: "/sponsors/siris.webp" },
  { id: "vintas", name: "VINTAS", src: "/sponsors/vintas.webp" },
] as const;
const INTRO_PARTNER_REVEALS_MS = [4450, 7150, 11190, 16630] as const;
const INTRO_FINALE_START_MS = 20250;

const WHEEL_SEGMENTS = [10, 15, 20, 10, 15, 20] as const;
const WHEEL_SEGMENT_CENTERS = [-60, 0, 60, 120, 180, 240] as const;
function CountdownChallenge({
  duration,
  startedAt,
  onStart,
  onReturn,
}: {
  duration: number;
  startedAt: number;
  onStart?: (() => void) | undefined;
  onReturn?: (() => void) | undefined;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!startedAt) return;
    const interval = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= startedAt + duration * 1000) window.clearInterval(interval);
    }, 50);
    return () => window.clearInterval(interval);
  }, [startedAt, duration]);

  const remaining = getRemainingCountdownSeconds(duration, startedAt, now);
  const expired = startedAt > 0 && remaining === 0;
  const active = startedAt > 0 && !expired;
  const shownSeconds = startedAt > 0 ? remaining : duration;

  return <div className={`native-countdown-panel ${expired ? "is-expired" : active ? "is-running" : "is-ready"}`}>
    <span className="native-eyebrow">VYLOSOVANÝ ČAS</span>
    <div className="native-countdown-display" aria-live="assertive">
      {expired ? <strong className="native-countdown-expired">ČAS VYPRŠEL</strong> : <><strong>{String(shownSeconds).padStart(2,"0")}</strong><span>SEKUND</span></>}
    </div>
    <p className="native-countdown-copy">
      {expired ? "Čas na odpověď právě vypršel." : active ? "Rozhodněte se rychle. Čas běží!" : "Všichni připraveni? Moderátor spustí odpočet."}
    </p>
    {!startedAt && onStart && <button type="button" className="native-action-button native-countdown-start" disabled={duration <= 0} onClick={event => { event.stopPropagation(); onStart(); }}>SPUSTIT ODPOČET <span aria-hidden="true">▶</span></button>}
    {expired && onReturn && <button type="button" className="native-action-button native-countdown-return" onClick={event => { event.stopPropagation(); onReturn(); }}>ZPĚT NA VÝBĚR TÉMAT <span aria-hidden="true">↶</span></button>}
  </div>;
}

function WheelOfFortune({
  rotation,
  fromRotation,
  result,
  spinStartedAt,
  onSpin,
  onBack,
}: {
  rotation: number;
  fromRotation: number;
  result: number;
  spinStartedAt: number;
  onSpin?: (() => void) | undefined;
  onBack?: (() => void) | undefined;
}) {
  const rotorRef = useRef<HTMLDivElement>(null);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    const rotor = rotorRef.current;
    if (!spinStartedAt || !rotor) {
      setSpinning(false);
      if (rotor) rotor.style.transform = `rotate(${rotation}deg)`;
      return;
    }

    if (Date.now() - spinStartedAt >= WHEEL_SPIN_DURATION_MS) {
      setSpinning(false);
      rotor.style.transform = `rotate(${rotation}deg)`;
      return;
    }

    setSpinning(true);
    let frame = 0;
    const animate = () => {
      const progress = Math.min(1, Math.max(0, (Date.now() - spinStartedAt) / WHEEL_SPIN_DURATION_MS));
      const eased = 1 - Math.pow(1 - progress, 4);
      const currentRotation = fromRotation + (rotation - fromRotation) * eased;
      if (rotorRef.current) rotorRef.current.style.transform = `rotate(${currentRotation}deg)`;

      if (progress < 1) {
        frame = window.requestAnimationFrame(animate);
      } else {
        if (rotorRef.current) rotorRef.current.style.transform = `rotate(${rotation}deg)`;
        setSpinning(false);
      }
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [fromRotation, rotation, spinStartedAt]);
  const point = (angle: number, radius: number) => {
    const radians = (angle * Math.PI) / 180;
    return { x: 300 + Math.cos(radians) * radius, y: 300 + Math.sin(radians) * radius };
  };

  return <div className="native-wheel-layout">
    <div className="native-wheel-stage">
      <div className="native-wheel-pointer" aria-hidden="true" />
      <div ref={rotorRef} className={`native-wheel-rotor ${spinning ? "is-spinning" : ""}`} style={{ transform: `rotate(${fromRotation}deg)` }}>
        <svg className="native-wheel-svg" viewBox="0 0 600 600" role="img" aria-label="Kolo štěstí se šesti výsečemi: 10, 15 a 20 sekund, každá hodnota dvakrát.">
          {WHEEL_SEGMENTS.map((seconds, index) => {
            const start = -90 + index * 60;
            const end = start + 60;
            const startPoint = point(start, 278);
            const endPoint = point(end, 278);
            const center = WHEEL_SEGMENT_CENTERS[index];
            if (center === undefined) return null;
            const labelPoint = point(center, 184);
            let labelRotation = center + 90;
            if (labelRotation > 90 && labelRotation < 270) labelRotation -= 180;
            return <g key={index}>
              <path d={`M 300 300 L ${startPoint.x} ${startPoint.y} A 278 278 0 0 1 ${endPoint.x} ${endPoint.y} Z`} fill={index % 2 === 0 ? "#f5b915" : "#fff0b0"} stroke="#f6c844" strokeWidth="3" />
              <g transform={`translate(${labelPoint.x} ${labelPoint.y}) rotate(${labelRotation})`}>
                <rect x="-65" y="-35" width="130" height="70" rx="15" fill="#071b33" stroke={index % 2 === 0 ? "#f9cf57" : "#f9e9ad"} strokeWidth="3.5" />
                <text x="0" y="2" textAnchor="middle" dominantBaseline="middle" fill="#fffdf5" fontSize="48" fontWeight="800" letterSpacing="1">{seconds} s</text>
              </g>
            </g>;
          })}
          <circle cx="300" cy="300" r="278" fill="none" stroke="#f6bd27" strokeWidth="10" />
          <circle cx="300" cy="300" r="43" fill="#071b33" stroke="#f6bd27" strokeWidth="9" />
          <circle cx="300" cy="300" r="9" fill="#f6bd27" opacity=".8" />
        </svg>
      </div>
    </div>
    <div className="native-wheel-panel">
      <span className="native-eyebrow">VYLOSOVANÝ ČAS</span>
      <div className={`native-wheel-result ${spinning ? "is-spinning" : ""}`} aria-live="polite">
        {spinning ? <span>TOČÍ SE…</span> : result > 0 ? <><strong>{result}</strong><span>SEKUND</span></> : <strong>?</strong>}
      </div>
      <p className="native-wheel-copy">
        {spinning ? "Kolo právě rozhoduje o vašem čase." : result > 0 ? `Máte ${result} sekund na svoji výzvu.` : "Zatočte kolem a zjistěte, kolik času získáte."}
      </p>
      <div className="native-wheel-range">10 · 15 · 20 SEKUND</div>
      <button type="button" className="native-action-button native-wheel-spin" disabled={spinning} onClick={event => { event.stopPropagation(); onSpin?.(); }}>
        {spinning ? "KOLO SE TOČÍ" : result > 0 ? "ZATOČIT ZNOVU" : "ZATOČIT KOLEM"} <span aria-hidden="true">↻</span>
      </button>
      {onBack && <button type="button" className="native-wheel-back" onClick={event => { event.stopPropagation(); onBack(); }}>← ZPĚT NA VÝBĚR</button>}
    </div>
  </div>;
}

const countryRounds: Record<number, { heading: string; subject: string; flagCode?: string; flagSrc?: string; outlineSrc?: string; symbol?: string; count: string }> = {
  24: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 1", flagSrc: "/vlajka estonska.webp", count: "01 / 05" },
  25: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 2", flagSrc: "/vlajka malty.webp", count: "02 / 05" },
  26: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 3", flagSrc: "/vlajka španělska.webp", count: "03 / 05" },
  27: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 4", flagSrc: "/vlajka iránu.webp", count: "04 / 05" },
  28: { heading: "HÁDEJ VLAJKU", subject: "UKÁZKA 5", flagSrc: "/vlajka rumunska.png", count: "05 / 05" },
  32: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "ŠPANĚLSKO", flagSrc: "/vlajka španělska.webp", count: "01 / 05" },
  33: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "LOTYŠSKO", flagSrc: "/vlajka lotyšska.webp", count: "02 / 05" },
  34: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "KANADA", flagSrc: "/vlajka kanady.webp", count: "03 / 05" },
  35: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "THAJSKO", flagSrc: "/vlajka thajska.webp", count: "04 / 05" },
  36: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "VIETNAM", flagSrc: "/vlajka vietnamu.webp", count: "05 / 05" },
  40: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 01", outlineSrc: "/obrys_norsko.png", count: "01 / 05" },
  41: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 02", outlineSrc: "/obrys_kypr.png", count: "02 / 05" },
  42: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 03", outlineSrc: "/obrys_madarsko.png", count: "03 / 05" },
  43: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 04", outlineSrc: "/obrys_francie.png", count: "04 / 05" },
  44: { heading: "UHÁDNI 5 OBRYSŮ STÁTŮ", subject: "OBRYS 05", outlineSrc: "/obrys_argentina.png", count: "05 / 05" },
  48: { heading: "UHÁDNI 5 TICKERŮ", subject: "WMT", symbol: "WMT", count: "01 / 05" },
  49: { heading: "UHÁDNI 5 TICKERŮ", subject: "JPY / TRY", symbol: "JPY / TRY", count: "02 / 05" },
  50: { heading: "UHÁDNI 5 TICKERŮ", subject: "ZW", symbol: "ZW", count: "03 / 05" },
  51: { heading: "UHÁDNI 5 TICKERŮ", subject: "MDLZ", symbol: "MDLZ", count: "04 / 05" },
  52: { heading: "UHÁDNI 5 TICKERŮ", subject: "HOG", symbol: "HOG", count: "05 / 05" },
  62: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 01", flagSrc: "/vlajka italie.webp", count: "01 / 05" },
  63: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 02", flagSrc: "/vlajka lichtenštejnska.webp", count: "02 / 05" },
  64: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 03", flagSrc: "/vlajka alžírska.svg", count: "03 / 05" },
  65: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 04", flagSrc: "/vlajka bulharska.webp", count: "04 / 05" },
  66: { heading: "HÁDEJ VLAJKU", subject: "VLAJKA 05", flagSrc: "/vlajka irska.svg", count: "05 / 05" },
  70: { heading: "UHÁDNI 5 TICKERŮ", subject: "KO", symbol: "KO", count: "01 / 05" },
  71: { heading: "UHÁDNI 5 TICKERŮ", subject: "AXP", symbol: "AXP", count: "02 / 05" },
  72: { heading: "UHÁDNI 5 TICKERŮ", subject: "DIS", symbol: "DIS", count: "03 / 05" },
  73: { heading: "UHÁDNI 5 TICKERŮ", subject: "NKE", symbol: "NKE", count: "04 / 05" },
  74: { heading: "UHÁDNI 5 TICKERŮ", subject: "PEP", symbol: "PEP", count: "05 / 05" },
  78: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "FINSKO", flagSrc: "/vlajka finska.webp", count: "01 / 05" },
  79: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "SLOVINSKO", flagSrc: "/vlajka slovinska.webp", count: "02 / 05" },
  80: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "KAZACHSTÁN", flagSrc: "/vlajka kazachstán.png", count: "03 / 05" },
  81: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "JIŽNÍ KOREA", flagSrc: "/vlajka jižní korea.webp", count: "04 / 05" },
  82: { heading: "UHÁDNI 5 HLAVNÍCH MĚST", subject: "NĚMECKO", flagSrc: "/vlajka německa.png", count: "05 / 05" },
};

const cityRecap = [
  ["/madrid.jpg", "ŠPANĚLSKO", "MADRID"],
  ["/riga.jpg", "LOTYŠSKO", "RIGA"],
  ["/ottawa.jpg", "KANADA", "OTTAWA"],
  ["/bangkok.jpg", "THAJSKO", "BANGKOK"],
  ["/hanoj-hlavni-mesto-vietnamu-00.jpg", "VIETNAM", "HANOJ"],
];
const outlineRecap = [
  ["NORSKO", "ŠVÉDSKO · FINSKO · RUSKO", "/obrys norsko barevný.jpg"],
  ["KYPR", "TURECKO · SÝRIE · LIBANON · IZRAEL · ŘECKO", "/obrys kypr barevný.jpg"],
  ["MAĎARSKO", "RAKOUSKO · SLOVENSKO · UKRAJINA · RUMUNSKO · SRBSKO · CHORVATSKO · SLOVINSKO", "/obrys madarsko barevný.jpg"],
  ["FRANCIE", "BELGIE · LUCEMBURSKO · NĚMECKO · ŠVÝCARSKO · ITÁLIE · MONAKO · ANDORRA · ŠPANĚLSKO", "/obrys francie barevný.jpg"],
  ["ARGENTINA", "CHILE · BOLÍVIE · PARAGUAY · BRAZÍLIE · URUGUAY", "/obrys argentina barevný.jpg"],
];
const tickerRecap54 = [
  ["WMT", "Walmart Inc.", "Americký maloobchodní řetězec"],
  ["JPY / TRY", "Japonský jen / Turecká lira", "MĚNOVÝ PÁR · nejde o firmu"],
  ["ZW", "Chicago SRW pšenice", "FUTURES NA PŠENICI · CBOT"],
  ["MDLZ", "Mezinárodní letiště Mondelēz", "Potravinářská společnost"],
  ["HOG", "Harley-Davidson, Inc.", "Výrobce motocyklů"],
];
const tickerLogos54 = [
  "/ticker-logos/walmart.svg",
  "/ticker-logos/jpy-try-coin.jpg",
  "/ticker-logos/wheat.jpg",
  "/ticker-logos/mondelez.webp",
  "/ticker-logos/harley-davidson.png",
];
const tickerRecap76 = [
  ["KO", "The Coca-Cola Company", "Nápoje a nealkoholické nápoje"],
  ["AXP", "American Express Company", "Platební a finanční služby"],
  ["DIS", "The Walt Disney Company", "Zábava, film a média"],
  ["NKE", "NIKE, Inc.", "Sportovní obuv a oblečení"],
  ["PEP", "PepsiCo, Inc.", "Nápoje a potraviny"],
];
const tickerLogos76 = [
  "/ticker-logos/coca-cola.png",
  "/ticker-logos/american-express.png",
  "/ticker-logos/walt-disney.jpg",
  "/ticker-logos/nike.svg",
  "/ticker-logos/pepsi.webp",
];
const cityRecap84 = [
  ["/helsinky.jpeg", "FINSKO", "HELSINKY"],
  ["/lublaň.jpg", "SLOVINSKO", "LUBLAŇ"],
  ["/astana.jpg", "KAZACHSTÁN", "ASTANA"],
  ["/soul.jpg", "JIŽNÍ KOREA", "SOUL"],
  ["/berlín.jpg", "NĚMECKO", "BERLÍN"],
];


function NavChip({ label, target, onNavigate }: { label: string; target: number; onNavigate?: ((slideId: number) => void) | undefined }) {
  return <button type="button" className="native-nav-chip" onClick={event => { event.stopPropagation(); onNavigate?.(target); }}>{label}</button>;
}

function ActionButton({ slide, onNavigate, label }: { slide: Slide; onNavigate?: ((slideId: number) => void) | undefined; label?: string }) {
  const link = (slide.id === 85 || slide.id === 86)
    ? slide.links.find(item => /UKONČIT 2\. KOLO/i.test(item.label))
    : slide.links.find(item => /SPUSTIT|ZAČÍT|POKRAČOVAT|REKAP|ZPĚT|KONEC/i.test(item.label)) ?? slide.links[0];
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

function AudioTiles({ slide, onAudioPlay, startIndex = 0 }: { slide: Slide; onAudioPlay?: ((track: number) => void) | undefined; startIndex?: number }) {
  return <div className={"native-audio-tiles count-" + slide.audio.length}>
    {slide.audio.map((clip, index) => (
      <button key={clip.file} type="button" className="native-audio-tile" onClick={event => { event.stopPropagation(); onAudioPlay?.(startIndex + index); }}>
        <span className="native-audio-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /></span>
        <span className="native-audio-icon">▶</span>
        <span className="native-audio-label">{clip.label || "UKÁZKA " + (index + 1)}</span>
      </button>
    ))}
  </div>;
}

export function NativeSlideArtwork({ slide, step = 0, hiddenCategorySlideIds = [], onNavigate, onResetCategories, onAudioPlay, wheelRotation = 0, wheelFromRotation = 0, wheelResult = 0, wheelSpinStartedAt = 0, onWheelSpin, countdownStartedAt = 0, introElapsedMs = 0, onCountdownStart, onCountdownReturn }: NativeSlideArtworkProps) {
  const id = slide.id;
  const navTo = (pattern: RegExp) => slide.links.find(link => pattern.test(link.label))?.slide;
  const ftd = navTo(/FTD/i);
  const endRound = navTo(/UKONČIT 2\. KOLO/i);
  const nav = (ftd || endRound) ? <div className="native-top-nav">
    {ftd && <NavChip label="FTD $" target={ftd} onNavigate={onNavigate} />}
    {endRound && <NavChip label="UKONČIT 2. KOLO" target={endRound} onNavigate={onNavigate} />}
  </div> : null;

  if (id === 1) {
    const elapsed = Math.max(0, introElapsedMs);
    const visibleCount = INTRO_PARTNER_REVEALS_MS.filter(time => elapsed >= time).length;
    const finale = elapsed >= INTRO_FINALE_START_MS;
    const layout = finale ? "is-finale" : `count-${visibleCount}`;

    return <div
      className={`native-slide native-sponsor-intro ${finale ? "is-finale" : ""}`}
      data-intro-elapsed-ms={Math.floor(elapsed)}
      data-intro-phase={finale ? "finale" : `partners-${visibleCount}`}
    >
      <div className="native-intro-glow native-intro-glow--left" aria-hidden="true" />
      <div className="native-intro-glow native-intro-glow--right" aria-hidden="true" />
      <div className={`native-intro-heading ${finale ? "is-finale" : ""}`}>
        <div className="native-intro-heading-group native-intro-heading-group--partners">
          <span className="native-eyebrow">DĚKUJEME NAŠIM PARTNERŮM</span>
          <h1>PROJEKT PODPOŘILI</h1>
          <p>RENKEI · BRANDLIFT · SIRIS · VINTAS</p>
        </div>
        <div className="native-intro-heading-group native-intro-heading-group--finale">
          <div className="native-intro-brand-mark">VÍM</div>
          <span className="native-eyebrow">VÍM · VĚDOMOSTNÍ KVÍZ</span>
          <p>ZÁBAVNÝ KVÍZ ZNALOSTÍ</p>
        </div>
      </div>

      {visibleCount > 0 && <div className={`native-intro-partner-grid ${layout}`}>
        {INTRO_PARTNERS.slice(0, visibleCount).map((partner, index) => (
          <div key={partner.id} className={`native-intro-partner native-intro-partner--${partner.id}`} style={{ animationDelay: `${index * 45}ms` }}>
            <span className="native-intro-partner-glint" aria-hidden="true" />
            <img src={partner.src} alt={partner.name} />
          </div>
        ))}
      </div>}

      <div className={`native-intro-bottomline ${finale ? "is-visible" : ""}`}>
        <span>PROJEKT PODPOŘILI</span><i /><span>VÍM</span>
      </div>
      <div className="native-intro-audio-progress" style={{ width: `${Math.min(100, elapsed / 28534 * 100)}%` }} aria-hidden="true" />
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
    const availableCategories = slide.links
      .map((link, index) => ({ link, index }))
      .filter(({ link }) => !hiddenCategorySlideIds.includes(link.slide));
    return <div className="native-slide native-category-picker">
      <Header eyebrow={id === 12 ? "PRVNÍ KOLO" : "DRUHÉ KOLO"} title={id === 12 ? "Vyberte téma" : "Vyberte soutěžní disciplínu"} subtitle="Vyberte jednu kategorii a pokračujte do hry." />
      {id === 21 && hiddenCategorySlideIds.length > 0 && (
        <div className="native-category-menu-meta">
          <span>{availableCategories.length} / {slide.links.length} DISCIPLÍN ZBÝVÁ</span>
          {onResetCategories && <button type="button" onClick={event => { event.stopPropagation(); onResetCategories(); }}>Obnovit všechna</button>}
        </div>
      )}
      {availableCategories.length > 0 ? (
        <div className={"native-category-grid " + (id === 21 ? "twelve" : "six")}>
          {availableCategories.map(({ link, index }) => <button key={link.slide} type="button" className="native-category-tile" onClick={event => { event.stopPropagation(); onNavigate?.(link.slide); }}>
            <span>{String(index + 1).padStart(2, "0")}</span><strong>{link.label}</strong><i>↗</i>
          </button>)}
        </div>
      ) : (
        <div className="native-category-empty">
          <strong>Všechny disciplíny jsou odehrané.</strong>
          {id === 21 && onResetCategories && <button type="button" onClick={event => { event.stopPropagation(); onResetCategories(); }}>Obnovit všechna témata</button>}
        </div>
      )}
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
    const correct = id === 9;
    return <div className={"native-slide native-answer-result " + (correct ? "is-correct" : "is-incorrect")}>
      {nav}
      <div className="native-result-symbol" role="img" aria-label={correct ? "Správná odpověď" : "Špatná odpověď"}>
        {correct ? "✓" : "×"}
      </div>
      <h1>{correct ? "SPRÁVNĚ!!!" : "ŠPATNĚ!!!"}</h1>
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
      {id !== 22 && <ActionButton slide={slide} onNavigate={onNavigate} label={item.action} />}
    </div>;
  }

  if (countryRounds[id]) {
    const item = countryRounds[id];
    const isOutline = id >= 40 && id <= 44;
    const isTicker = Boolean(item.symbol);
    const outlineCode = ({ 40: "NO", 41: "CY", 42: "HU", 43: "FR", 44: "AR" } as Record<number, OutlineCountryCode>)[id];
    return <div className="native-slide native-timed-round">
      {nav}
      <div className="native-timed-heading">
        <span className="native-eyebrow">{item.heading}</span>
        <span className="native-round-counter">{item.count}</span>
      </div>
      <div className="native-timed-card">
        <span className="native-timed-label">{isOutline ? "POZNEJ PODLE OBRYSU" : isTicker ? "BURZOVNÍ SYMBOL" : "POZNEJ PODLE VLAJKY"}</span>
        {isOutline && item.outlineSrc ? <img src={item.outlineSrc} className="native-outline-hero-image" alt={`Obrys státu ${item.subject}`} /> :
          isOutline && outlineCode ? <CountryOutline code={outlineCode} /> :
          isTicker ? <div className="native-ticker-symbol">{item.symbol}</div> :
          item.flagSrc ? <img src={item.flagSrc} className="native-flag-hero native-flag-hero-image" alt={`Vlajka ${item.subject}`} /> :
          item.flagCode ? <FlagArtwork code={item.flagCode} className="native-flag-hero" /> :
          <div className="native-flag-hero" role="img" aria-label="Vlajka není dostupná">?</div>}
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
      ? [
          ["/vlajka estonska.webp", "Estonsko"],
          ["/vlajka malty.webp", "Malta"],
          ["/vlajka španělska.webp", "Španělsko"],
          ["/vlajka iránu.webp", "Írán"],
          ["/vlajka rumunska.png", "Rumunsko"],
        ]
      : [
          ["/vlajka italie.webp", "Itálie"],
          ["/vlajka lichtenštejnska.webp", "Lichtenštejnsko"],
          ["/vlajka alžírska.svg", "Alžírsko"],
          ["/vlajka bulharska.webp", "Bulharsko"],
          ["/vlajka irska.svg", "Irsko"],
        ];
    return <div className="native-slide native-recap-list">
      <Header eyebrow="SPRÁVNÉ ODPOVĚDI" title="Rekapitulace" subtitle="Přehled pěti správných odpovědí." />
      <div className="native-answer-list">{answers.map((answer, i) => <div key={answer[1]} className="native-answer-row">
        <span className="native-answer-number">{i + 1}</span>
        {id === 30 || id === 68
          ? <img className="native-answer-flag-image" src={answer[0]} alt={`Vlajka ${answer[1]}`} />
          : <span className="native-answer-flag">{answer[0]}</span>}
        <strong>{answer[1]}</strong><span className="native-answer-check">✓</span>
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
        {(id === 38 || id === 84)
          ? <img src={item[0]} className="native-recap-photo" alt={item[2]} loading="eager" />
          : <FlagArtwork code={({ "🇫🇮": "FI", "🇸🇮": "SI", "🇰🇿": "KZ", "🇰🇷": "KR", "🇩🇪": "DE" } as Record<string, string>)[item[0] ?? ""] ?? "FI"} className="native-recap-flag" title={item[1]} />}
        <strong>{item[1]}</strong><span>{item[2]}</span>
      </article>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 46) {
    return <div className="native-slide native-outline-recap">
      {nav}
      <Header eyebrow="REKAPITULACE · OBRYSY STÁTŮ" title="Státy a jejich sousedé" subtitle="Přehled zemí a okolních států." />
      <div className="native-outline-grid">{outlineRecap.map((item) => <article key={item[0]} className="native-outline-card">
        <span className="native-outline-card-title">{item[0]}</span>
        <img className="native-outline-recap-image" src={item[2]} alt={`Barevný obrys státu ${item[0]}`} loading="eager" />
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
        <img
          className={`native-ticker-logo-image ${id === 76 && item[0] === "NKE" ? "native-ticker-logo-image--light" : ""}`}
          src={id === 54 ? tickerLogos54[i] : tickerLogos76[i]}
          alt={`Logo / obrázek ${item[0]}`}
          loading="eager"
        />
        <b>{item[0]}</b>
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
      <div className="native-film-list">{[
        "Císařův pekař – Pekařův císař",
        "Forrest Gump",
        "Kurva, hoši, guten tag!",
        "Marečku, podejte mi pero!",
        "Sněženky a machři",
      ].map((film, index) => <div key={film}><span>{String(index + 1).padStart(2, "0")}</span><strong>HLÁŠKA {index + 1}</strong><small>{film}</small></div>)}</div>
      <ActionButton slide={slide} onNavigate={onNavigate} label="ZPĚT NA VÝBĚR" />
    </div>;
  }

  if (id === 88) {
    return <div className="native-slide native-category-picker">
      <Header eyebrow="TŘETÍ KOLO" title="Vyberte soutěžní disciplínu" subtitle="Vyberte jednu kategorii a pokračujte do hry." />
      <div className="native-category-grid four">
        {slide.links.map((link, index) => <button key={link.label} type="button" className="native-category-tile" onClick={event => { event.stopPropagation(); onNavigate?.(link.slide); }}>
          <span>{String(index + 1).padStart(2, "0")}</span><strong>{link.label}</strong><i>↗</i>
        </button>)}
      </div>
    </div>;
  }

  if (id === 89) {
    return <div className="native-slide native-wheel-slide" onClick={event => event.stopPropagation()}>
      <Header eyebrow="TŘETÍ KOLO · NÁHODNÁ VÝZVA" title="KOLO ŠTĚSTÍ" subtitle="Zatočte kolem a nechte si vylosovat čas na odpověď." />
      <WheelOfFortune
        rotation={wheelRotation}
        fromRotation={wheelFromRotation}
        result={wheelResult}
        spinStartedAt={wheelSpinStartedAt}
        onSpin={onWheelSpin}
        onBack={() => onNavigate?.(slide.links.find(link => /ZPĚT/i.test(link.label))?.slide ?? 88)}
      />
    </div>;
  }

  if (id === 90) {
    return <div className="native-slide native-countdown-slide" onClick={event => event.stopPropagation()}>
      <Header eyebrow="TŘETÍ KOLO · ČASOVÁ VÝZVA" title="ODPOČET" subtitle="Čas vám vylosovalo kolo štěstí." />
      <CountdownChallenge
        duration={wheelResult}
        startedAt={countdownStartedAt}
        onStart={onCountdownStart}
        onReturn={onCountdownReturn}
      />
    </div>;
  }

  if (id === 91) {
    return <div className="native-slide native-word-timer">
      <Header eyebrow="TŘETÍ KOLO · SLOVNÍ VÝZVA" title="Připravte se" subtitle="Spusťte odpočet a udržte tempo." />
    </div>;
  }

  if (id === 86) {
    return <div className="native-slide native-score-event penalty native-score-event--gif">
      {nav}
      <img
        className="native-penalty-gif"
        src="/slide-86-laugh.gif"
        alt="Komická animace smíchu a gesta ruky s označením mínus pět bodů"
        loading="eager"
      />
      <ActionButton slide={slide} onNavigate={onNavigate} label="POKRAČOVAT" />
    </div>;
  }

  if (id === 85) {
    return <div className="native-slide native-score-event jackpot">
      {nav}
      <div className="native-score-icon">✦</div>
      <span className="native-eyebrow">MIMOŘÁDNÁ ODMĚNA</span>
      <h1>JACKPOT!</h1>
      <p>ZLATÁ CIHLA · +5 BODŮ</p>
      <ActionButton slide={slide} onNavigate={onNavigate} label="POKRAČOVAT" />
    </div>;
  }

  return <div className="native-slide native-fallback">
    {nav}
    <Header eyebrow="VÍM · KVÍZOVÝ VEČER" title={slide.title || "Pokračujeme ve hře"} subtitle="Připravte se na další část soutěže." />
    <ActionButton slide={slide} onNavigate={onNavigate} />
  </div>;
}
