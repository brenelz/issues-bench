import { createRouter, intentPreload, pendingLinks, viewportPreload } from '@solidjs/router';
import { fileRoutes } from '@solidjs/router/fs';
import { pageRoutes } from 'virtual:file-routes';

export const Router = createRouter({
  routes: fileRoutes(pageRoutes),
  preloadLinks: [viewportPreload({ data: true }), intentPreload()],
  links: pendingLinks,
});

export const { paths } = Router;
