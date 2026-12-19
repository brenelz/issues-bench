import { Show } from 'solid-js';
import '@issues/shared/styles.css';
import Boundary from './Boundary';
import { Router } from './router';
import { IssueSkeleton } from './Skeleton';
import SlowSwitch from './SlowSwitch';

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <header class="top">
            <a class="brand" href="/">
              Solid issues
            </a>
            <SlowSwitch />
            <span class="framework">Solid SPA</span>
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
