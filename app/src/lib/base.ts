// The app can be served under a prefix (the MVP lives at /mvp, the demo at the root). Next adds the prefix to links,
// navigation and redirects by itself; this is for the rest: browser fetches, and names shared by both on one domain.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** A path of this app, with its prefix (for fetch and other raw URLs). */
export const withBase = (path: string) => `${BASE_PATH}${path}`;

/** Suffix for names the demo and the MVP would otherwise share on one domain (cookie, local storage). */
export const SCOPE = BASE_PATH ? `_${BASE_PATH.replace(/\W/g, "")}` : "";
/** The MVP build (served under /mvp): real accounts and AI instead of the demo's script. */
export const IS_MVP = BASE_PATH !== "";
