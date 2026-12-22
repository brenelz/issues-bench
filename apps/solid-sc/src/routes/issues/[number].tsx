import { createMemo, For, Loading, Show } from 'solid-js';
import { respond } from '@solidjs/web';
import type { ServerRouteArgs } from '@solidjs/router';
import { defineFileRoute } from '@solidjs/router/fs';
import { parseIssueNumber } from '@issues/shared/filter';
import { day, plural } from '@issues/shared/format';
import type { Comment } from '@issues/shared/data';
import { cacheable, getComments, getIssue } from '../../server-cache';
import { CommentsSkeleton } from '../../Skeleton';

export const route = defineFileRoute('/issues/:number', {
  matchFilters: { number: /^[1-9]\d{0,8}$/ },
});

export default async function Issue({ params }: ServerRouteArgs<typeof route>) {
  'use server';
  const number = parseIssueNumber(params.number);
  if (number === null) throw new Error('Invalid issue number');
  const comments = getComments(number);
  comments.catch(() => {});
  const issue = await getIssue(number);
  return respond(
    () => (
      <>
        <Show when={issue} fallback={<h1>No such issue</h1>}>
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
          <Comments source={comments} />
        </Loading>
      </>
    ),
    cacheable,
  );
}

function Comments(props: { source: Promise<Comment[]> }) {
  const comments = createMemo(() => props.source);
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
