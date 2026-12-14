export type AnimationRect = [number, number, number, number];

export type SlideAnimation = {
  transition?: { effect: "cut" | "fade" | "doors" | "ripple" | "switch" | "warp" | "vortex"; durationMs: number; autoAdvanceMs?: number } | undefined;
  kind?: "categories" | "answers" | "countdown" | "audio-buttons" | "country-labels" | "soundtrack-title" | "word-timer";
  items?: { text?: string; label?: string; rect: AnimationRect; durationMs?: number; effect?: string }[];
  countdown?: { from: number; rect: AnimationRect; values: string[] };
  title?: { text: string; rect: AnimationRect; durationMs: number };
  timers?: { text: string; rect: AnimationRect }[];
  timerDelaysMs?: number[];
  endCard?: { text: string; rect: AnimationRect; delayMs: number; durationMs: number };
};

const rects = (values: AnimationRect[]) => values.map(rect => ({ rect, durationMs: 750, effect: "barn" }));
const standardAnswers: AnimationRect[] = [
  [124.61, 639.85, 1358.99, 88.2],
  [124.61, 763.8, 1358.99, 88.2],
  [121.4, 875.29, 1358.99, 88.2],
  [121.4, 990.59, 1358.99, 88.2],
];
const answersVariant6: AnimationRect[] = [
  [126.81, 651.3, 1358.99, 88.2],
  [124.67, 763.8, 1358.99, 88.2],
  [126.81, 877.47, 1358.99, 88.2],
  [126.21, 990.59, 1358.99, 88.2],
];
const answersVariant7: AnimationRect[] = [
  [126.81, 651.3, 1358.99, 88.2],
  [124.67, 763.8, 1358.99, 88.2],
  [126.81, 877.47, 1358.99, 88.2],
  [126.29, 995.39, 1358.99, 88.2],
];
const answersVariant8: AnimationRect[] = [
  [121.42, 650.13, 1358.99, 88.2],
  [124.67, 763.8, 1358.99, 88.2],
  [126.81, 877.47, 1358.99, 88.2],
  [126.29, 995.39, 1358.99, 88.2],
];
const categories: AnimationRect[] = [
  [40, 88, 358.4, 307.2],
  [427.2, 88, 358.4, 307.2],
  [814.4, 88, 358.4, 307.2],
  [1201.6, 88, 358.4, 307.2],
  [40, 446.4, 358.4, 307.2],
  [427.2, 446.4, 358.4, 307.2],
  [812.13, 446.4, 358.4, 307.2],
  [1201.6, 446.4, 358.4, 307.2],
  [40, 804.8, 358.4, 307.2],
  [427.2, 804.8, 358.4, 307.2],
  [814.4, 804.8, 358.4, 307.2],
  [1201.6, 804.8, 358.4, 307.2],
];
export const COUNTDOWN_FONT_SIZE = 104;
export const COUNTDOWN_COMPACT_FONT_SIZE = 92;
export const COUNTDOWN_COMPACT_OFFSET_Y = 10;
export const COUNTDOWN_STANDARD_OFFSET_Y = -16;
export const COUNTDOWN_TEXT_BASELINE_RATIO = 0.3;
// Color sampled from the clean navy area beneath the countdowns.
export const COUNTDOWN_MASK_COLOR = "#000e1e";
export const COUNTDOWN_TEXT_COLOR = "#f3d54b";
export const COUNTDOWN_COMPACT_RADIUS_X = 92;
export const COUNTDOWN_COMPACT_RADIUS_Y = 42;
export const COUNTDOWN_STANDARD_RADIUS_X = 118;
export const COUNTDOWN_STANDARD_RADIUS_Y = 58;
// Slides 24–28 have a legacy underline beneath the baked-in numeral; extend
// only their mask downward so it disappears without enlarging other counters.
export const COUNTDOWN_24_MASK_RADIUS_X = 132;
export const COUNTDOWN_24_MASK_RADIUS_Y = 86;
export const COUNTDOWN_FRAME_SLIDE_IDS = [32, 33, 34, 35, 36] as const;
export const COUNTDOWN_PANEL_COLOR = "#08213d";
export const COUNTDOWN_FRAME_STROKE = "#e3b52c";
export const COUNTDOWN_FRAME_MASK_RECT: AnimationRect = [170, 820, 1260, 300];
export const COUNTDOWN_FRAME_CLIP_RECT: AnimationRect = [179, 209, 1242, 872];
export const COUNTDOWN_FRAME_BOTTOM_PATH =
  "M180 830 C180 924 256 1000 330 1000 H1270 C1344 1000 1420 924 1420 830";

export type CountdownMaskGeometry = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fontSize: number;
};

/**
 * Uses a slightly taller mask for slides 24–28 to hide the remnant of
 * the original PowerPoint underline. Other countdown groups keep their
 * own established geometry.
 */
export function getCountdownMaskGeometry(rect: AnimationRect, slideId?: number): CountdownMaskGeometry {
  const compact = rect[2] < 100;
  const earlyRound = slideId !== undefined && slideId >= 24 && slideId <= 28;
  const centerY = rect[1] + rect[3] / 2;
  return {
    cx: rect[0] + rect[2] / 2,
    cy: centerY + (compact ? COUNTDOWN_COMPACT_OFFSET_Y : COUNTDOWN_STANDARD_OFFSET_Y),
    rx: earlyRound ? COUNTDOWN_24_MASK_RADIUS_X : compact ? COUNTDOWN_COMPACT_RADIUS_X : COUNTDOWN_STANDARD_RADIUS_X,
    ry: earlyRound ? COUNTDOWN_24_MASK_RADIUS_Y : compact ? COUNTDOWN_COMPACT_RADIUS_Y : COUNTDOWN_STANDARD_RADIUS_Y,
    fontSize: compact ? COUNTDOWN_COMPACT_FONT_SIZE : COUNTDOWN_FONT_SIZE,
  };
}

const countdown5A: AnimationRect = [560, 920, 480, 144];
const countdown5B: AnimationRect = [560, 1059.2, 480, 96];
const countdown7: AnimationRect = [766.31, 1093.42, 67.37, 91.55];
const countdown5C: AnimationRect = [766.31, 1093.42, 67.37, 91.55];
const countdown5D: AnimationRect = [560, 928, 480, 112];
const smallFlags: AnimationRect = [766.31, 1093.42, 67.37, 91.55];
const countryLabels = [
  ["KANADA", [62.06, 189.63, 241.43, 64.63]],
  ["V. BRITÁNIE", [421.21, 191.4, 237.64, 64.63]],
  ["LIBANON", [775.62, 223.72, 277.2, 64.63]],
  ["ANGOLA", [1207.31, 282.95, 317.94, 64.63]],
  ["MONGOLSKO", [26.35, 496.02, 277.14, 64.63]],
  ["IZRAEL", [421.21, 496.02, 237.64, 64.63]],
  ["KAMERUN", [737, 551.77, 332.14, 64.63]],
  ["SÚDÁN", [1248.07, 551.77, 309.96, 64.63]],
  ["KOSTARIKA", [44.92, 764.08, 268.28, 64.63]],
  ["JIŽNÍ KOREA", [415.96, 844.08, 321.04, 64.63]],
  ["PORTUGALSKO", [833.38, 867.48, 309.96, 64.59]],
  ["VIETNAM", [1244.84, 844.08, 240, 64.63]],
  ["VATIKÁN", [43.29, 1105.69, 260.2, 64.63]],
  ["SAN MARINO", [447.2, 1120, 289.8, 64.63]],
  ["URUGUAY", [838.34, 1120, 312.17, 64.63]],
  ["ČESKO", [1265.04, 1104.55, 260.2, 64.63]],
] as const;

const transitions: Record<number, SlideAnimation["transition"]> = {
  2: { effect: "vortex", durationMs: 1400 },
  3: { effect: "doors", durationMs: 400 },
  4: { effect: "cut", durationMs: 400 },
  5: { effect: "doors", durationMs: 400 },
  6: { effect: "doors", durationMs: 400 },
  7: { effect: "doors", durationMs: 400 },
  8: { effect: "doors", durationMs: 400 },
  9: { effect: "ripple", durationMs: 400 },
  10: { effect: "ripple", durationMs: 400 },
  11: { effect: "doors", durationMs: 400 },
  12: { effect: "fade", durationMs: 2500 },
  13: { effect: "doors", durationMs: 400 },
  20: { effect: "switch", durationMs: 400 },
  21: { effect: "switch", durationMs: 2000 },
  22: { effect: "switch", durationMs: 2000 },
  24: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  25: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  26: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  27: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  28: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  32: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  33: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  34: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  35: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  36: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  40: { effect: "fade", durationMs: 500, autoAdvanceMs: 7000 },
  41: { effect: "fade", durationMs: 500, autoAdvanceMs: 7000 },
  42: { effect: "fade", durationMs: 500, autoAdvanceMs: 7000 },
  43: { effect: "fade", durationMs: 500, autoAdvanceMs: 7000 },
  44: { effect: "fade", durationMs: 500, autoAdvanceMs: 7000 },
  48: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  49: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  50: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  51: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  52: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  56: { effect: "switch", durationMs: 2000 },
  57: { effect: "switch", durationMs: 2000 },
  59: { effect: "switch", durationMs: 2000 },
  60: { effect: "switch", durationMs: 2000 },
  62: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  63: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  64: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  65: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  66: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  70: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  71: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  72: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  73: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  74: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  78: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  79: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  80: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  81: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  82: { effect: "fade", durationMs: 500, autoAdvanceMs: 5000 },
  87: { effect: "switch", durationMs: 400 },
  89: { effect: "warp", durationMs: 900 },
  90: { effect: "warp", durationMs: 900 },
  91: { effect: "warp", durationMs: 900 },
};

export const animationManifest: Record<number, SlideAnimation> = {
  ...Object.fromEntries(Object.entries(transitions).map(([id, transition]) => [Number(id), { transition }])),
  4: {
    transition: transitions[4],
    kind: "categories",
    items: categories.map((rect, index) => ({ rect, durationMs: index < 4 ? 800 : 320, effect: "float" })),
  },
  5: { transition: transitions[5], kind: "answers", items: rects(standardAnswers) },
  6: { transition: transitions[6], kind: "answers", items: rects(answersVariant6) },
  7: { transition: transitions[7], kind: "answers", items: rects(answersVariant7) },
  8: { transition: transitions[8], kind: "answers", items: rects(answersVariant8) },
  11: { transition: transitions[11], kind: "answers", items: rects(answersVariant6) },
  13: { transition: transitions[13], kind: "answers", items: rects(answersVariant6) },
  14: { kind: "answers", items: rects([[124.61, 550, 1358.99, 112], [124.61, 680, 1358.99, 112], [121.4, 810, 1358.99, 112], [121.4, 940, 1358.99, 112]]) },
  15: { kind: "answers", items: rects(standardAnswers) },
  16: { kind: "answers", items: rects(standardAnswers) },
  17: { kind: "answers", items: rects(standardAnswers) },
  18: { kind: "answers", items: rects(standardAnswers) },
  19: { kind: "answers", items: rects(standardAnswers) },
  ...Object.fromEntries([24, 25, 26, 27, 28].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 5, rect: countdown5A, values: ["5", "4", "3", "2", "1"] } }])),
  ...Object.fromEntries([32, 33, 34, 35, 36].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 5, rect: countdown5B, values: ["5", "4", "3", "2", "1"] } }])),
  ...Object.fromEntries([40, 41, 42, 43, 44].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 7, rect: countdown7, values: ["7", "6", "5", "4", "3", "2", "1"] } }])),
  ...Object.fromEntries([48, 49, 50, 51, 52].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 5, rect: countdown5C, values: ["5", "4", "3", "2", "1"] } }])),
  59: {
    transition: transitions[59],
    kind: "audio-buttons",
    items: [
      { rect: [83.2, 664, 248, 208], label: "AUDIO HLÁŠKA 1 – PLAY PAUSE" },
      { rect: [378.68, 664, 248, 208], label: "AUDIO HLÁŠKA 2 – PLAY PAUSE" },
      { rect: [674.15, 664, 248, 208], label: "AUDIO HLÁŠKA 3 – PLAY PAUSE" },
      { rect: [969.63, 664, 248, 208], label: "AUDIO HLÁŠKA 4 – PLAY PAUSE" },
      { rect: [1265.1, 664, 248, 208], label: "AUDIO HLÁŠKA 5 – PLAY PAUSE" },
    ],
  },
  ...Object.fromEntries([62, 63, 64, 65, 66].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 5, rect: countdown5D, values: ["5", "4", "3", "2", "1"] } }])),
  ...Object.fromEntries([70, 71, 72, 73, 74, 78, 79, 80, 81, 82].map(id => [id, { transition: transitions[id], kind: "countdown", countdown: { from: 5, rect: smallFlags, values: ["5", "4", "3", "2", "1"] } }])),
  89: { transition: transitions[89], kind: "country-labels", items: countryLabels.map(([text, rect]) => ({ text, rect: rect as AnimationRect, durationMs: 1000, effect: "fade" })) },
  90: { transition: transitions[90], kind: "soundtrack-title", items: [{ text: "Soundtrack", rect: [69.21, 246.51, 1461.58, 629.99], durationMs: 500, effect: "fade" }] },
  91: {
    transition: transitions[91],
    kind: "word-timer",
    title: { text: "SLOVO", rect: [69.21, 303.31, 1461.58, 629.99], durationMs: 1250 },
    timers: [
      { text: "1:00", rect: [132.21, 187.64, 132.3, 82.19] },
      { text: "0:30", rect: [346.41, 187.64, 132.3, 82.19] },
      { text: "0:15", rect: [535.4, 187.64, 132.3, 82.19] },
      { text: "0:05", rect: [733.85, 187.64, 132.3, 82.19] },
      { text: "0:03", rect: [913.4, 184.21, 132.3, 89.05] },
      { text: "0:02", rect: [1064.6, 184.21, 132.3, 86.58] },
      { text: "0:01", rect: [1215.79, 183.24, 132.3, 86.58] },
    ],
    timerDelaysMs: [0, 30000, 45000, 50000, 53000, 55000, 56000],
    endCard: { text: "KONEC", rect: [258.21, 423.6, 1060.26, 365.39], delayMs: 58000, durationMs: 500 },
  },
};
