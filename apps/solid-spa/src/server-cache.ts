import { getRequestEvent } from '@solidjs/web';
import { LIFE } from '@issues/shared/cache';
import * as data from '@issues/shared/data';
import { isSlow, pause } from '@issues/shared/delay';

const delayed =
  <A extends unknown[], T>(load: (...args: A) => Promise<T>) =>
  async (...args: A) => {
    await pause(isSlow(getRequestEvent()?.request.headers.get('cookie')));
    return load(...args);
  };

export const getIssues = delayed(data.getIssues);
export const getLabels = delayed(data.getLabels);
export const getIssue = delayed(data.getIssue);
export const getComments = delayed(data.getComments);

export const cacheable = {
  headers: { 'cache-control': `public, max-age=${LIFE.stale}`, vary: 'Cookie' },
};
