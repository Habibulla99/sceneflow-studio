import { openDB, type IDBPDatabase } from 'idb';
import type { ProjectRecord } from '../types';

const DB_NAME = 'sceneflow-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const ACTIVE_PROJECT_KEY = 'sceneflow_active_project_id';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('updatedAt', 'updatedAt');
        }
      },
    });
  }
  return dbPromise;
}

export async function saveProjectLocal(project: ProjectRecord): Promise<void> {
  const db = await getDb();
  const updated: ProjectRecord = {
    ...project,
    updatedAt: Date.now(),
  };
  await db.put(STORE_NAME, updated);
  localStorage.setItem(ACTIVE_PROJECT_KEY, updated.id);
}

export async function getProjectLocal(id: string): Promise<ProjectRecord | undefined> {
  const db = await getDb();
  return db.get(STORE_NAME, id);
}

export async function listProjectsLocal(): Promise<ProjectRecord[]> {
  const db = await getDb();
  const all = (await db.getAll(STORE_NAME)) as ProjectRecord[];
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteProjectLocal(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE_NAME, id);
  if (localStorage.getItem(ACTIVE_PROJECT_KEY) === id) {
    localStorage.removeItem(ACTIVE_PROJECT_KEY);
  }
}

export function getLastActiveProjectId(): string | null {
  return localStorage.getItem(ACTIVE_PROJECT_KEY);
}

export function setLastActiveProjectId(id: string): void {
  localStorage.setItem(ACTIVE_PROJECT_KEY, id);
}
