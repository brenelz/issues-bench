export const LIFE = { stale: 300, revalidate: 300, expire: 3600 };

interface Entry {
  value: Promise<unknown>;
  at: number;
  refreshing: boolean;
}

const MAX_ENTRIES = 1000;

// Solid has no built-in data cache, so this stands in for `use cache` with the same lifetimes.
export function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  const entries = new Map<string, Entry>();

  const load = (key: string, args: A): Promise<R> => {
    const value = fn(...args);
    const entry: Entry = { value, at: Date.now(), refreshing: false };
    entries.delete(key);
    entries.set(key, entry);
    if (entries.size > MAX_ENTRIES) entries.delete(entries.keys().next().value!);
    value.catch(() => entries.get(key) === entry && entries.delete(key));
    return value;
  };

  return (...args: A): Promise<R> => {
    const key = JSON.stringify(args);
    const hit = entries.get(key);
    const age = hit ? (Date.now() - hit.at) / 1000 : Infinity;
    if (!hit || age > LIFE.expire) return load(key, args);
    if (age > LIFE.revalidate && !hit.refreshing) {
      hit.refreshing = true;
      fn(...args).then(
        (value) =>
          entries.set(key, { value: Promise.resolve(value), at: Date.now(), refreshing: false }),
        () => (hit.refreshing = false),
      );
    }
    return hit.value as Promise<R>;
  };
}
