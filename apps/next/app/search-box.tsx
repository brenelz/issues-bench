'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { filterHref, parseFilter } from '@issues/shared/filter';

export function SearchBox() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const filter = parseFilter(Object.fromEntries(useSearchParams()));
  return (
    <input
      className="search"
      data-pending={pending || undefined}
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
