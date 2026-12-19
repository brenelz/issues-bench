import { LIFE } from '@issues/shared/cache';

export { getComments, getIssue, getIssues, getLabels } from '@issues/shared/data';

export const cacheable = { headers: { 'cache-control': `public, max-age=${LIFE.stale}` } };
