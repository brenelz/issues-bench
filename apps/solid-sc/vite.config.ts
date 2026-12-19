import solid from '@solidjs/vite-plugin';
import { fileRoutes } from 'filesystem-routing/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    solid({
      start: { nodeServer: true },
      ssr: true,
      env: false,
      serverFunctions: { components: true },
      extensions: ['.jsx', '.tsx'],
    }),
    fileRoutes({ serverComponents: true, types: 'src/file-routes.d.ts' }),
  ],
  server: { port: 4102 },
  build: { target: 'esnext' },
});
