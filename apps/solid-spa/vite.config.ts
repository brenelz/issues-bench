import solid from '@solidjs/vite-plugin';
import { fileRoutes } from 'filesystem-routing/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    solid({
      start: { nodeServer: true },
      ssr: true,
      env: false,
      serverFunctions: true,
      extensions: ['.jsx', '.tsx'],
    }),
    fileRoutes({ types: 'src/file-routes.d.ts' }),
  ],
  server: { port: 4103 },
  build: { target: 'esnext' },
});
