import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getComments, getIssue } from '@issues/shared/data';
import { pause } from '@issues/shared/delay';
import { parseIssueNumber } from '@issues/shared/filter';
import { day, plural } from '@issues/shared/format';
import { CommentsSkeleton, IssueSkeleton } from '../../skeleton';
import { slowApi } from '../../slow';

export default function IssuePage({ params }: { params: Promise<{ number: string }> }) {
  return (
    <Suspense fallback={<IssueSkeleton />}>
      {Promise.all([params, slowApi()]).then(([params, slow]) => {
        const number = parseIssueNumber(params.number);
        if (number === null) notFound();
        return (
          <>
            <IssueBody number={number} slow={slow} />
            <Suspense fallback={<CommentsSkeleton />}>
              <Comments number={number} slow={slow} />
            </Suspense>
          </>
        );
      })}
    </Suspense>
  );
}

async function IssueBody({ number, slow }: { number: number; slow: boolean }) {
  'use cache';
  cacheLife('issues');
  await pause(slow);
  const issue = await getIssue(number);
  if (!issue) return <h1>No such issue</h1>;
  return (
    <article>
      <h1>{issue.title}</h1>
      <p className="meta">
        <span className={`state ${issue.state}`}>{issue.state}</span>
        <span>{`#${issue.number} by ${issue.author} on ${day(issue.createdAt)} · `}</span>
        <a href={issue.url}>View on GitHub</a>
      </p>
      <div className="prose" dangerouslySetInnerHTML={{ __html: issue.html }} />
    </article>
  );
}

async function Comments({ number, slow }: { number: number; slow: boolean }) {
  await pause(slow);
  const comments = await getComments(number);
  return (
    <section>
      <h2 className="section">{plural(comments.length, 'comment')}</h2>
      <ul className="comments">
        {comments.map((comment) => (
          <li key={comment.id}>
            <p className="meta">{`${comment.author} on ${day(comment.createdAt)}`}</p>
            <div className="prose" dangerouslySetInnerHTML={{ __html: comment.html }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
