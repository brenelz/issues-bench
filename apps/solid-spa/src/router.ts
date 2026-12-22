import { createRouter, intentPreload, viewportPreload } from '@solidjs/router';
import { fileRoutes } from '@solidjs/router/fs';
import { pageRoutes } from 'virtual:file-routes';

export const Router = createRouter({
  routes: fileRoutes(pageRoutes),
  preloadLinks: [viewportPreload({ data: true }), intentPreload()],
});

export const { paths } = Router;
