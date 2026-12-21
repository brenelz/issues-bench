import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { getIssues } from '@issues/shared/data';
import { pause } from '@issues/shared/delay';
import { filterHref, type Filter } from '@issues/shared/filter';
import { day, plural } from '@issues/shared/format';
import { Pending } from './pending';

const STATES = ['all', 'open', 'closed'] as const;

export async function IssueList({ filter, slow }: { filter: Filter; slow: boolean }) {
  'use cache';
  cacheLife('issues');
  await pause(slow);
  const { counts, issues, pages } = await getIssues(filter);
  return (
    <>
      <nav className="tabs">
        {STATES.map((state) => (
          <Link
            key={state}
            className={state === filter.state ? 'on' : undefined}
            href={filterHref(filter, { state })}
          >
            {`${counts[state]} ${state}`}
            <Pending />
          </Link>
        ))}
      </nav>
      <ul className="issues">
        {issues.map((issue) => (
          <li key={issue.number}>
            <Link className="title" prefetch={true} href={`/issues/${issue.number}`}>
              {issue.title}
            </Link>
            {issue.labels.map((label) => (
              <span key={label.name} className="label" style={{ borderColor: `#${label.color}` }}>
                {label.name}
              </span>
            ))}
            <p className="meta">
              <span className={`state ${issue.state}`}>{issue.state}</span>
              <span>
                {`#${issue.number} by ${issue.author} on ${day(issue.createdAt)} · ${plural(issue.commentCount, 'comment')}`}
              </span>
            </p>
          </li>
        ))}
      </ul>
      <nav className="pager">
        {filter.page > 1 && (
          <Link href={filterHref(filter, { page: filter.page - 1 })}>
            Previous
            <Pending />
          </Link>
        )}
        <span className="meta">{`Page ${filter.page} of ${pages}`}</span>
        {filter.page < pages && (
          <Link href={filterHref(filter, { page: filter.page + 1 })}>
            Next
            <Pending />
          </Link>
        )}
      </nav>
    </>
  );
}
