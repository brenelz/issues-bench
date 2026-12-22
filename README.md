# issues-bench

One GitHub issues browser built three times: Next.js with Cache Components, Solid with server components, and a Solid SPA that is server-rendered and hydrated. All three render the same markup from the same data, so their bundle size and response times can be compared.

## Live sites

- Next: https://issues-bench-next.vercel.app
- Solid server components: https://issues-bench-solid-sc.vercel.app

Both read from a deployed copy of `api/`. The Solid SPA isn't deployed.

## Run it

Needs Node 24, pnpm 12 and a Playwright Chromium headless shell. Set `CHROME_PATH` if the shell isn't in Playwright's macOS cache.

```bash
pnpm install
pnpm build
pnpm serve
pnpm bench
node bench/parity.mjs
```

- `pnpm serve` starts everything for browsing. Next is on port 4111, Solid server components on 4112 and the Solid SPA on 4113, all reachable from the local network.
- `pnpm bench` writes `bench/results/latest.json` and `latest.md`. It uses ports 4700 to 4713, so it can run beside `pnpm serve`, but use of those servers adds noise. `ROUNDS=3` gives a quick run; the default is 15. `ONLY=navigate,navigateSlow` reruns just those stages and keeps the other results.
- `bench/parity.mjs` compares the rendered pages element by element across ten URLs and five interactions, then checks that each app recovers from a failed request. Run it after any change to either app.
- `pnpm snapshot` refreshes the data with `gh`.

## Deploy to Vercel

`pnpm build:vercel` packages `api/` and `apps/solid-sc` into `.vercel/output` folders. Run `vercel deploy --prebuilt --prod` in each. Vercel builds Next itself: deploy from the repo root to a project whose root directory is `apps/next`. Both sites need `API_URL` set to the deployed API.

## Layout

| Path | Contents |
| --- | --- |
| `api/` | A snapshot of 500 solidjs/solid issues and a small server. `API_SLOW_MS` adds a delay to comments and `API_FAST_MS` to everything else; both default to 0 |
| `shared/` | Data access, markdown rendering, URL filters, CSS and an in-memory cache for Solid, currently unused |
| `apps/next` | Next 16.5.3, React 19.3.1, `cacheComponents` and `partialPrefetching` on |
| `apps/solid-sc` | Solid 2.0.5, router 2.0.1, vite-plugin 3.0.1, file routes with `serverFunctions.components` and `serverComponents` on |
| `apps/solid-spa` | The same Solid versions without server components: server functions return data and the browser renders it |
| `bench/` | Compression front, page comparison and measurements |

## What is held equal

- **Browser reuse:** Next's 5-minute `stale` time is matched by `max-age=300` on Solid's list and issue responses.
- **Compression:** the same front server handles both apps, with brotli 4 flushed per chunk for responses and brotli 9 for static files. Throughput is measured without it.

## What differs

- **The "Slow API" switch in the header** adds 2 seconds to every data fetch. It is stored in a cookie, so it only affects the visitor who turned it on. Next still skips the wait for anything already in its cache.
- **Server caching is off in both Solid apps**, so they call the API on every page render. To turn it back on, wrap the functions in each `src/server-cache.ts` with `cached()` from `shared/cache.ts`. `bench/results/` was measured with it on, and with API delays of 200 ms for comments and 50 ms for everything else.
- **Next's caching:** the issue list, labels and issue body are cached for 5 minutes and served stale for up to an hour. Comments are never cached. Next uses `use cache`. The SPA fetches comments separately and doesn't cache them either. In `apps/solid-sc` they arrive with the issue page, so the browser can reuse them for 5 minutes.
- `use cache` stores rendered output. `cached()` stores data, so Solid renders the markup again on every request even with it on.
- Next prerenders the page shell at build time. Solid renders it on every request.
- **Prefetching:** Next fetches route shells for links in view. Issue links also set `prefetch={true}`, which fetches the issue body, but not the uncached comments. Solid's `intentPreload` fetches a page when its link is hovered or focused. Both Solid apps also use `viewportPreload` to fetch issues in view, comments included. The router reuses preloaded data for 5 seconds; after that, only responses with `max-age` avoid a new request. `bench/results/` was measured without `prefetch={true}` or `viewportPreload`. The benchmark clicks without pausing on the link, so hover preloading gives Solid almost no head start.
- In the saved results, every issue page waits 200 ms for comments, so requests per second mostly reflects that wait. Compare server CPU per request instead.
- `bench/build.mjs` fails if server code reaches a client bundle. Solid's `server-only` marker can't be used here: the production build rejects it even when only inline `"use server"` functions import the module.
