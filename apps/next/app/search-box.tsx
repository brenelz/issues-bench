'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { startTransition } from 'react';
import { filterHref, parseFilter } from '@issues/shared/filter';

export function SearchBox() {
  const router = useRouter();
  const filter = parseFilter(Object.fromEntries(useSearchParams()));
  return (
    <input
      className="search"
      type="search"
      placeholder="Search titles"
      aria-label="Search titles"
      defaultValue={filter.q}
      onChange={(event) => {
        const q = event.currentTarget.value;
        startTransition(() => router.replace(filterHref(filter, { q }), { scroll: false }));
      }}
    />
  );
}
