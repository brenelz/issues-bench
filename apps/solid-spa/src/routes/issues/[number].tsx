import { createMemo, For, Loading, Show } from 'solid-js';
import type { RouteProps } from '@solidjs/router';
import { defineFileRoute } from '@solidjs/router/fs';
import { day, plural } from '@issues/shared/format';
import { getComments, getIssue } from '../../queries';
import { CommentsSkeleton } from '../../Skeleton';

export const route = defineFileRoute('/issues/:number', {
  matchFilters: { number: /^[1-9]\d{0,8}$/ },
  preload: ({ params }) => {
    void getIssue(params.number);
    void getComments(params.number);
  },
});

export default function Issue(props: RouteProps<typeof route>) {
  const issue = createMemo(() => getIssue(props.params.number));
  return (
    <>
      <Show when={issue()} fallback={<h1>No such issue</h1>}>
        {(issue) => (
          <article>
            <h1>{issue().title}</h1>
            <p class="meta">
              <span class={`state ${issue().state}`}>{issue().state}</span>
              <span>{`#${issue().number} by ${issue().author} on ${day(issue().createdAt)} · `}</span>
              <a href={issue().url}>View on GitHub</a>
            </p>
            <div class="prose" innerHTML={issue().html} />
          </article>
        )}
      </Show>
      <Loading fallback={<CommentsSkeleton />}>
        <Comments number={props.params.number} />
      </Loading>
    </>
  );
}

function Comments(props: { number: string }) {
  const comments = createMemo(() => getComments(props.number));
  return (
    <section>
      <h2 class="section">{plural(comments().length, 'comment')}</h2>
      <ul class="comments">
        <For each={comments()}>
          {(comment) => (
            <li>
              <p class="meta">{`${comment.author} on ${day(comment.createdAt)}`}</p>
              <div class="prose" innerHTML={comment.html} />
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}
