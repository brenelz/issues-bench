import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { getLabels } from '@issues/shared/data';
import { filterHref, type Filter } from '@issues/shared/filter';

export async function LabelList({ filter }: { filter: Filter }) {
  'use cache';
  cacheLife('issues');
  const labels = await getLabels();
  return (
    <ul className="labels">
      {labels.map((label) => (
        <li key={label.name}>
          <Link
            className={label.name === filter.label ? 'on' : undefined}
            href={filterHref(filter, { label: label.name === filter.label ? '' : label.name })}
          >
            <span className="dot" style={{ background: `#${label.color}` }} />
            <span>{label.name}</span>
            <span className="count">{label.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
