import { createMemo, For, Show } from 'solid-js';
import { filterHref, type Filter } from '@issues/shared/filter';
import { day, plural } from '@issues/shared/format';
import { getIssues } from './queries';
import { paths } from './router';

const STATES = ['all', 'open', 'closed'] as const;

export default function IssueList(props: { filter: Filter }) {
  const list = createMemo(() => getIssues(props.filter));
  return (
    <>
      <nav class="tabs">
        <For each={STATES}>
          {(state) => (
            <a
              class={state === props.filter.state ? 'on' : undefined}
              href={filterHref(props.filter, { state })}
            >
              {`${list().counts[state]} ${state}`}
            </a>
          )}
        </For>
      </nav>
      <ul class="issues">
        <For each={list().issues}>
          {(issue) => (
            <li>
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
        <Show when={props.filter.page > 1}>
          <a href={filterHref(props.filter, { page: props.filter.page - 1 })}>Previous</a>
        </Show>
        <span class="meta">{`Page ${props.filter.page} of ${list().pages}`}</span>
        <Show when={props.filter.page < list().pages}>
          <a href={filterHref(props.filter, { page: props.filter.page + 1 })}>Next</a>
        </Show>
      </nav>
    </>
  );
}
