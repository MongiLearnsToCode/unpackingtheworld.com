import { render } from "svelte/server";
import LandingPage from "./lib/components/LandingPage.svelte";
import PublicPage from "./lib/components/PublicPage.svelte";
import { PUBLIC_PAGES } from "./lib/public-content.ts";
export { HOME_TITLE, HOME_DESCRIPTION, APP_TITLE, APP_DESCRIPTION, pageSchema, llmsText } from "./lib/site-seo.ts";
export { SITE, PUBLIC_PATHS, publicAsset } from "./lib/public-routes.ts";
export { PUBLIC_PAGES } from "./lib/public-content.ts";
export function renderLanding(): string { return render(LandingPage).body; }
export function renderPublic(path: string): string {
  const page = PUBLIC_PAGES.find(page => page.path === path);
  if (!page) throw new Error(`Unknown public page: ${path}`);
  return render(PublicPage, { props: { page } }).body;
}
