import type { Slide } from "@/data/deck";
import { animationManifest } from "@/data/animationManifest";

const QUESTION_SLIDES = new Set([5, 6, 7, 8, 11, 13, 14, 15, 16, 17, 18, 19]);
const TITLE_RECTS: Record<number, [number, number, number, number]> = {
  16: [88, 44.8, 1424, 276.8],
  5: [68.8, 9.6, 1449.6, 264],
  6: [88, 44.8, 1424, 276.8],
  7: [92.8, 70.4, 1424, 251.2],
  13: [88, 44.8, 1424, 276.8],
  8: [88, 83, 1424, 277],
  11: [92.8, 36.8, 1424, 276.8],
  14: [68.8, 9.6, 1449.6, 264],
  15: [68.8, 9.6, 1449.6, 264],
  17: [68.8, 9.6, 1449.6, 264],
  18: [68.8, 9.6, 1449.6, 264],
  19: [68.8, 9.6, 1449.6, 264],
};

export function getQuestionPrompt(title: string): string {
  const firstAnswer = title.search(/\\s+[A-D]\\)\\s*/i);
  return (firstAnswer >= 0 ? title.slice(0, firstAnswer) : title).trim();
}

function wrapWords(text: string, limit: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > limit) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function QuestionArtwork({ slide, showAnswers = true }: { slide: Slide; showAnswers?: boolean }) {
  if (!QUESTION_SLIDES.has(slide.id)) return null;
  const titleRect = TITLE_RECTS[slide.id];
  if (!titleRect) return null;
  const [tx, ty, tw, th] = titleRect;
  const titleLines = wrapWords(getQuestionPrompt(slide.title), 50);
  const titleFont = 48;
  const titleLineHeight = 58;
  const titleStart = ty + th / 2 - ((titleLines.length - 1) * titleLineHeight) / 2 + titleFont * 0.34;
  const titleText = titleLines.map((line, index) => (
    <tspan key={index} x="800" dy={index === 0 ? 0 : titleLineHeight}>{line}</tspan>
  ));
  const items = animationManifest[slide.id]?.items ?? [];
  const fontSize = slide.id === 14 ? 22 : slide.id === 19 ? 23 : 30;
  const maxLength = slide.id === 14 ? 96 : slide.id === 19 ? 78 : 88;
  const lineHeight = fontSize * 1.17;

  return (
    <svg
      className="question-artwork"
      viewBox="0 0 1600 1200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`question-title-${slide.id}`} cx="50%" cy="50%" r="78%">
          <stop offset="0%" stopColor="#9cba44" />
          <stop offset="58%" stopColor="#acd33f" />
          <stop offset="100%" stopColor="#c3f442" />
        </radialGradient>
        <linearGradient id={`question-answer-${slide.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dce4f9" />
          <stop offset="100%" stopColor="#8ba8e9" />
        </linearGradient>
      </defs>
      <rect x={tx} y={ty} width={tw} height={th} rx="42" fill={`url(#question-title-${slide.id})`} />
      <text
        x="800"
        y={titleStart}
        textAnchor="middle"
        fontFamily="Andalus, Arial, sans-serif"
        fontSize={titleFont}
        fontWeight="700"
        fill="#050505"
      >
        {titleText}
      </text>
      {showAnswers && items.slice(0, 4).map((item, index) => {
        const letter = String.fromCharCode(65 + index);
        const link = slide.links.find(option => option.label.trimStart().startsWith(`${letter})`));
        if (!link) return null;
        const [x, y, width, height] = item.rect;
        const label = link.label.trimStart();
        const rest = label.slice(2).trim();
        const lines = wrapWords(rest, maxLength);
        const baseline = y + height / 2 - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.34;
        return (
          <g key={letter}>
            <rect x={x} y={y} width={width} height={height} rx="12" fill={`url(#question-answer-${slide.id})`} stroke="#d3ddf2" strokeWidth="1.5" />
            <text x={x + 22} y={baseline} fontFamily="Arial, Helvetica, sans-serif" fontSize={fontSize} fill="#101010">
              <tspan fontWeight="700">{letter})</tspan>
              <tspan dx="9" fontWeight="400">{lines[0] ?? rest}</tspan>
              {lines.slice(1).map((line, lineIndex) => (
                <tspan key={lineIndex} x={x + 22} dy={lineHeight} fontWeight="400">{line}</tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
