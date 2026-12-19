export const DELAY = 2000;

export const isSlow = (cookies: string | null | undefined) =>
  /(^|; )slow-api=1(;|$)/.test(cookies ?? '');

export const pause = (slow: boolean) =>
  slow ? new Promise<void>((resolve) => setTimeout(resolve, DELAY)) : undefined;

export function toggleSlow() {
  document.cookie = `slow-api=1; path=/; samesite=lax; max-age=${isSlow(document.cookie) ? 0 : 86400}`;
  location.reload();
}
