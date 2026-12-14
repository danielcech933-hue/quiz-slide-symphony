import { useEffect, useMemo, useState } from "react";
import type { MouseEvent, KeyboardEvent } from "react";
import type { Slide } from "@/data/deck";
import { wrapCategory } from "@/lib/category-text";
import { QuestionArtwork } from "@/components/QuestionArtwork";
import { FilmRecapOverlay } from "@/components/FilmRecapOverlay";
import { FILM_RECAP_SLIDE_ID } from "@/data/filmRecap";
import { animationManifest, COUNTDOWN_FRAME_BOTTOM_PATH, COUNTDOWN_FRAME_CLIP_RECT, COUNTDOWN_FRAME_MASK_RECT, COUNTDOWN_FRAME_SLIDE_IDS, COUNTDOWN_FRAME_STROKE, COUNTDOWN_MASK_COLOR, COUNTDOWN_PANEL_COLOR, COUNTDOWN_TEXT_COLOR, COUNTDOWN_TEXT_BASELINE_RATIO, getCountdownMaskGeometry, type AnimationRect, type SlideAnimation } from "@/data/animationManifest";

const BACKGROUND_IMAGE = "/animations/christmas-background.webp";
const numberAttrs = (rect: AnimationRect) => ({ x: rect[0], y: rect[1], width: rect[2], height: rect[3] });
const hasShortenedCountdownFrame = (slideId: number) => COUNTDOWN_FRAME_SLIDE_IDS.includes(slideId as (typeof COUNTDOWN_FRAME_SLIDE_IDS)[number]);

type AnimatedSlideProps = {
  slide: Slide;
  step: number;
  enteredAt: number;
  revealStartedAt: number | null;
  timerStartedAt: number | null;
  hiddenCategorySlideIds?: number[];
  skipEntryAnimation?: boolean;
  onAdvance?: () => void;
  onNavigate?: (slideId: number) => void;
  onResetCategories?: () => void;
  onAudioPlay?: (track: number) => void;
  priority?: boolean;
};

function answerLink(slide: Slide, letter: string) {
  return slide.links.find(link => new RegExp(`^\\s*${letter}\\s*\\)`, "i").test(link.label));
}

function wrapAnswer(text: string, maxLength: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > maxLength) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function backgroundMasks(config: SlideAnimation | undefined): AnimationRect[] {
  if (!config?.kind) return [];
  if (config.kind === "categories" || config.kind === "answers" || config.kind === "country-labels") {
    return (config.items ?? []).map(item => item.rect);
  }
  // Countdown slides use a dedicated solid mask so legacy PowerPoint numbers cannot show through.
  if (config.kind === "soundtrack-title") return (config.items ?? []).map(item => item.rect);
  if (config.kind === "word-timer") {
    return [
      ...(config.title ? [config.title.rect] : []),
      ...(config.timers ?? []).map(item => item.rect),
      ...(config.endCard ? [config.endCard.rect] : []),
    ];
  }
  return [];
}

export function AnimatedSlide({
  slide,
  step,
  enteredAt,
  revealStartedAt,
  timerStartedAt,
  hiddenCategorySlideIds = [],
  skipEntryAnimation = false,
  onNavigate,
  onResetCategories,
  onAudioPlay,
  priority = false,
}: AnimatedSlideProps) {
  const config = animationManifest[slide.id];
  const [now, setNow] = useState(() => Date.now());
  const maskRects = useMemo(() => backgroundMasks(config), [config]);
  const maskId = `slide-mask-${slide.id}`;
  const elapsedOnSlide = Math.max(0, now - enteredAt);
  const elapsedReveal = revealStartedAt === null ? 0 : Math.max(0, now - revealStartedAt);
  const elapsedTimer = timerStartedAt === null ? 0 : Math.max(0, now - timerStartedAt);

  useEffect(() => {
    const kind = config?.kind;
    const needsClock = kind === "categories" || kind === "countdown" || kind === "word-timer";
    if (!needsClock) return;
    const timer = window.setInterval(() => setNow(Date.now()), 80);
    return () => window.clearInterval(timer);
  }, [config?.kind, slide.id, revealStartedAt, timerStartedAt]);

  const transition = config?.transition;
  const transitionStyle = transition
    ? { animationDuration: `${Math.min(transition.durationMs, 1800)}ms` }
    : undefined;

  let categoryCount = 0;
  if (config?.kind === "categories" && (skipEntryAnimation || (step > 0 && revealStartedAt !== null))) {
    categoryCount = skipEntryAnimation ? config.items?.length ?? 0
      : elapsedReveal < 800 ? Math.min(4, config.items?.length ?? 0)
      : Math.min(config.items?.length ?? 0, 5 + Math.floor((elapsedReveal - 800) / 320));
  }

  if (slide.id === 4) {
    const availableCategories = slide.links.filter(link => !hiddenCategorySlideIds.includes(link.slide));
    return (
      <div
        key={slide.id}
        className={`animated-slide category-board-slide ${transition && !skipEntryAnimation ? `pptx-transition pptx-transition--${transition.effect}` : ""}`}
        style={skipEntryAnimation ? undefined : transitionStyle}
        data-slide={slide.id}
        data-animation-kind="categories"
      >
        <div className="category-board-backdrop" aria-hidden="true" />
        <div className="category-board-vignette" aria-hidden="true" />
        <div className="category-board-content">
          <header className="category-board-heading">
            <div>
              <span className="category-board-kicker">VÍM · KVÍZOVÝ VEČER</span>
              <h1>Vyberte si téma</h1>
              <p>Každé téma skrývá vlastní sadu otázek.</p>
            </div>
            <div className="category-board-count">
              <span>{slide.links.length - hiddenCategorySlideIds.length}</span>
              <small>témat zbývá</small>
              {hiddenCategorySlideIds.length > 0 && onResetCategories && (
                <button type="button" className="category-board-reset" onClick={event => { event.stopPropagation(); onResetCategories(); }}>
                  Obnovit všechna
                </button>
              )}
            </div>
          </header>
          <div className="category-board-grid">
            {availableCategories.slice(0, categoryCount).map((link, index) => {
              return (
                <button
                  key={link.slide}
                  type="button"
                  className={`category-board-card ${skipEntryAnimation ? "" : "category-card-enter"}`}
                  style={skipEntryAnimation ? undefined : { animationDuration: "720ms", animationDelay: `${index * 65}ms` }}
                  onClick={(event) => {
                    event.stopPropagation();
                    onNavigate?.(link.slide);
                  }}
                >
                  <span className="category-board-card-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="category-board-card-label">{link.label}</span>
                  <span className="category-board-card-arrow" aria-hidden="true">↗</span>
                </button>
              );
            })}
          </div>
          <footer className="category-board-footer">
            <span>VYBERTE KATEGORII A ZAČNĚTE HRÁT</span>
            <span>{hiddenCategorySlideIds.length ? `ODEHRÁNO ${hiddenCategorySlideIds.length} / ${slide.links.length}` : `${slide.links.length} KATEGORIÍ`}</span>
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div
      key={slide.id}
      className={`animated-slide ${transition && !skipEntryAnimation ? `pptx-transition pptx-transition--${transition.effect}` : ""}`}
      style={skipEntryAnimation ? undefined : transitionStyle}
      data-slide={slide.id}
      data-animation-kind={config?.kind ?? "none"}
    >
      <img
        className="slide-image"
        src={slide.image}
        alt={`Snímek ${slide.id}: ${slide.title}`}
        width={1600}
        height={1200}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
      />
      <QuestionArtwork slide={slide} showAnswers={false} />
      {slide.id === FILM_RECAP_SLIDE_ID && <FilmRecapOverlay />}

      {config?.kind && (
        <svg
          className="animated-slide-overlay"
          viewBox="0 0 1600 1200"
          preserveAspectRatio="none"
          role="group"
          aria-label={`Animovaný obsah snímku ${slide.id}`}
        >
          <defs>
            <clipPath id={maskId} clipPathUnits="userSpaceOnUse">
              {maskRects.map((rect, index) => <rect key={index} {...numberAttrs(rect)} />)}
            </clipPath>
            <radialGradient id={`gold-${slide.id}`} cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#c98600" />
              <stop offset="60%" stopColor="#e9a900" />
              <stop offset="100%" stopColor="#f8c400" />
            </radialGradient>
            <linearGradient id={`answer-${slide.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dce4fb" />
              <stop offset="100%" stopColor="#8ca9e9" />
            </linearGradient>
            <filter id={`blue-glow-${slide.id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <radialGradient id={`countdown-mask-${slide.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={COUNTDOWN_MASK_COLOR} stopOpacity="1" />
              <stop offset="82%" stopColor={COUNTDOWN_MASK_COLOR} stopOpacity="1" />
              <stop offset="94%" stopColor={COUNTDOWN_MASK_COLOR} stopOpacity=".55" />
              <stop offset="100%" stopColor={COUNTDOWN_MASK_COLOR} stopOpacity="0" />
            </radialGradient>
            {hasShortenedCountdownFrame(slide.id) && (
              <clipPath id={`countdown-panel-lower-clip-${slide.id}`} clipPathUnits="userSpaceOnUse">
                <rect {...numberAttrs(COUNTDOWN_FRAME_CLIP_RECT)} rx="151" />
              </clipPath>
            )}
          </defs>

          {maskRects.length > 0 && (
            <image
              href={BACKGROUND_IMAGE}
              x="0"
              y="0"
              width="1600"
              height="1200"
              preserveAspectRatio="none"
              clipPath={`url(#${maskId})`}
            />
          )}

          {config.kind === "categories" && (skipEntryAnimation || (step > 0 && revealStartedAt !== null)) && (config.items ?? []).slice(0, categoryCount).map((item, index) => {
            const link = slide.links[index];
            if (link && hiddenCategorySlideIds.includes(link.slide)) return null;
            const [x, y, width, height] = item.rect;
            const lines = wrapCategory(link?.label ?? "");
            const fontSize = (link?.label.length ?? 0) > 18 ? 31 : 39;
            const lineHeight = fontSize * 1.18;
            const firstLineY = y + height / 2 - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.34;
            const delay = index < 4 ? 0 : 0;
            return (
              <g
                key={link?.label ?? index}
                className={skipEntryAnimation ? undefined : "category-card-enter"}
                style={{ ...(skipEntryAnimation ? {} : { animationDuration: `${item.durationMs ?? 800}ms`, animationDelay: `${delay}ms` }), cursor: link ? "pointer" : "default" }}
                role={link ? "button" : undefined}
                tabIndex={link ? 0 : -1}
                aria-label={link?.label}
                onClick={(event: MouseEvent<SVGGElement>) => {
                  event.stopPropagation();
                  if (link) onNavigate?.(link.slide);
                }}
                onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
                  if ((event.key === "Enter" || event.key === " ") && link) {
                    event.preventDefault();
                    event.stopPropagation();
                    onNavigate?.(link.slide);
                  }
                }}
              >
                <rect x={x - 3} y={y + 3} width={width + 6} height={height + 8} rx="48" fill="#087db0" opacity=".8" filter={`url(#blue-glow-${slide.id})`} />
                <rect x={x} y={y} width={width} height={height} rx="46" fill={`url(#gold-${slide.id})`} stroke="#e9ad00" strokeWidth="2" />
                <text x={x + width / 2} y={firstLineY} textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize={fontSize} fontWeight="500">
                  {lines.map((line, lineIndex) => <tspan key={lineIndex} x={x + width / 2} dy={lineIndex === 0 ? 0 : lineHeight}>{line}</tspan>)}
                </text>
              </g>
            );
          })}

          {config.kind === "answers" && (config.items ?? []).slice(0, Math.min(step, 4)).map((item, index) => {
            const letter = String.fromCharCode(65 + index);
            const link = answerLink(slide, letter);
            const label = link?.label ?? `${letter})`;
            const [x, y, width, height] = item.rect;
            const letterPart = `${letter})`;
            const rest = label.trimStart().slice(letterPart.length).trim();
            const fontSize = slide.id === 14 ? 22 : slide.id === 19 ? 23 : 30;
            const maxLength = slide.id === 14 ? 96 : slide.id === 19 ? 78 : 88;
            const lines = wrapAnswer(rest, maxLength);
            const lineHeight = fontSize * 1.17;
            const firstLineY = y + height / 2 - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.34;
            return (
              <g
                key={letter}
                className="answer-card-enter"
                style={{ animationDuration: `${item.durationMs ?? 750}ms` }}
                role="button"
                tabIndex={0}
                aria-label={label}
                onClick={(event: MouseEvent<SVGGElement>) => {
                  event.stopPropagation();
                  if (link) onNavigate?.(link.slide);
                }}
                onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
                  if ((event.key === "Enter" || event.key === " ") && link) {
                    event.preventDefault();
                    event.stopPropagation();
                    onNavigate?.(link.slide);
                  }
                }}
              >
                <rect x={x} y={y + 3} width={width} height={height} rx="12" fill="#182b51" opacity=".35" />
                <rect x={x} y={y} width={width} height={height} rx="12" fill={`url(#answer-${slide.id})`} stroke="#f4f6ff" strokeWidth="2" />
                <text x={x + 20} y={firstLineY} fill="#090909" fontFamily="Arial, sans-serif" fontSize={fontSize}>
                  <tspan fontWeight="700">{letterPart}</tspan>
                  <tspan dx="8" fontWeight="400">{lines[0] ?? ""}</tspan>
                  {lines.slice(1).map((line, lineIndex) => (
                    <tspan key={lineIndex} x={x + 20} dy={lineHeight} fontWeight="400">{line}</tspan>
                  ))}
                </text>
              </g>
            );
          })}

          {config.kind === "countdown" && config.countdown && (() => {
            const value = config.countdown.from - Math.floor(elapsedOnSlide / 1000);
            const geometry = getCountdownMaskGeometry(config.countdown.rect, slide.id);
            const baselineY = Math.min(1190, geometry.cy + geometry.fontSize * COUNTDOWN_TEXT_BASELINE_RATIO);
            return (
              <g>
                {hasShortenedCountdownFrame(slide.id) && (
                  <g className="countdown-frame-shortened">
                    {/* Repaint only the blank lower part of the existing panel, clipped to its rounded shape. */}
                    <rect
                      {...numberAttrs(COUNTDOWN_FRAME_MASK_RECT)}
                      fill={COUNTDOWN_PANEL_COLOR}
                      clipPath={`url(#countdown-panel-lower-clip-${slide.id})`}
                    />
                    {/* Draw a new, shorter rounded bottom edge well above the countdown numeral. */}
                    <path
                      d={COUNTDOWN_FRAME_BOTTOM_PATH}
                      fill="none"
                      stroke={COUNTDOWN_FRAME_STROKE}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}
                {/* Feathered oval blends into the sampled navy background and hides legacy timer pixels. */}
                <ellipse
                  cx={geometry.cx}
                  cy={geometry.cy}
                  rx={geometry.rx}
                  ry={geometry.ry}
                  fill={`url(#countdown-mask-${slide.id})`}
                />
                {value >= 1 && (
                  <g className="countdown-number-enter" aria-label={`${value} sekund`}>
                    <text
                      x={geometry.cx}
                      y={baselineY}
                      textAnchor="middle"
                      fill={COUNTDOWN_TEXT_COLOR}
                      stroke="#0b1728"
                      strokeWidth="9"
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      fontFamily="Arial, sans-serif"
                      fontWeight="700"
                      fontSize={geometry.fontSize}
                    >
                      {value}
                    </text>
                  </g>
                )}
              </g>
            );
          })()}

          {config.kind === "audio-buttons" && (config.items ?? []).map((item, index) => (
            <g
              key={index}
              role="button"
              tabIndex={0}
              aria-label={item.label ?? `Přehrát ukázku ${index + 1}`}
              onClick={(event: MouseEvent<SVGGElement>) => {
                event.stopPropagation();
                onAudioPlay?.(index);
              }}
              onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  onAudioPlay?.(index);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <rect {...numberAttrs(item.rect)} fill="transparent" />
            </g>
          ))}

          {config.kind === "country-labels" && (config.items ?? []).slice(0, step).map((item, index) => {
            const [x, y, width, height] = item.rect;
            return (
              <g key={item.text ?? index} className="country-label-enter" style={{ animationDuration: `${item.durationMs ?? 1000}ms` }}>
                <text x={x + width / 2} y={y + height / 2 + 11} textAnchor="middle" fill="#fff" stroke="#14253d" strokeWidth="1.5" paintOrder="stroke" fontFamily="Arial, sans-serif" fontSize="30" fontWeight="700">
                  {item.text}
                </text>
              </g>
            );
          })}

          {config.kind === "soundtrack-title" && step > 0 && config.items?.map(item => {
            const [x, y, width, height] = item.rect;
            return (
              <g key={item.text} className="soundtrack-title-enter" style={{ animationDuration: `${item.durationMs ?? 500}ms` }}>
                <text x={x + width / 2} y={y + height / 2 + 40} textAnchor="middle" fill="#f1e10f" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="112">
                  {item.text}
                </text>
              </g>
            );
          })}

          {config.kind === "word-timer" && config.title && step > 0 && (
            <g className="word-title-enter" style={{ animationDuration: `${config.title.durationMs}ms` }}>
              <rect x="69.21" y="303.31" width="1461.58" height="629.99" fill="none" stroke="#53e5e9" strokeWidth="12" strokeDasharray="48 40" />
              <text x="800" y="660" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="132">
                {config.title.text}
              </text>
            </g>
          )}

          {config.kind === "word-timer" && timerStartedAt !== null && (config.timers ?? []).map((timer, index) => {
            const delay = config.timerDelaysMs?.[index] ?? 0;
            if (elapsedTimer < delay) return null;
            const [x, y, width, height] = timer.rect;
            const polygon = `M${x + 15} ${y} H${x + width - 15} L${x + width} ${y + 15} V${y + height - 15} L${x + width - 15} ${y + height} H${x + 15} L${x} ${y + height - 15} V${y + 15} Z`;
            return (
              <g key={timer.text} className="word-timer-enter">
                <path d={polygon} fill="#ffe000" stroke="#0079bd" strokeWidth="2" />
                <text x={x + width / 2} y={y + height / 2 + 11} textAnchor="middle" fill="#080808" fontFamily="Arial, sans-serif" fontSize="31" fontWeight="700">
                  {timer.text}
                </text>
              </g>
            );
          })}

          {config.kind === "word-timer" && config.endCard && timerStartedAt !== null && elapsedTimer >= config.endCard.delayMs && (() => {
            const [x, y, width, height] = config.endCard.rect;
            const target = slide.links.find(link => link.label.toUpperCase().includes("KONEC"))?.slide ?? slide.id + 1;
            return (
              <g
                className="word-end-card-enter"
                role="button"
                tabIndex={0}
                aria-label="Konec – přejít dál"
                onClick={(event: MouseEvent<SVGGElement>) => {
                  event.stopPropagation();
                  onNavigate?.(target);
                }}
                onKeyDown={(event: KeyboardEvent<SVGGElement>) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    onNavigate?.(target);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <ellipse cx={x + width / 2} cy={y + height / 2} rx={width / 2} ry={height / 2} fill="#000" stroke="#087fc0" strokeWidth="2" />
                <text x={x + width / 2} y={y + height / 2 + 43} textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="148">
                  {config.endCard.text}
                </text>
              </g>
            );
          })()}
        </svg>
      )}
    </div>
  );
}
