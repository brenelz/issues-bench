import { getRequestEvent, isServer } from '@solidjs/web';
import { DELAY, isSlow, toggleSlow } from '@issues/shared/delay';

export default function SlowSwitch() {
  const slow = isSlow(
    isServer ? getRequestEvent()?.request.headers.get('cookie') : document.cookie,
  );
  return (
    <button
      class="switch"
      type="button"
      role="switch"
      aria-checked={slow ? 'true' : 'false'}
      onClick={toggleSlow}
    >
      {`Slow API (+${DELAY / 1000} s)`}
    </button>
  );
}
