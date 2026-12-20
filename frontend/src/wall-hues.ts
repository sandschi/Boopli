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

/** The colour a tile is drawn in: its own when it has a good one, else the standard one of its type. */
export function tileHue(type: string, own: unknown): string {
  const color = typeof own === "string" ? own.trim().toLowerCase() : "";
  return HEX_COLOR.test(color) ? color : (TILE_HUES[type] ?? FALLBACK);
}
