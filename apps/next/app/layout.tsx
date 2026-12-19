import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import '@issues/shared/styles.css';

export const metadata: Metadata = { title: 'Solid issues', icons: { icon: 'data:,' } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link className="brand" href="/">
            Solid issues
          </Link>
          <span className="framework">Next.js</span>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
