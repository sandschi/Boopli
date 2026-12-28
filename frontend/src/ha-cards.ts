import type { Hass } from "./types";

/** A card of a Home Assistant dashboard, as an element. */
export interface HaCard extends HTMLElement {
  hass?: Hass;
  layout?: string; // "grid": the card fills the room it is given
}
export type HaCardConfig = Record<string, unknown> & { type: string };
interface CardHelpers {
  createCardElement(config: HaCardConfig): HaCard;
}
interface Resource {
  type: string;
  url: string;
}
type HelperWindow = Window & { loadCardHelpers?: () => Promise<CardHelpers> };

const RESOURCES_MS = 8000; // a resource that hangs must not keep the built-in cards away

let ready: Promise<CardHelpers> | undefined;

/**
 * What builds the cards of Home Assistant, with the custom cards the person installed. A screen that opens
 * Boopli directly never loaded a dashboard, so both are missing there and are loaded here, once.
 */
export function cardHelpers(hass: Hass): Promise<CardHelpers> {
  ready ??= load(hass).catch((e) => {
    ready = undefined; // the next tile tries again
    throw e;
  });
  return ready;
}

async function load(hass: Hass): Promise<CardHelpers> {
  const w = window as HelperWindow;
  if (!w.loadCardHelpers) await loadDashboardCode();
  if (!w.loadCardHelpers) throw new Error("no card helpers");
  const [helpers] = await Promise.all([w.loadCardHelpers(), loadResources(hass)]);
  return helpers;
}

/** Up to 2026.11 the helpers arrive with the code of the dashboards: have Home Assistant's own loader fetch it. */
async function loadDashboardCode(): Promise<void> {
  await customElements.whenDefined("partial-panel-resolver");
  const resolver = document.createElement("partial-panel-resolver") as HTMLElement & {
    hass?: unknown;
    _updateRoutes?: () => void;
    routerOptions?: { routes: Record<string, { load?: () => Promise<unknown> }> };
  };
  resolver.hass = { panels: [{ url_path: "boopli-cards", component_name: "lovelace" }] };
  resolver._updateRoutes?.();
  await resolver.routerOptions?.routes["boopli-cards"]?.load?.();
}

/** The custom cards (and styles) the person added to their dashboards. One that fails does not stop the others. */
async function loadResources(hass: Hass): Promise<void> {
  const list = await hass.callWS<Resource[]>({ type: "lovelace/resources" }).catch(() => [] as Resource[]);
  const all = Promise.allSettled(list.map(loadResource));
  await Promise.race([all, new Promise((done) => window.setTimeout(done, RESOURCES_MS))]);
}

function loadResource(r: Resource): Promise<unknown> {
  const url = new URL(r.url, location.origin).href;
  if (r.type === "module") return import(/* @vite-ignore */ url);
  const css = r.type === "css";
  if (!css && r.type !== "js") return Promise.resolve();
  const there = [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(css ? "link" : "script")];
  if (there.some((el) => ("src" in el ? el.src : el.href) === url)) return Promise.resolve(); // a dashboard loaded it already
  return new Promise((done, fail) => {
    const el = css ? Object.assign(document.createElement("link"), { rel: "stylesheet", href: url }) : Object.assign(document.createElement("script"), { src: url });
    el.onload = done;
    el.onerror = fail;
    document.head.appendChild(el);
  });
}
