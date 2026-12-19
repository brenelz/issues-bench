import { dynamicComponent } from '@solidjs/web';
import { useSearchParams } from '@solidjs/router';
import { defineFileRoute } from '@solidjs/router/fs';
import { parseFilter } from '@issues/shared/filter';
import Boundary from '../Boundary';
import { issueList } from '../issue-list';
import { labelList } from '../label-list';
import SearchBox from '../SearchBox';
import { IssueListSkeleton, LabelListSkeleton } from '../Skeleton';

export const route = defineFileRoute('/', {
  preload: ({ location }) => {
    const filter = parseFilter(location.query);
    void labelList(filter);
    void issueList(filter);
  },
});

export default function Home() {
  const [search] = useSearchParams();
  const Labels = dynamicComponent(() => labelList(parseFilter(search)));
  const Issues = dynamicComponent(() => issueList(parseFilter(search)));
  return (
    <>
      <h1>Issues</h1>
      <p class="meta">A snapshot of solidjs/solid</p>
      <div class="columns">
        <aside>
          <Boundary loading={<LabelListSkeleton />}>
            <Labels />
          </Boundary>
        </aside>
        <section>
          <SearchBox />
          <Boundary loading={<IssueListSkeleton />}>
            <Issues />
          </Boundary>
        </section>
      </div>
    </>
  );
}
