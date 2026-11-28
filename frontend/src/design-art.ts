/**
 * The designs the achievements unlock (issue #51): a pattern in a colour for the wall and the floor.
 * The pattern belongs to the series (the symbol of its medal) and the colour to the tier, so "green with
 * footprints" is what ten steps unlock, and nothing else. The one-offs each have a pattern and a colour of their own.
 * A new series or tier is one more entry here (and one more row in engine.SERIES / TIERS).
 */

/** The colours of the tiers, from the easiest up (the same as the plain wall colours). */
const TIER_PAINT: Record<string, string> = {
  common: "#aeb4bc",
  uncommon: "#7fcf8a",
  rare: "#6aa8f0",
  epic: "#b07fe0",
  legendary: "linear-gradient(135deg, #f7d56a, #d9a62e 55%, #f3cf5e)",
};

/** A motif is drawn in white on a 24 x 24 square. `bg` is the colour behind it, for the parts that are cut out. */
const MOTIFS: Record<string, (bg: string) => string> = {
  // two footprints
  steps: () =>
    "<ellipse cx='8' cy='16' rx='3.2' ry='4.4'/><circle cx='5.8' cy='9.6' r='1.2'/><circle cx='8.2' cy='8.8' r='1.2'/><circle cx='10.6' cy='9.6' r='1.2'/>" +
    "<ellipse cx='17' cy='11' rx='3.2' ry='4.4'/><circle cx='14.8' cy='4.6' r='1.2'/><circle cx='17.2' cy='3.8' r='1.2'/><circle cx='19.6' cy='4.6' r='1.2'/>",
  // a broom
  chores: (bg) =>
    "<path d='M17 3 L20 6 L12.5 13.5 L9.5 10.5 Z'/><path d='M9.5 10.5 L12.5 13.5 L9 21.5 L2.5 15 Z'/><path d='M7 14.2 L9.4 16.6 M5 16.2 L7.3 18.4' stroke='" + bg + "' stroke-width='1.3' stroke-linecap='round'/>",
  // a drumstick
  meals: (bg) =>
    "<ellipse cx='9' cy='9' rx='7.2' ry='5.6' transform='rotate(45 9 9)'/><path d='M13.5 13.5 L18 18' stroke='#fff' stroke-width='2.8' stroke-linecap='round'/><circle cx='19' cy='17' r='2.1'/><circle cx='17' cy='19' r='2.1'/><path d='M5.2 8 Q6.6 5.2 9.8 5' fill='none' stroke='" + bg + "' stroke-width='1.4' stroke-linecap='round'/>",
  // a flame
  streak: (bg) =>
    "<path d='M12 1.5 C14 6 19 9 19 15 C19 19.5 15.8 22.5 12 22.5 C8.2 22.5 5 19.5 5 15 C5 12.2 6.4 10.2 8 8.6 C8.4 10.6 9.4 11.6 10.6 11.6 C9.6 8 10.6 4.4 12 1.5 Z'/><path d='M12 21 C9.8 21 8.6 19.6 8.6 17.8 C8.6 15.8 10.4 14.8 11 12.8 C13 14.2 15.4 15.6 15.4 18 C15.4 19.8 14 21 12 21 Z' fill='" + bg + "'/>",
  // an arrow up
  level: () => "<path d='M12 2.5 L21 12.5 H15.5 V21.5 H8.5 V12.5 H3 Z'/>",
  // a cat's head (the egg)
  egg: () => "<circle cx='12' cy='13.5' r='7.5'/><path d='M4.8 9.5 L5.4 2.2 L11 6.6 Z M19.2 9.5 L18.6 2.2 L13 6.6 Z'/>",
  // a clipboard (the first chore)
  first_chore: (bg) =>
    "<rect x='4.5' y='4' width='15' height='18.5' rx='2.2'/><rect x='8.5' y='1.8' width='7' height='4.4' rx='1.2'/><path d='M8 11 H16 M8 15 H16 M8 19 H13' stroke='" + bg + "' stroke-width='1.6' stroke-linecap='round'/>",
  // a rocket (the setup)
  setup: (bg) =>
    "<path d='M12 1.5 C16.5 5 17.5 10.5 16 16.5 H8 C6.5 10.5 7.5 5 12 1.5 Z'/><path d='M8 12 L4 17.5 L8 16.5 Z M16 12 L20 17.5 L16 16.5 Z'/><path d='M10.4 18 L12 23 L13.6 18 Z'/><circle cx='12' cy='9' r='2' fill='" + bg + "'/>",
};

/** The colours of the one-offs (they have no tier). */
const ONE_OFF_PAINT: Record<string, string> = {
  egg: "#f4b183",
  first_chore: "#7fc8bd",
  setup: "#8f9cf0",
};

/** The first colour of a CSS background (the plain colour for a gradient), for the cut-out parts of a motif. */
const plainColor = (css: string): string => (css.startsWith("#") ? css : "#d9a62e");

/** One pattern in one colour as a CSS background: the motif repeated on a tile, on the colour. */
function paint(motif: string, color: string): string {
  const bg = plainColor(color);
  const draw = MOTIFS[motif](bg);
  const tile =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>" +
    "<g fill='#fff' fill-opacity='0.78' transform='translate(2 2)'>" + draw + "</g>" +
    "<g fill='#fff' fill-opacity='0.5' transform='translate(22 22) scale(0.7)'>" + draw + "</g>" +
    "</svg>";
  return 'url("data:image/svg+xml,' + encodeURIComponent(tile) + '") 0 0 / 38px 38px, ' + color;
}

/** What each design looks like as the wall or the floor, by shop item id: design_<series>_<tier> and design_<one-off>. */
export const DESIGN_PAINT: Record<string, string> = {};
for (const series of ["steps", "chores", "meals", "streak", "level"]) {
  for (const [tier, color] of Object.entries(TIER_PAINT)) DESIGN_PAINT[`design_${series}_${tier}`] = paint(series, color);
}
for (const [name, color] of Object.entries(ONE_OFF_PAINT)) DESIGN_PAINT[`design_${name}`] = paint(name, color);
