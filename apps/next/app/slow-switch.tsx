'use client';

import { useSyncExternalStore } from 'react';
import { DELAY, isSlow, toggleSlow } from '@issues/shared/delay';

const subscribe = () => () => {};

export function SlowSwitch() {
  const slow = useSyncExternalStore(
    subscribe,
    () => isSlow(document.cookie),
    () => false,
  );
  return (
    <button className="switch" type="button" role="switch" aria-checked={slow} onClick={toggleSlow}>
      {`Slow API (+${DELAY / 1000} s)`}
    </button>
  );
}
