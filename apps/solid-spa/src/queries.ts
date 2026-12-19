import { respond } from '@solidjs/web';
import { query } from '@solidjs/router';
import { parseFilter, parseIssueNumber, type Filter } from '@issues/shared/filter';
import * as data from './server-cache';

function checkNumber(input: string): number {
  const number = parseIssueNumber(input);
  if (number === null) throw new Error('Invalid issue number');
  return number;
}

export const getLabels = query(async () => {
  'use server';
  return respond(await data.getLabels(), data.cacheable);
}, 'labels');

export const getIssues = query(async (input: Filter) => {
  'use server';
  return respond(await data.getIssues(parseFilter(input)), data.cacheable);
}, 'issues');

export const getIssue = query(async (number: string) => {
  'use server';
  return respond(await data.getIssue(checkNumber(number)), data.cacheable);
}, 'issue');

export const getComments = query(async (number: string) => {
  'use server';
  return data.getComments(checkNumber(number));
}, 'comments');
