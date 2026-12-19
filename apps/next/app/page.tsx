import { Suspense } from 'react';
import { parseFilter } from '@issues/shared/filter';
import { IssueList } from './issue-list';
import { LabelList } from './label-list';
import { SearchBox } from './search-box';
import { IssueListSkeleton, LabelListSkeleton } from './skeleton';
import { slowApi } from './slow';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  const input = Promise.all([searchParams.then(parseFilter), slowApi()]);
  return (
    <>
      <h1>Issues</h1>
      <p className="meta">A snapshot of solidjs/solid</p>
      <div className="columns">
        <aside>
          <Suspense fallback={<LabelListSkeleton />}>
            {input.then(([filter, slow]) => (
              <LabelList filter={filter} slow={slow} />
            ))}
          </Suspense>
        </aside>
        <section>
          <Suspense fallback={<input className="search" placeholder="Search titles" disabled />}>
            <SearchBox />
          </Suspense>
          <Suspense fallback={<IssueListSkeleton />}>
            {input.then(([filter, slow]) => (
              <IssueList filter={filter} slow={slow} />
            ))}
          </Suspense>
        </section>
      </div>
    </>
  );
}
