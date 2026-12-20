'use client';

import { useLinkStatus } from 'next/link';

export function Pending() {
  const { pending } = useLinkStatus();
  return pending && <span data-pending hidden />;
}
