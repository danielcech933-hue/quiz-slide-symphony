import { FILM_RECAP_TITLES } from "@/data/filmRecap";

function wrapTitle(text: string, maxLength: number): string[] {
  const words = text.split(/\\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }

  if (line) lines.push(line);
  return lines;
}

/** Visible recap titles for the five movie-quote clips, left to right. */
export function FilmRecapOverlay() {
  const cardWidth = 276;
  const cardGap = 18;
  const cardX = (index: number) => 69 + index * (cardWidth + cardGap);
  const cardY = 842;
  const cardHeight = 282;

  return (
    <svg
      className="animated-slide-overlay"
      viewBox="0 0 1600 1200"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Filmové hlášky: ${FILM_RECAP_TITLES.map((film) => film.title).join(", ")}`}
      style={{ pointerEvents: "none", zIndex: 3 }}
    >
      <defs>
        <linearGradient id="film-recap-card" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#102d4a" />
          <stop offset="100%" stopColor="#071729" />
        </linearGradient>
      </defs>
      {FILM_RECAP_TITLES.map((film, index) => {
        const x = cardX(index);
        const lines = wrapTitle(film.title, 18);
        const lineHeight = 34;
        const firstLineY = cardY + 171 - ((lines.length - 1) * lineHeight) / 2;

        return (
          <g key={film.number}>
            <rect
              x={x}
              y={cardY}
              width={cardWidth}
              height={cardHeight}
              rx="22"
              fill="url(#film-recap-card)"
              stroke="#d7b34b"
              strokeWidth="3"
            />
            <circle cx={x + cardWidth / 2} cy={cardY + 54} r="23" fill="#d7b34b" />
            <text
              x={x + cardWidth / 2}
              y={cardY + 62}
              textAnchor="middle"
              fill="#142238"
              fontFamily="Arial, sans-serif"
              fontSize="23"
              fontWeight="700"
            >
              {film.number}
            </text>
            <text
              x={x + cardWidth / 2}
              y={firstLineY}
              textAnchor="middle"
              fill="#fff"
              fontFamily="Arial, sans-serif"
              fontSize="25"
              fontWeight="700"
            >
              {lines.map((line, lineIndex) => (
                <tspan
                  key={lineIndex}
                  x={x + cardWidth / 2}
                  dy={lineIndex === 0 ? 0 : lineHeight}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
