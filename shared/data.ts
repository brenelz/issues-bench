import { Marked } from 'marked';
import sanitize from 'sanitize-html';
import { filterQuery, type Filter } from './filter.ts';

export interface Label {
  name: string;
  color: string;
}

export interface LabelCount extends Label {
  count: number;
}

export interface IssueSummary {
  number: number;
  title: string;
  state: 'open' | 'closed';
  createdAt: string;
  author: string;
  labels: Label[];
  commentCount: number;
}

export interface IssueList {
  counts: { all: number; open: number; closed: number };
  total: number;
  pages: number;
  issues: IssueSummary[];
}

export interface Issue extends IssueSummary {
  url: string;
  html: string;
}

export interface Comment {
  id: string;
  author: string;
  createdAt: string;
  html: string;
}

const API = process.env.API_URL ?? 'http://127.0.0.1:4100';

async function get<T>(path: string): Promise<T> {
  const response = await fetch(API + path);
  if (!response.ok) throw new Error(`API answered ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

const marked = new Marked({ gfm: true });

// Remote images are dropped so their network time can't reach the measurements.
const render = (markdown: string) =>
  sanitize(marked.parse(markdown, { async: false }), {
    allowedTags: sanitize.defaults.allowedTags.concat('details', 'summary', 'del'),
  });

export const getIssues = (filter: Filter) => get<IssueList>(`/issues?${filterQuery(filter)}`);

export const getLabels = () => get<LabelCount[]>('/labels').then((all) => all.slice(0, 20));

export async function getIssue(number: number): Promise<Issue | null> {
  const issue = await get<(Omit<Issue, 'html'> & { body: string }) | null>(`/issues/${number}`);
  if (!issue) return null;
  const { body, ...rest } = issue;
  return { ...rest, html: render(body) };
}

export async function getComments(number: number): Promise<Comment[]> {
  const comments = await get<(Omit<Comment, 'html'> & { body: string })[] | null>(
    `/issues/${number}/comments`,
  );
  return (comments ?? []).map(({ body, ...rest }) => ({ ...rest, html: render(body) }));
}
