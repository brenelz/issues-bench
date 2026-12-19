export interface Filter {
  state: 'all' | 'open' | 'closed';
  label: string;
  q: string;
  page: number;
  per: number;
}

const DEFAULTS: Filter = { state: 'all', label: '', q: '', page: 1, per: 25 };
const MAX_TEXT = 100;

const clamp = (text: string, max: number, fallback: number) =>
  Math.min(max, Math.max(1, Math.floor(Number(text)) || fallback));

// Takes untrusted input: URL params, or the arguments of a server function call.
export function parseFilter(input: unknown): Filter {
  const params = Object(input) as Record<string, unknown>;
  const text = (key: string) => {
    const value = [params[key]].flat()[0];
    return typeof value === 'string' || typeof value === 'number'
      ? String(value).slice(0, MAX_TEXT)
      : '';
  };
  const state = text('state');
  return {
    state: state === 'open' || state === 'closed' ? state : 'all',
    label: text('label'),
    q: text('q').trim(),
    page: clamp(text('page'), 1000, 1),
    per: clamp(text('per'), 500, 25),
  };
}

export function filterQuery(filter: Filter): string {
  const params = new URLSearchParams();
  for (const key of ['state', 'label', 'q', 'page', 'per'] as const)
    if (filter[key] !== DEFAULTS[key]) params.set(key, String(filter[key]));
  return params.toString();
}

export function filterHref(filter: Filter, change: Partial<Filter> = {}): string {
  const query = filterQuery({ ...filter, page: 1, ...change });
  return query ? `/?${query}` : '/';
}

export function parseIssueNumber(input: unknown): number | null {
  return /^[1-9]\d{0,8}$/.test(String(input)) ? Number(input) : null;
}
