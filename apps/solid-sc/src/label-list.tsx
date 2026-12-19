import { For } from 'solid-js';
import { respond } from '@solidjs/web';
import { query } from '@solidjs/router';
import { filterHref, parseFilter, type Filter } from '@issues/shared/filter';
import { cacheable, getLabels } from './server-cache';

export const labelList = query(async (input: Filter) => {
  'use server';
  const filter = parseFilter(input);
  const labels = await getLabels();
  return respond(
    () => (
      <ul class="labels">
        <For each={labels}>
          {(label) => (
            <li>
              <a
                class={label.name === filter.label ? 'on' : undefined}
                href={filterHref(filter, { label: label.name === filter.label ? '' : label.name })}
              >
                <span class="dot" style={{ background: `#${label.color}` }} />
                <span>{label.name}</span>
                <span class="count">{label.count}</span>
              </a>
            </li>
          )}
        </For>
      </ul>
    ),
    cacheable,
  );
}, 'labels');
