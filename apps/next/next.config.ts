import type { NextConfig } from 'next';

const config: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: { issues: { stale: 300, revalidate: 300, expire: 3600 } },
  compress: false,
  transpilePackages: ['@issues/shared'],
};

export default config;
