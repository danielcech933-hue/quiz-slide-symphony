import { describe, expect, it } from 'vitest';
import {
  addSlide,
  createProject,
  duplicateSlide,
  moveSlide,
  removeSlide,
  renameProject,
  setAnswer,
  updateSlide,
} from '@/lib/studio/model';
import {
  createMemoryStorage,
  createProjectRepository,
  STORAGE_KEY,
  StorageWriteError,
  type KeyValueStorage,
} from '@/lib/studio/storage';

describe('Slide Studio project model', () => {
  it('creates projects with the correct starter slides for each type', () => {
    expect(createProject({ name: 'Prezentace', type: 'presentation' }).slides.map(s => s.kind))
      .toEqual(['title', 'text', 'ending']);
    expect(createProject({ name: 'Kvíz', type: 'quiz' }).slides.map(s => s.kind))
      .toEqual(['title', 'question', 'countdown', 'ending']);
    expect(createProject({ name: 'Show', type: 'show' }).slides.map(s => s.kind))
      .toEqual(['title', 'text', 'question', 'countdown', 'ending']);
    expect(createProject({ name: 'Prázdný', type: 'blank' }).slides).toEqual([]);
  });

  it('normalizes names and refuses an empty project name', () => {
    expect(createProject({ name: '  Můj   kvíz  ', type: 'blank' }).name).toBe('Můj kvíz');
    expect(() => createProject({ name: '   ', type: 'blank' })).toThrow('Název projektu nesmí být prázdný.');
    const project = createProject({ name: 'Starý název', type: 'blank' });
    expect(renameProject(project, ' Nový   název ').name).toBe('Nový název');
    expect(renameProject(project, '   ')).toBe(project);
  });

  it('adds, duplicates, reorders, edits and removes individual slides', () => {
    let project = createProject({ name: 'Operace se snímky', type: 'blank' });
    project = addSlide(project, 'title');
    project = addSlide(project, 'question');
    const originalIds = project.slides.map(slide => slide.id);
    project = duplicateSlide(project, originalIds[1]!);
    expect(project.slides).toHaveLength(3);
    expect(project.slides[2]!.id).not.toBe(originalIds[1]);
    expect(project.slides[2]!.answers).toEqual(project.slides[1]!.answers);

    project = moveSlide(project, 0, 2);
    expect(project.slides.map(slide => slide.kind)).toEqual(['question', 'question', 'title']);
    const questionId = project.slides[0]!.id;
    project = updateSlide(project, questionId, { correctAnswer: 99, fontScale: 9 });
    expect(project.slides[0]!.correctAnswer).toBe(3);
    expect(project.slides[0]!.fontScale).toBe(1.8);
    expect(setAnswer(project.slides[0]!.answers, 2, 'Správná volba')[2]).toBe('Správná volba');

    project = removeSlide(project, questionId);
    expect(project.slides).toHaveLength(2);
    expect(project.slides[0]!.id).not.toBe(questionId);
    expect(removeSlide(project, 'neexistuje')).toBe(project);
  });
});

describe('Slide Studio project storage', () => {
  it('saves projects and reloads them through a new repository instance', () => {
    const storage = createMemoryStorage();
    const first = createProjectRepository(storage);
    const project = createProject({ name: 'Uložený kvíz', type: 'quiz' });

    first.save(project);

    const afterReload = createProjectRepository(storage);
    expect(afterReload.get(project.id)).toEqual(project);
    expect(afterReload.list()).toHaveLength(1);
    expect(storage.getItem(STORAGE_KEY)).toContain('Uložený kvíz');

    afterReload.remove(project.id);
    expect(createProjectRepository(storage).list()).toEqual([]);
  });

  it('ignores malformed storage and invalid stored project records', () => {
    const storage = createMemoryStorage();
    const repository = createProjectRepository(storage);
    storage.setItem(STORAGE_KEY, '{not json');
    expect(repository.list()).toEqual([]);

    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, projects: [{ id: 'broken' }] }));
    expect(repository.list()).toEqual([]);
  });

  it('reports a clear write error when browser storage is unavailable or full', () => {
    const blocked: KeyValueStorage = {
      getItem: () => null,
      setItem: () => { throw new Error('QuotaExceededError'); },
      removeItem: () => undefined,
    };
    const repository = createProjectRepository(blocked);
    expect(() => repository.save(createProject({ name: 'Neuložitelný', type: 'blank' })))
      .toThrow(StorageWriteError);
  });
});
