import '@issues/shared/styles.css';
import Boundary from './Boundary';
import { Router } from './router';

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <header class="top">
            <a class="brand" href="/">
              Solid issues
            </a>
            <span class="framework">Solid SPA</span>
          </header>
          <main>
            <Boundary loading="Loading…">{props.children}</Boundary>
          </main>
        </>
      )}
    </Router>
  );
}
