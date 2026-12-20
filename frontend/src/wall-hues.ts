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
 * The text colour for the main button in a tile's colour: white (bold, on a button that also gets darker
 * towards its edge), or dark on a light colour (white, yellow, light grey, ...) where white would fade away.
 */
export function buttonInk(hue: string): string {
  return luminance(hue) > 0.5 ? "#1a1a1a" : "#fff";
}

/**
 * Whether a tile's label can take its colour. The label is the colour mixed with the light text colour
 * (55 to 45) on a dark card; with a very dark colour (black, navy, ...) that mix is too dim to read, so
 * the label stays the normal grey then.
 */
export function labelTakesHue(hue: string): boolean {
  const mix = [1, 3, 5]
    .map((i) => Math.round(parseInt(hue.slice(i, i + 2), 16) * 0.55 + 0xe1 * 0.45).toString(16).padStart(2, "0"))
    .join("");
  return contrast(luminance(`#${mix}`), luminance("#1c1c1c")) >= 4.5;
}

/** The colour a tile is drawn in: its own when it has a good one, else the standard one of its type. */
export function tileHue(type: string, own: unknown): string {
  const color = typeof own === "string" ? own.trim().toLowerCase() : "";
  return HEX_COLOR.test(color) ? color : (TILE_HUES[type] ?? FALLBACK);
}
