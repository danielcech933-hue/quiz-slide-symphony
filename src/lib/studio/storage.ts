import { z } from 'zod';
import { PROJECT_TYPES, SCHEMA_VERSION, SLIDE_KINDS, TEXT_ALIGNS, type StudioProject } from './model';

/**
 * Project persistence. The repository only needs a tiny key/value interface, so the
 * browser's localStorage can later be replaced by a database-backed implementation
 * without touching the library, editor or player.
 */
export const STORAGE_KEY = 'slide-studio.projects.v1';

export type KeyValueStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export class StorageWriteError extends Error {
  constructor() {
    super('Projekt se nepodařilo uložit. Úložiště prohlížeče je plné nebo nedostupné.');
    this.name = 'StorageWriteError';
  }
}

const slideSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(SLIDE_KINDS),
  title: z.string(),
  body: z.string(),
  background: z.string(),
  align: z.enum(TEXT_ALIGNS),
  fontScale: z.number(),
  imageUrl: z.string(),
  answers: z.tuple([z.string(), z.string(), z.string(), z.string()]),
  correctAnswer: z.number().int().min(0).max(3),
  countdownSeconds: z.number(),
});

const projectSchema = z.object({
  schemaVersion: z.number(),
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(PROJECT_TYPES),
  description: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  slides: z.array(slideSchema),
});

const fileSchema = z.object({ version: z.number(), projects: z.array(z.unknown()) });

export function sortByRecent(projects: StudioProject[]): StudioProject[] {
  return [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export type ProjectRepository = {
  /** All stored projects, most recently changed first. Unreadable entries are skipped. */
  list(): StudioProject[];
  get(id: string): StudioProject | undefined;
  /** Creates or replaces a project. Throws StorageWriteError when it cannot be written. */
  save(project: StudioProject): void;
  remove(id: string): void;
};

export function createProjectRepository(storage: KeyValueStorage, key = STORAGE_KEY): ProjectRepository {
  const list = (): StudioProject[] => {
    let raw: string | null;
    try {
      raw = storage.getItem(key);
    } catch {
      return [];
    }
    if (!raw) return [];
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
    const file = fileSchema.safeParse(parsed);
    if (!file.success || file.data.version !== SCHEMA_VERSION) return [];
    const projects: StudioProject[] = [];
    for (const entry of file.data.projects) {
      const project = projectSchema.safeParse(entry);
      if (project.success) projects.push(project.data);
    }
    return sortByRecent(projects);
  };

  const write = (projects: StudioProject[]) => {
    try {
      storage.setItem(key, JSON.stringify({ version: SCHEMA_VERSION, projects }));
    } catch {
      throw new StorageWriteError();
    }
  };

  return {
    list,
    get: id => list().find(project => project.id === id),
    save: project => write([...list().filter(item => item.id !== project.id), project]),
    remove: id => write(list().filter(item => item.id !== id)),
  };
}

export function createMemoryStorage(): KeyValueStorage {
  const values = new Map<string, string>();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: key => void values.delete(key),
  };
}
