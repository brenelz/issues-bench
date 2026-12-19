import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="meta">
        <Link href="/">Back to all issues</Link>
      </p>
    </>
  );
}
