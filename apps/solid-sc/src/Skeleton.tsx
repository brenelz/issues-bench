import { For } from 'solid-js';
import type { JSX } from '@solidjs/web';

const ROWS = [62, 48, 71, 55, 80, 44, 66, 52, 74, 58];
const LABELS = [22, 26, 88];
const LINES = [96, 88, 93, 41, 90, 97, 64];

// Safari won't paint a page that is still loading until it has about 200 characters.
const PAINT_NOW = '\u200b'.repeat(256);

function Skeleton(props: { label: string; children: JSX.Element }) {
  return (
    <div role="status">
      <span class="sr-only">{props.label}</span>
      <div class="skeleton" aria-hidden="true">
        <span class="sr-only">{PAINT_NOW}</span>
        {props.children}
      </div>
    </div>
  );
}

function Bone(props: { width: string }) {
  return <span class="bone" style={{ width: props.width }} />;
}

export function LabelListSkeleton() {
  return (
    <Skeleton label="Loading labels…">
      <ul class="labels">
        <For each={LABELS}>
          {(width) => (
            <li>
              <span class="dot" />
              <Bone width={`${width}px`} />
            </li>
          )}
        </For>
      </ul>
    </Skeleton>
  );
}

export function IssueListSkeleton() {
  return (
    <Skeleton label="Loading issues…">
      <div class="tabs">
        <Bone width="52px" />
        <Bone width="58px" />
        <Bone width="72px" />
      </div>
      <ul class="issues">
        <For each={ROWS}>
          {(width) => (
            <li>
              <Bone width={`${width}%`} />
              <p class="meta">
                <Bone width="240px" />
              </p>
            </li>
          )}
        </For>
      </ul>
    </Skeleton>
  );
}

export function IssueSkeleton() {
  return (
    <Skeleton label="Loading issue…">
      <article>
        <h1>
          <Bone width="70%" />
        </h1>
        <p class="meta">
          <Bone width="280px" />
        </p>
        <div class="prose">
          <For each={LINES}>
            {(width) => (
              <div>
                <Bone width={`${width}%`} />
              </div>
            )}
          </For>
        </div>
      </article>
    </Skeleton>
  );
}

export function CommentsSkeleton() {
  return (
    <Skeleton label="Loading comments…">
      <section>
        <h2 class="section">
          <Bone width="110px" />
        </h2>
        <ul class="comments">
          <For each={[92, 78]}>
            {(width) => (
              <li>
                <p class="meta">
                  <Bone width="170px" />
                </p>
                <div class="prose">
                  <Bone width={`${width}%`} />
                  <br />
                  <Bone width={`${width / 2}%`} />
                </div>
              </li>
            )}
          </For>
        </ul>
      </section>
    </Skeleton>
  );
}
