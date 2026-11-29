import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@ui-sdk/core/web.css";
import "./app.css";
import { hydrate, mount, unmount } from "svelte";
import LandingApp from "./LandingApp.svelte";
import { isLandingRoute } from "./lib/route.ts";
import { isPublicPath, legacyDocument } from "./lib/public-routes.ts";

let storedTheme: string | null = null;
try { storedTheme = localStorage.getItem("utw-theme"); } catch { /* Storage is optional. */ }
document.documentElement.dataset.theme = storedTheme === "light" || storedTheme === "dark"
  ? storedTheme : window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";

const target = document.getElementById("app")!;
let instance: ReturnType<typeof mount> | undefined;
let rendered = "";
let generation = 0;

async function renderLocation(initial = false) {
  const compatibility = (location.pathname === "/" || location.pathname === "/app") && legacyDocument(location.hash);
  if (compatibility) { location.replace(compatibility); return; }
  const kind = isPublicPath(location.pathname) ? "public" : isLandingRoute(location.pathname, location.hash) ? "landing" : "app";
  if (!initial && rendered === kind) return;
  const ticket = ++generation;
  if (instance) { await unmount(instance); instance = undefined; }
  if (ticket !== generation) return;
  const prerendered = initial && target.firstElementChild !== null;
  const component = kind === "public" ? (await import("./PublicApp.svelte")).default
    : kind === "app" ? (await import("./App.svelte")).default : LandingApp;
  if (ticket !== generation) return;
  // Unknown paths in Vite development must never masquerade as an app route.
  if (kind === "app" && location.pathname !== "/app" && location.pathname !== "/") return;
  if (prerendered && kind !== "app") {
    try { instance = hydrate(component, { target }); }
    catch { target.replaceChildren(); instance = mount(component, { target }); }
  } else { target.replaceChildren(); instance = mount(component, { target }); }
  rendered = kind;
  if (location.hash && kind !== "app") document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
void renderLocation(true);
window.addEventListener("hashchange", () => void renderLocation());

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => { void navigator.serviceWorker.register("/sw.js").catch(() => {}); });
}
