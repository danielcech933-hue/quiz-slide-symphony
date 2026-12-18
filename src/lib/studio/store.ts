import { useSyncExternalStore } from 'react';
import { useHydrated } from '@tanstack/react-router';
import type { StudioProject } from './model';
import { STORAGE_KEY, createMemoryStorage, createProjectRepository, sortByRecent, type KeyValueStorage, type ProjectRepository } from './storage';

/** Browser-side project library: one cached list shared by dashboard, editor and player. */
const EMPTY: StudioProject[] = [];
const listeners = new Set<() => void>();
let repository: ProjectRepository | null = null;
let cache: StudioProject[] | null = null;
let persistent = true;

function browserStorage(): KeyValueStorage {
  try {
    const storage = window.localStorage;
    storage.getItem(STORAGE_KEY);
    return storage;
  } catch {
    persistent = false;
    return createMemoryStorage();
  }
}

function getRepository(): ProjectRepository {
  repository ??= createProjectRepository(browserStorage());
  return repository;
}

function emit() {
  listeners.forEach(listener => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  cache = null;
  emit();
}

function getSnapshot(): StudioProject[] {
  cache ??= getRepository().list();
  return cache;
}

export const projectStore = {
  subscribe(listener: () => void) {
    if (listeners.size === 0) window.addEventListener('storage', onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener('storage', onStorage);
    };
  },
  getSnapshot,
  getServerSnapshot: () => EMPTY,
  /** Keeps the change on screen even when writing fails, then rethrows so the UI can warn. */
  save(project: StudioProject) {
    const previous = getSnapshot();
    cache = sortByRecent([...previous.filter(item => item.id !== project.id), project]);
    emit();
    try {
      getRepository().save(project);
    } catch (error) {
      cache = previous;
      emit();
      throw error;
    }
  },
  remove(id: string) {
    const previous = getSnapshot();
    cache = previous.filter(item => item.id !== id);
    emit();
    try {
      getRepository().remove(id);
    } catch (error) {
      cache = previous;
      emit();
      throw error;
    }
  },
  /** False when the browser blocks storage and projects live only until the tab closes. */
  isPersistent() {
    getRepository();
    return persistent;
  },
};

export function useProjects(): { projects: StudioProject[]; ready: boolean } {
  const ready = useHydrated();
  const projects = useSyncExternalStore(projectStore.subscribe, projectStore.getSnapshot, projectStore.getServerSnapshot);
  return { projects, ready };
}
