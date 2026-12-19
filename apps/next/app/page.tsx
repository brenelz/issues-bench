import { Suspense } from 'react';
import { parseFilter } from '@issues/shared/filter';
import { IssueList } from './issue-list';
import { LabelList } from './label-list';
import { SearchBox } from './search-box';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  const filter = searchParams.then(parseFilter);
  return (
    <>
      <h1>Issues</h1>
      <p className="meta">A snapshot of solidjs/solid</p>
      <div className="columns">
        <aside>
          <Suspense fallback={<p className="meta">Loading labels…</p>}>
            {filter.then((f) => (
              <LabelList filter={f} />
            ))}
          </Suspense>
        </aside>
        <section>
          <Suspense fallback={<input className="search" disabled />}>
            <SearchBox />
          </Suspense>
          <Suspense fallback={<p className="meta">Loading issues…</p>}>
            {filter.then((f) => (
              <IssueList filter={f} />
            ))}
          </Suspense>
        </section>
      </div>
    </>
  );
}
