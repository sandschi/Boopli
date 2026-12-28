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

let helpers: Promise<CardHelpers> | undefined;
let resources: Promise<unknown> | undefined; // the last try to load the custom cards
let missing = false; // that try did not get all of them
let listing = false; // the list of them is being asked for
const pending = new Map<string, Promise<unknown>>(); // the resources on their way
const loaded = new Set<string>(); // the resources that are there

/**
 * What builds the cards of Home Assistant, with the custom cards the person installed. A screen that opens
 * Boopli directly never loaded a dashboard, so both are missing there and are loaded here, once.
 */
export async function cardHelpers(hass: Hass): Promise<CardHelpers> {
  helpers ??= loadHelpers().catch((e) => {
    helpers = undefined; // the next tile tries again
    throw e;
  });
  resources ??= tryResources(hass);
  const [made] = await Promise.all([helpers, resources]);
  return made;
}

/**
 * The connection is back: get the custom cards that could not be loaded before. A tile that waits for one
 * is told by Home Assistant (`ll-rebuild`) as soon as the card is there.
 */
export function retryResources(hass: Hass): void {
  if (missing && !listing) resources = tryResources(hass);
}

/** One try for the custom cards. The wait for it ends for all tiles at the same time, also when one hangs. */
function tryResources(hass: Hass): Promise<unknown> {
  return Promise.race([loadResources(hass), new Promise((done) => window.setTimeout(done, RESOURCES_MS))]);
}

async function loadHelpers(): Promise<CardHelpers> {
  const w = window as HelperWindow;
  if (!w.loadCardHelpers) await loadDashboardCode();
  if (!w.loadCardHelpers) throw new Error("no card helpers");
  return w.loadCardHelpers();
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
  listing = true;
  missing = false;
  try {
    const list = await hass.callWS<Resource[]>({ type: "lovelace/resources" });
    listing = false; // one that hangs must not keep the others from being tried again
    await Promise.all(list.filter((r) => !loaded.has(r.url)).map((r) => pending.get(r.url) ?? startResource(r)));
  } catch {
    listing = false;
    missing = true; // not even the list came
  }
}

function startResource(r: Resource): Promise<unknown> {
  const load = loadResource(r)
    .then(
      () => loaded.add(r.url),
      () => (missing = true)
    )
    .finally(() => pending.delete(r.url));
  pending.set(r.url, load);
  return load;
}

async function loadResource(r: Resource): Promise<unknown> {
  const url = new URL(r.url, location.origin).href;
  if (r.type === "module") return import(/* @vite-ignore */ url);
  const css = r.type === "css";
  if (!css && r.type !== "js") return undefined;
  const there = [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>(css ? "link" : "script")];
  if (there.some((el) => ("src" in el ? el.src : el.href) === url)) return undefined; // a dashboard loaded it already
  return new Promise((done, fail) => {
    const el = css ? Object.assign(document.createElement("link"), { rel: "stylesheet", href: url }) : Object.assign(document.createElement("script"), { src: url });
    el.onload = done;
    el.onerror = (e) => {
      el.remove(); // else the next try takes it for loaded
      fail(e);
    };
    document.head.appendChild(el);
  });
}
