import { Errored, Loading } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { revalidate } from '@solidjs/router';

export default function Boundary(props: { loading: string; children: JSX.Element }) {
  return (
    <Errored
      fallback={(_, reset) => (
        <div class="notice" role="alert">
          <p>This didn’t load.</p>
          <button
            type="button"
            onClick={() => {
              revalidate();
              reset();
            }}
          >
            Try again
          </button>
        </div>
      )}
    >
      <Loading fallback={<p class="meta">{props.loading}</p>}>{props.children}</Loading>
    </Errored>
  );
}
