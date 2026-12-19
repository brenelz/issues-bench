import type { ReactNode } from 'react';

const ROWS = [62, 48, 71, 55, 80, 44, 66, 52, 74, 58];
const LABELS = [22, 26, 88];
const LINES = [96, 88, 93, 41, 90, 97, 64];

// Safari won't paint a page that is still loading until it has about 200 characters.
const PAINT_NOW = '\u200b'.repeat(256);

function Skeleton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div className="skeleton" aria-hidden="true">
        <span className="sr-only">{PAINT_NOW}</span>
        {children}
      </div>
    </div>
  );
}

function Bone({ width }: { width: number | string }) {
  return <span className="bone" style={{ width }} />;
}

export function LabelListSkeleton() {
  return (
    <Skeleton label="Loading labels…">
      <ul className="labels">
        {LABELS.map((width) => (
          <li key={width}>
            <span className="dot" />
            <Bone width={width} />
          </li>
        ))}
      </ul>
    </Skeleton>
  );
}

export function IssueListSkeleton() {
  return (
    <Skeleton label="Loading issues…">
      <div className="tabs">
        <Bone width={52} />
        <Bone width={58} />
        <Bone width={72} />
      </div>
      <ul className="issues">
        {ROWS.map((width) => (
          <li key={width}>
            <Bone width={`${width}%`} />
            <p className="meta">
              <Bone width={240} />
            </p>
          </li>
        ))}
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
        <p className="meta">
          <Bone width={280} />
        </p>
        <div className="prose">
          {LINES.map((width) => (
            <div key={width}>
              <Bone width={`${width}%`} />
            </div>
          ))}
        </div>
      </article>
    </Skeleton>
  );
}

export function CommentsSkeleton() {
  return (
    <Skeleton label="Loading comments…">
      <section>
        <h2 className="section">
          <Bone width={110} />
        </h2>
        <ul className="comments">
          {[92, 78].map((width) => (
            <li key={width}>
              <p className="meta">
                <Bone width={170} />
              </p>
              <div className="prose">
                <Bone width={`${width}%`} />
                <br />
                <Bone width={`${width / 2}%`} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Skeleton>
  );
}
