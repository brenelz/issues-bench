import { createMemo } from 'solid-js';
import { useSearchParams } from '@solidjs/router';
import { defineFileRoute } from '@solidjs/router/fs';
import { parseFilter } from '@issues/shared/filter';
import Boundary from '../Boundary';
import IssueList from '../IssueList';
import LabelList from '../LabelList';
import { getIssues, getLabels } from '../queries';
import SearchBox from '../SearchBox';
import { IssueListSkeleton, LabelListSkeleton } from '../Skeleton';

export const route = defineFileRoute('/', {
  preload: ({ location }) => {
    void getLabels();
    void getIssues(parseFilter(location.query));
  },
});

export default function Home() {
  const [search] = useSearchParams();
  const filter = createMemo(() => parseFilter(search));
  return (
    <>
      <h1>Issues</h1>
      <p class="meta">A snapshot of solidjs/solid</p>
      <div class="columns">
        <aside>
          <Boundary loading={<LabelListSkeleton />}>
            <LabelList filter={filter()} />
          </Boundary>
        </aside>
        <section>
          <SearchBox />
          <Boundary loading={<IssueListSkeleton />}>
            <IssueList filter={filter()} />
          </Boundary>
        </section>
      </div>
    </>
  );
}
