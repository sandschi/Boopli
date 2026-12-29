/**
 * The standard colour of each kind of wall board tile, for the new look. A tile can have a colour of
 * its own instead (its `color` option); with none, it takes the one here. The card, its edge, its
 * label and its main button are all made from this one colour.
 */
export const TILE_HUES: Record<string, string> = {
  clock: "#8793a6", // a quiet slate
  note: "#8793a6",
  camera: "#8793a6",
  weather: "#4f9cf0", // sky blue
  due_now: "#45a5d0", // the Boopli accent
  coming_up: "#2bb5a5", // teal
  pet: "#f2a03d", // warm orange
  calendar: "#a46bf0", // violet
  entity: "#4caf50", // green
};

const FALLBACK = "#8793a6";

/** A colour as the editor and the backend keep it: "#rrggbb" in small letters. */
export const HEX_COLOR = /^#[0-9a-f]{6}$/;

/** How bright a "#rrggbb" colour is to the eye (WCAG relative luminance, 0 = black, 1 = white). */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * Whether the main button in a tile's colour needs black text: white is only strong enough (4.5 to 1) on a
 * dark colour. The button is never lighter than its colour under white text and never darker under black
 * text (see wall-tile.ts), so the text can be read on all of it, whatever colour was picked.
 */
export function needsDarkInk(hue: string): boolean {
  return contrast(1, luminance(hue)) < 4.5;
}

/**
 * A colour as the theme gives it ("#rgb", "#rgba", "#rrggbb", "#rrggbbaa", "rgb(...)", "rgba(...)") as
 * "#rrggbb", or null. A see-through colour is laid onto `under` first, so it is the colour you see.
 */
export function toHex(value: string, under?: string): string | null {
  const v = value.trim().toLowerCase();
  let rgb: number[];
  let alpha = 1;
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v)) {
    const long = v.length <= 5 ? [...v.slice(1)].map((c) => c + c).join("") : v.slice(1);
    const parts = [0, 2, 4, 6].map((i) => parseInt(long.slice(i, i + 2), 16));
    rgb = parts.slice(0, 3);
    if (long.length === 8) alpha = parts[3] / 255;
  } else {
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?/.exec(v);
    if (!m) return null;
    rgb = m.slice(1, 4).map((n) => Math.min(255, Number(n)));
    if (m[4] !== undefined) alpha = Math.min(1, Number(m[4]) / (m[5] ? 100 : 1));
  }
  const hex = "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
  return under && alpha < 1 ? mix(hex, under, alpha) : hex;
}

/** Two "#rrggbb" colours mixed, `share` of the first (like CSS color-mix). */
function mix(a: string, b: string, share: number): string {
  const parts = [1, 3, 5].map((i) => {
    const c = parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share);
    return Math.round(c).toString(16).padStart(2, "0");
  });
  return "#" + parts.join("");
}

/**
 * Whether a tile's label can take its colour. The label is the colour mixed with the theme's text colour
 * (55 to 45), on the card tinted with the colour at the top. When that is too weak to read (black on a
 * dark theme, white or yellow on a light one, ...), the label stays the normal grey. `text` and `card`
 * are the theme's colours; without them a dark theme is assumed.
 */
export function labelTakesHue(hue: string, text = "#e1e1e1", card = "#1c1c1c"): boolean {
  return contrast(luminance(mix(hue, text, 0.55)), luminance(mix(hue, card, 0.2))) >= 4.5;
}

/** The colour a tile is drawn in: its own when it has a good one, else the standard one of its type. */
export function tileHue(type: string, own: unknown): string {
  const color = typeof own === "string" ? own.trim().toLowerCase() : "";
  return HEX_COLOR.test(color) ? color : (TILE_HUES[type] ?? FALLBACK);
}
