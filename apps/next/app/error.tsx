'use client';

export default function ErrorNotice({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="notice" role="alert">
      <p>This didn’t load.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
