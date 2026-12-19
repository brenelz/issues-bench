import { createMemo, For } from 'solid-js';
import { filterHref, type Filter } from '@issues/shared/filter';
import { getLabels } from './queries';

export default function LabelList(props: { filter: Filter }) {
  const labels = createMemo(() => getLabels());
  return (
    <ul class="labels">
      <For each={labels()}>
        {(label) => (
          <li>
            <a
              class={label.name === props.filter.label ? 'on' : undefined}
              href={filterHref(props.filter, {
                label: label.name === props.filter.label ? '' : label.name,
              })}
            >
              <span class="dot" style={{ background: `#${label.color}` }} />
              <span>{label.name}</span>
              <span class="count">{label.count}</span>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
