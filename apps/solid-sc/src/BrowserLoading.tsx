import { createEffect } from 'solid-js';
import { useIsRouting } from '@solidjs/router';

export default function BrowserLoading() {
  createEffect(useIsRouting(), (routing) => {
    if (!routing || !('navigation' in window)) return;
    const { promise, resolve } = Promise.withResolvers<void>();
    const hold = (event: NavigateEvent) => {
      if (event.canIntercept)
        event.intercept({ handler: () => promise, focusReset: 'manual', scroll: 'manual' });
    };
    // Rewriting the same entry gives the browser a navigation to show as loading.
    navigation.addEventListener('navigate', hold);
    history.replaceState(history.state, '');
    navigation.removeEventListener('navigate', hold);
    return resolve;
  });
  return null;
}
