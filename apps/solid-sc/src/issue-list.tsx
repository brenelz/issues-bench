import { For, Show } from 'solid-js';
import { respond } from '@solidjs/web';
import { query } from '@solidjs/router';
import { filterHref, parseFilter, type Filter } from '@issues/shared/filter';
import { day, plural } from '@issues/shared/format';
import { paths } from './router';
import { cacheable, getIssues } from './server-cache';

const STATES = ['all', 'open', 'closed'] as const;

export const issueList = query(async (input: Filter) => {
  'use server';
  const filter = parseFilter(input);
  const { counts, issues, pages } = await getIssues(filter);
  return respond(
    () => (
      <>
        <nav class="tabs">
          <For each={STATES}>
            {(state) => (
              <a
                class={state === filter.state ? 'on' : undefined}
                href={filterHref(filter, { state })}
              >
                {`${counts[state]} ${state}`}
              </a>
            )}
          </For>
        </nav>
        <ul class="issues">
          <For each={issues}>
            {(issue) => (
              <li $key={issue.number}>
                <a class="title" preload="viewport" href={`${paths.issues(issue.number)}`}>
                  {issue.title}
                </a>
                <For each={issue.labels}>
                  {(label) => (
                    <span class="label" style={{ 'border-color': `#${label.color}` }}>
                      {label.name}
                    </span>
                  )}
                </For>
                <p class="meta">
                  <span class={`state ${issue.state}`}>{issue.state}</span>
                  <span>
                    {`#${issue.number} by ${issue.author} on ${day(issue.createdAt)} · ${plural(issue.commentCount, 'comment')}`}
                  </span>
                </p>
              </li>
            )}
          </For>
        </ul>
        <nav class="pager">
          <Show when={filter.page > 1}>
            <a href={filterHref(filter, { page: filter.page - 1 })}>Previous</a>
          </Show>
          <span class="meta">{`Page ${filter.page} of ${pages}`}</span>
          <Show when={filter.page < pages}>
            <a href={filterHref(filter, { page: filter.page + 1 })}>Next</a>
          </Show>
        </nav>
      </>
    ),
    cacheable,
  );
}, 'issues');
