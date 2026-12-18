/**
 * Shared project model for Slide Studio.
 *
 * Everything here is pure data + pure functions so the same model can be used by
 * the library, the editor and the player, and later stored in a database
 * (one row per project, slides as an ordered child table or a JSON column).
 */
export const SCHEMA_VERSION = 1;

export const PROJECT_TYPES = ['presentation', 'quiz', 'show', 'blank'] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const SLIDE_KINDS = ['title', 'text', 'image', 'question', 'countdown', 'ending'] as const;
export type SlideKind = (typeof SLIDE_KINDS)[number];

export const TEXT_ALIGNS = ['left', 'center', 'right'] as const;
export type TextAlign = (typeof TEXT_ALIGNS)[number];

export type Answers = [string, string, string, string];

export type StudioSlide = {
  id: string;
  kind: SlideKind;
  /** Heading, or the question text on question slides. */
  title: string;
  body: string;
  /** Background colour as #rrggbb. */
  background: string;
  align: TextAlign;
  /** Text size multiplier, 1 = default. */
  fontScale: number;
  /** Image address or embedded data URL; used by image slides. */
  imageUrl: string;
  answers: Answers;
  /** Index 0–3 of the correct answer. */
  correctAnswer: number;
  countdownSeconds: number;
};

export type SlideContent = Omit<StudioSlide, 'id'>;

export type StudioProject = {
  schemaVersion: number;
  id: string;
  name: string;
  type: ProjectType;
  description: string;
  createdAt: string;
  updatedAt: string;
  slides: StudioSlide[];
};

export const PROJECT_NAME_MAX = 80;
export const FONT_SCALE_MIN = 0.6;
export const FONT_SCALE_MAX = 1.8;
export const COUNTDOWN_MIN = 1;
export const COUNTDOWN_MAX = 3600;

export const PROJECT_TYPE_INFO: Record<ProjectType, { label: string; description: string }> = {
  presentation: { label: 'Prezentace', description: 'Klasické snímky s nadpisy, textem a obrázky.' },
  quiz: { label: 'Kvíz', description: 'Otázky se čtyřmi odpověďmi a odpočtem.' },
  show: { label: 'Show', description: 'Moderovaný večer: úvod, kola otázek a finále.' },
  blank: { label: 'Prázdný projekt', description: 'Čisté plátno bez připravených snímků.' },
};

export const SLIDE_KIND_INFO: Record<SlideKind, { label: string; description: string }> = {
  title: { label: 'Titulní', description: 'Velký nadpis a podtitul.' },
  text: { label: 'Text', description: 'Nadpis a odstavec textu.' },
  image: { label: 'Obrázek', description: 'Obrázek s nadpisem a popiskem.' },
  question: { label: 'Otázka se 4 odpověďmi', description: 'Otázka, odpovědi A–D a správná odpověď.' },
  countdown: { label: 'Odpočet', description: 'Časomíra, která se spustí při promítání.' },
  ending: { label: 'Závěr', description: 'Poděkování a rozloučení.' },
};

export const BACKGROUND_PRESETS = ['#15161b', '#ffffff', '#f3efe6', '#e2452d', '#1d3a5f', '#0f5a49', '#f1c04b', '#57297f'] as const;

const SLIDE_DEFAULTS: Record<SlideKind, Pick<SlideContent, 'title' | 'body' | 'background' | 'align'>> = {
  title: { title: 'Název prezentace', body: 'Podtitul nebo jméno autora', background: '#15161b', align: 'center' },
  text: { title: 'Nadpis snímku', body: 'Sem napište hlavní myšlenku tohoto snímku.', background: '#ffffff', align: 'left' },
  image: { title: 'Nadpis obrázku', body: '', background: '#f3efe6', align: 'center' },
  question: { title: 'Jak zní vaše otázka?', body: '', background: '#1d3a5f', align: 'center' },
  countdown: { title: 'Čas na odpověď', body: 'Odpočet se spustí při promítání.', background: '#15161b', align: 'center' },
  ending: { title: 'Děkujeme za pozornost', body: 'Na viděnou příště.', background: '#e2452d', align: 'center' },
};

/** Default content of a new slide of the given kind, without an id. */
export function slideDefaults(kind: SlideKind, overrides: Partial<Omit<SlideContent, 'kind'>> = {}): SlideContent {
  return {
    kind,
    ...SLIDE_DEFAULTS[kind],
    fontScale: 1,
    imageUrl: '',
    answers: ['Odpověď A', 'Odpověď B', 'Odpověď C', 'Odpověď D'],
    correctAnswer: 0,
    countdownSeconds: 30,
    ...overrides,
  };
}

export function createId(): string {
  const cryptoApi = globalThis.crypto as Crypto | undefined;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createSlide(kind: SlideKind, overrides: Partial<Omit<SlideContent, 'kind'>> = {}): StudioSlide {
  return { id: createId(), ...slideDefaults(kind, overrides) };
}

export function instantiateSlides(contents: readonly SlideContent[]): StudioSlide[] {
  return contents.map(content => ({ ...content, answers: [...content.answers] as Answers, id: createId() }));
}

const STARTER_KINDS: Record<ProjectType, SlideKind[]> = {
  presentation: ['title', 'text', 'ending'],
  quiz: ['title', 'question', 'countdown', 'ending'],
  show: ['title', 'text', 'question', 'countdown', 'ending'],
  blank: [],
};

export function starterSlides(type: ProjectType): StudioSlide[] {
  return STARTER_KINDS[type].map(kind => createSlide(kind));
}

/** Returns the trimmed name, or null when it is empty. Long names are cut to the limit. */
export function normalizeProjectName(name: string): string | null {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  return trimmed ? trimmed.slice(0, PROJECT_NAME_MAX) : null;
}

export type NewProjectInput = {
  name: string;
  type: ProjectType;
  description?: string;
  slides?: StudioSlide[];
  now?: Date;
};

export function createProject(input: NewProjectInput): StudioProject {
  const name = normalizeProjectName(input.name);
  if (!name) throw new Error('Název projektu nesmí být prázdný.');
  const timestamp = (input.now ?? new Date()).toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    id: createId(),
    name,
    type: input.type,
    description: input.description ?? PROJECT_TYPE_INFO[input.type].description,
    createdAt: timestamp,
    updatedAt: timestamp,
    slides: input.slides ?? starterSlides(input.type),
  };
}

function touch(project: StudioProject, slides: StudioSlide[], now: Date): StudioProject {
  return { ...project, slides, updatedAt: now.toISOString() };
}

export function renameProject(project: StudioProject, name: string, now = new Date()): StudioProject {
  const normalized = normalizeProjectName(name);
  if (!normalized || normalized === project.name) return project;
  return { ...project, name: normalized, updatedAt: now.toISOString() };
}

/** Inserts a new slide after `afterIndex` (default: at the end). */
export function addSlide(project: StudioProject, kind: SlideKind, afterIndex = project.slides.length - 1, now = new Date()): StudioProject {
  const position = Math.min(Math.max(afterIndex + 1, 0), project.slides.length);
  const slides = [...project.slides];
  slides.splice(position, 0, createSlide(kind));
  return touch(project, slides, now);
}

/** Inserts a copy with a new id directly after the original. */
export function duplicateSlide(project: StudioProject, slideId: string, now = new Date()): StudioProject {
  const index = project.slides.findIndex(slide => slide.id === slideId);
  const original = project.slides[index];
  if (!original) return project;
  const slides = [...project.slides];
  slides.splice(index + 1, 0, { ...original, answers: [...original.answers] as Answers, id: createId() });
  return touch(project, slides, now);
}

export function removeSlide(project: StudioProject, slideId: string, now = new Date()): StudioProject {
  const slides = project.slides.filter(slide => slide.id !== slideId);
  return slides.length === project.slides.length ? project : touch(project, slides, now);
}

export function moveSlide(project: StudioProject, from: number, to: number, now = new Date()): StudioProject {
  const last = project.slides.length - 1;
  const target = Math.min(Math.max(to, 0), last);
  const moved = project.slides[from];
  if (!moved || from === target) return project;
  const slides = [...project.slides];
  slides.splice(from, 1);
  slides.splice(target, 0, moved);
  return touch(project, slides, now);
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback;
}

export type SlidePatch = Partial<Omit<SlideContent, 'kind'>>;

export function updateSlide(project: StudioProject, slideId: string, patch: SlidePatch, now = new Date()): StudioProject {
  if (!project.slides.some(slide => slide.id === slideId)) return project;
  const slides = project.slides.map(slide => {
    if (slide.id !== slideId) return slide;
    const next = { ...slide, ...patch };
    next.fontScale = clampNumber(next.fontScale, FONT_SCALE_MIN, FONT_SCALE_MAX, 1);
    next.countdownSeconds = Math.round(clampNumber(next.countdownSeconds, COUNTDOWN_MIN, COUNTDOWN_MAX, 30));
    next.correctAnswer = Math.round(clampNumber(next.correctAnswer, 0, 3, 0));
    return next;
  });
  return touch(project, slides, now);
}

export function setAnswer(answers: Answers, index: number, value: string): Answers {
  const next = [...answers] as Answers;
  if (index >= 0 && index < next.length) next[index] = value;
  return next;
}

/** Picks dark or light text so it stays readable on the chosen background. */
export function readableTextColor(background: string): '#15161b' | '#ffffff' {
  const match = /^#?([0-9a-f]{6})$/i.exec(background.trim());
  const hex = match?.[1];
  if (!hex) return '#ffffff';
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.42 ? '#15161b' : '#ffffff';
}

export function slideCountLabel(count: number): string {
  if (count === 1) return '1 snímek';
  if (count >= 2 && count <= 4) return `${count} snímky`;
  return `${count} snímků`;
}
