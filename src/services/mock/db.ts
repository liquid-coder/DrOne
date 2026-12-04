/**
 * Tiny localStorage "database" for the Round 1 prototype, so a request made
 * on the patient screen shows up in the pharmacy / admin console.
 * Not a backend: everything lives in the visitor's own browser.
 */

const PREFIX = "shasthosheba:v1:";

interface Entity {
  id: string;
}

export interface Collection<T extends Entity> {
  all(): T[];
  find(id: string): T | undefined;
  insert(item: T): T;
  update(id: string, patch: Partial<T>): T;
  replaceAll(items: T[]): void;
}

const isBrowser = () => typeof window !== "undefined";

export function collection<T extends Entity>(name: string, seed: () => T[]): Collection<T> {
  const key = PREFIX + name;

  const read = (): T[] => {
    if (!isBrowser()) return seed();
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        return JSON.parse(raw) as T[];
      } catch {
        /* corrupted value: fall back to seed */
      }
    }
    const initial = seed();
    window.localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  };

  const write = (items: T[]) => {
    if (isBrowser()) window.localStorage.setItem(key, JSON.stringify(items));
  };

  return {
    all: read,
    find: (id) => read().find((x) => x.id === id),
    insert(item) {
      write([item, ...read()]);
      return item;
    },
    update(id, patch) {
      const items = read();
      const index = items.findIndex((x) => x.id === id);
      if (index === -1) throw new Error(`${name}: ${id} not found`);
      const next = { ...items[index], ...patch };
      items[index] = next;
      write(items);
      return next;
    },
    replaceAll: write,
  };
}

export function clearAll(): void {
  if (!isBrowser()) return;
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => window.localStorage.removeItem(k));
}

/** Simulated network latency so loading states are visible in the demo. */
export function simulate<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));
}

export const newId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
