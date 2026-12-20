import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { getLabels } from '@issues/shared/data';
import { pause } from '@issues/shared/delay';
import { filterHref, type Filter } from '@issues/shared/filter';
import { Pending } from './pending';

export async function LabelList({ filter, slow }: { filter: Filter; slow: boolean }) {
  'use cache';
  cacheLife('issues');
  await pause(slow);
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
            <Pending />
          </Link>
        </li>
      ))}
    </ul>
  );
}
