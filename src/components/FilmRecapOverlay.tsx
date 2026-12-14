import { FILM_RECAP_TITLES } from "@/data/filmRecap";

const PANEL_X = [51.2, 374.4, 697.6, 1020.8, 1344];
const PANEL_WIDTH = 268.8;
const MASK_Y = 674;
const MASK_HEIGHT = 110;
const PANEL_FILL = "#071A31";

/**
 * Replaces only the unfinished film-name text in the five original panels.
 * The panel borders, "HLÁŠKA 1–5" headings and festive background stay untouched.
 */
export function FilmRecapOverlay() {
  return (
    <svg
      className="animated-slide-overlay"
      viewBox="0 0 1600 1200"
      preserveAspectRatio="none"
      role="img"
      aria-label={`Filmové hlášky: ${FILM_RECAP_TITLES.map((film) => film.title).join(", ")}`}
      style={{ pointerEvents: "none", zIndex: 3 }}
    >
      {FILM_RECAP_TITLES.map((film, index) => {
        const x = PANEL_X[index] ?? 0;
        const centerX = x + PANEL_WIDTH / 2;
        const lineHeight = 32;
        const fontSize = film.lines.length === 3 ? 24 : film.lines.length === 2 ? 27 : 30;
        const centerY = 731;
        const firstBaseline = centerY - ((film.lines.length - 1) * lineHeight) / 2;

        return (
          <g key={film.number}>
            {/* Exact fill color of the original dark-blue text panels; hides the old placeholder. */}
            <rect
              x={x + 10}
              y={MASK_Y}
              width={PANEL_WIDTH - 20}
              height={MASK_HEIGHT}
              rx="3"
              fill={PANEL_FILL}
            />
            <text
              x={centerX}
              y={firstBaseline}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Arial, Helvetica, sans-serif"
              fontSize={fontSize}
              fontWeight="700"
              letterSpacing="0.15"
            >
              {film.lines.map((line, lineIndex) => (
                <tspan
                  key={lineIndex}
                  x={centerX}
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
