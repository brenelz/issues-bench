import { Show } from 'solid-js';
import '@issues/shared/styles.css';
import Boundary from './Boundary';
import BrowserLoading from './BrowserLoading';
import { Router } from './router';
import { IssueSkeleton } from './Skeleton';
import SlowSwitch from './SlowSwitch';

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <BrowserLoading />
          <header class="top">
            <a class="brand" href="/">
              Solid issues
            </a>
            <SlowSwitch />
            <span class="framework">Solid</span>
          </header>
          <main>
            <Boundary
              loading={
                <Show
                  when={props.location.pathname.startsWith('/issues/')}
                  fallback={<p class="meta">Loading…</p>}
                >
                  <IssueSkeleton />
                </Show>
              }
            >
              {props.children}
            </Boundary>
          </main>
        </>
      )}
    </Router>
  );
}
