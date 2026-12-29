import { svg, type SVGTemplateResult } from "lit";
import { scarfArt, type NeckAt } from "./pet-kit";

/**
 * What a pet wears on its head (hats, crowns) and at its neck (scarves, bow ties), for every pet kind (issue #54).
 * Each thing is drawn once; each pet kind says where it goes: `HeadAt` for the head, `NeckAt` (pet-kit) for the neck.
 * The prices and rules live in the integration (engine.SHOP_ITEMS), the names in the language files (`shop.item_<id>`).
 * A new hat is one more entry in HATS (and PICTURE_BOX), one row in the integration and its name.
 */

const INK = "#101010";

/**
 * Where a hat sits on a pet: the middle of the top of its head (x, y), how wide the brim is, and a tilt in degrees,
 * in the pet's 200 x 200 drawing. A hat is drawn 100 units wide with the middle of its brim at 0,0 (up is minus).
 */
export interface HeadAt {
  x: number;
  y: number;
  w: number;
  tilt: number;
}

/** A five-pointed star around cx, cy. */
function star(cx: number, cy: number, r: number, fill: string): SVGTemplateResult {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return svg`<polygon points=${points} fill=${fill} stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>`;
}

/** A small flower of five round petals. */
function flower(cx: number, cy: number, color: string): SVGTemplateResult {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return svg`<circle cx=${(cx + 6.5 * Math.cos(a)).toFixed(1)} cy=${(cy + 6.5 * Math.sin(a)).toFixed(1)} r="6" fill=${color} stroke=${INK} stroke-width="2.5"/>`;
  });
  return svg`${petals}<circle cx=${cx} cy=${cy} r="4.5" fill="#FFE45C" stroke=${INK} stroke-width="2"/>`;
}

function topHat(crown: string, brim: string, top: string, band: string): SVGTemplateResult {
  return svg`<ellipse cx="0" cy="0" rx="56" ry="10" fill=${brim} stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-32 -2 L-36 -78 L36 -78 L32 -2 Z" fill=${crown} stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="0" cy="-78" rx="36" ry="7" fill=${top} stroke=${INK} stroke-width="4"/>
    <path d="M-33 -22 L33 -22 L32.5 -8 L-32.5 -8 Z" fill=${band} stroke=${INK} stroke-width="4" stroke-linejoin="round"/>
    <path d="M-24 -70 L-22.5 -32" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.22"/>`;
}

/** The symbol of an achievement series, in white, about 16 units across (the same series as the medals). */
const SYMBOL: Record<string, SVGTemplateResult> = {
  steps: svg`<ellipse cx="-3.5" cy="-1.5" rx="2.6" ry="4.2" fill="#fff" transform="rotate(-12 -3.5 -1.5)"/><ellipse cx="3.5" cy="2.5" rx="2.6" ry="4.2" fill="#fff" transform="rotate(12 3.5 2.5)"/>`,
  chores: svg`<path d="M-6 0 L-2 4.5 L6.5 -5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  meals: svg`<path d="M-7.5 -1 H7.5 A7.5 6.5 0 0 1 -7.5 -1 Z" fill="#fff"/><path d="M-2 -4 q-2 -2 0 -4 M2.5 -4 q-2 -2 0 -4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  streak: svg`<path d="M0 -8 C4 -3 7 0 6 3.5 C5 7 2 8 0 8 C-2 8 -5 7 -6 3.5 C-7 0 -3 -2 -2 -6 C-1 -3 0 -2 1 -2 C1.5 -4 1 -6 0 -8 Z" fill="#fff"/>`,
  level: svg`<polygon points="0,-8 2.3,-2.7 8,-2.5 3.6,1.1 5,6.8 0,3.6 -5,6.8 -3.6,1.1 -8,-2.5 -2.3,-2.7" fill="#fff"/>`,
};

/** A round gem with the series' symbol on it. */
function gem(series: string, x: number, y: number, r: number, color: string): SVGTemplateResult {
  return svg`<circle cx=${x} cy=${y} r=${r} fill=${color} stroke=${INK} stroke-width="4"/>
    <g transform="translate(${x} ${y}) scale(${(r / 12).toFixed(2)})">${SYMBOL[series]}</g>`;
}

const dot = (cx: number, cy: number, r: number, fill: string, w = 3) =>
  svg`<circle cx=${cx} cy=${cy} r=${r} fill=${fill} stroke=${INK} stroke-width=${w}/>`;

/** The crowns, one for each achievement series: each has its own shape and colour, so they are told apart at a glance. */
const CROWNS: Record<string, SVGTemplateResult> = {
  // Steps: a tall spiky crown, gold on green, with emerald tips (a long way walked).
  steps: svg`<path d="M-40 -14 L-36 -52 L-27 -24 L-18 -58 L-9 -26 L0 -68 L9 -26 L18 -58 L27 -24 L36 -52 L40 -14 Z" fill="#F3C941" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${dot(-36, -53, 4.5, "#4FB36B")}${dot(-18, -59, 4.5, "#4FB36B")}${dot(0, -69, 5, "#4FB36B")}${dot(18, -59, 4.5, "#4FB36B")}${dot(36, -53, 4.5, "#4FB36B")}
    <rect x="-41" y="-16" width="82" height="18" rx="3" fill="#2F8F4E" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${gem("steps", 0, -28, 12, "#4FB36B")}`,
  // Chores: a royal crown with arches over a blue velvet cap and an orb on top.
  chores: svg`<path d="M-36 -14 C-36 -54 36 -54 36 -14 Z" fill="#3E6FD0" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-36 -14 C-34 -46 -10 -56 0 -56 C10 -56 34 -46 36 -14 M0 -14 V-56" fill="none" stroke=${INK} stroke-width="11" stroke-linecap="round"/>
    <path d="M-36 -14 C-34 -46 -10 -56 0 -56 C10 -56 34 -46 36 -14 M0 -14 V-56" fill="none" stroke="#F3C941" stroke-width="5" stroke-linecap="round"/>
    ${dot(0, -64, 8, "#F3C941", 4)}<path d="M0 -76 V-70 M-3 -73 H3" stroke=${INK} stroke-width="3" stroke-linecap="round"/>
    <rect x="-41" y="-16" width="82" height="18" rx="3" fill="#D9A62E" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${gem("chores", 0, -8, 11, "#4F86E0")}`,
  // Meals: soft round lobes like a cupcake, copper, with pearls on the band.
  meals: svg`<path d="M-40 -12 C-50 -40 -24 -50 -20 -28 C-18 -54 18 -54 20 -28 C24 -50 50 -40 40 -12 Z" fill="#F0A36B" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <rect x="-41" y="-16" width="82" height="18" rx="9" fill="#C8693A" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <circle cx="-30" cy="-7" r="3.5" fill="#FFF6EA"/><circle cx="-18" cy="-7" r="3.5" fill="#FFF6EA"/><circle cx="18" cy="-7" r="3.5" fill="#FFF6EA"/><circle cx="30" cy="-7" r="3.5" fill="#FFF6EA"/>
    ${gem("meals", 0, -30, 12, "#F08A3C")}`,
  // Streak: a crown of flames, red at the band, yellow inside.
  streak: svg`<path d="M-40 -10 C-50 -30 -38 -42 -30 -56 C-26 -42 -20 -38 -18 -32 C-18 -50 -8 -58 0 -74 C8 -58 18 -50 18 -32 C20 -38 26 -42 30 -56 C38 -42 50 -30 40 -10 Z" fill="#FF7A3C" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-26 -12 C-30 -24 -22 -30 -20 -38 C-16 -30 -10 -28 -8 -24 C-8 -36 -2 -42 0 -52 C2 -42 8 -36 8 -24 C10 -28 16 -30 20 -38 C22 -30 30 -24 26 -12 Z" fill="#FFD24A"/>
    <rect x="-41" y="-16" width="82" height="18" rx="3" fill="#B8323C" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${dot(-26, -7, 4, "#FFD24A", 2.5)}${dot(26, -7, 4, "#FFD24A", 2.5)}
    ${gem("streak", 0, -7, 9, "#E8505B")}`,
  // Level: silver points with a big gold star on top and purple stars at the sides.
  level: svg`<path d="M-40 -14 L-36 -40 L-20 -22 L0 -46 L20 -22 L36 -40 L40 -14 Z" fill="#D7DEE6" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-30 -18 L-33 -32" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    ${star(0, -56, 15, "#F7D56A")}${star(-37, -43, 8, "#B07FE0")}${star(37, -43, 8, "#B07FE0")}
    <rect x="-41" y="-16" width="82" height="18" rx="3" fill="#7A45B8" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${gem("level", 0, -7, 9, "#B07FE0")}`,
};

/** How much bigger a crown is drawn than a hat of the same brim (a crown is narrower, so it would look small). */
const CROWN_SCALE = 1.2;

const crown = (series: string) => svg`<g transform="scale(${CROWN_SCALE})">${CROWNS[series]}</g>`;

/** Every hat and crown, drawn 100 units wide with the middle of its brim at 0,0. */
const HATS: Record<string, SVGTemplateResult> = {
  hat_beanie: svg`<circle cx="0" cy="-66" r="13" fill="#FFF3F3" stroke=${INK} stroke-width="5"/>
    <path d="M-44 0 C-46 -40 -26 -62 0 -62 C26 -62 46 -40 44 0 Z" fill="#E8505B" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-20 -8 C-22 -30 -14 -48 -6 -56 M20 -8 C22 -30 14 -48 6 -56" fill="none" stroke="#B83A44" stroke-width="3" stroke-linecap="round"/>
    <rect x="-50" y="-14" width="100" height="22" rx="10" fill="#C8404A" stroke=${INK} stroke-width="5"/>
    <path d="M-34 -9 V3 M-20 -9 V3 M-6 -9 V3 M8 -9 V3 M22 -9 V3 M36 -9 V3" stroke="#9E2E37" stroke-width="3" stroke-linecap="round"/>`,
  hat_cap: svg`<path d="M-42 2 C-44 -36 -22 -52 0 -52 C22 -52 44 -36 42 2 Z" fill="#3E7BD6" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M0 -50 V0" stroke="#2C5CA6" stroke-width="3"/>
    <circle cx="-17" cy="-24" r="8" fill="#fff" stroke=${INK} stroke-width="3"/>
    <path d="M16 -4 C40 -14 72 -10 86 2 C70 10 40 10 16 6 Z" fill="#2C5CA6" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <circle cx="0" cy="-53" r="5" fill="#2C5CA6" stroke=${INK} stroke-width="3"/>`,
  hat_party: svg`<path d="M-34 2 L8 -84 L34 2 Q0 12 -34 2 Z" fill="#FF7FB0" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <circle cx="-12" cy="-14" r="6" fill="#FFE45C"/><circle cx="14" cy="-26" r="5" fill="#5CC8FF"/><circle cx="-1" cy="-46" r="5" fill="#FFE45C"/>
    <circle cx="18" cy="-4" r="5" fill="#5CC8FF"/><circle cx="6" cy="-66" r="4" fill="#5CC8FF"/>
    <circle cx="8" cy="-88" r="9" fill="#FFE45C" stroke=${INK} stroke-width="4"/>`,
  hat_beret: svg`<path d="M-40 2 C-40 -18 40 -18 40 2 Z" fill="#2E3266" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="-6" cy="-16" rx="58" ry="18" transform="rotate(-8 -6 -16)" fill="#3A3F7A" stroke=${INK} stroke-width="5"/>
    <path d="M-40 -18 C-30 -28 -10 -32 10 -30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.2"/>
    <path d="M-4 -33 q2 -10 9 -12" fill="none" stroke=${INK} stroke-width="5" stroke-linecap="round"/>`,
  hat_bow: svg`<g transform="translate(30 6) rotate(18)">
      <path d="M0 0 C-10 -22 -36 -20 -32 0 C-36 20 -10 22 0 0 Z" fill="#FF7FB0" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
      <path d="M0 0 C10 -22 36 -20 32 0 C36 20 10 22 0 0 Z" fill="#FF7FB0" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
      <path d="M-20 -6 C-16 -10 -10 -10 -6 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      <circle cx="0" cy="0" r="8" fill="#E05592" stroke=${INK} stroke-width="4"/>
    </g>`,
  hat_straw: svg`<ellipse cx="0" cy="-2" rx="74" ry="14" fill="#E9C46A" stroke=${INK} stroke-width="5"/>
    <path d="M-62 -2 Q-56 4 -48 6 M-30 9 Q-24 11 -16 11 M16 11 Q24 11 30 9 M48 6 Q56 4 62 -2" fill="none" stroke="#C9A24A" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-34 -4 C-36 -40 -22 -50 0 -50 C22 -50 36 -40 34 -4 Z" fill="#F1D07E" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-35 -15 C-12 -9 12 -9 35 -15 L35 -4 C12 2 -12 2 -35 -4 Z" fill="#E8505B" stroke=${INK} stroke-width="4" stroke-linejoin="round"/>`,
  hat_headphones: svg`<path d="M-72 40 C-76 -10 -40 -30 0 -30 C40 -30 76 -10 72 40" fill="none" stroke=${INK} stroke-width="15" stroke-linecap="round"/>
    <path d="M-72 40 C-76 -10 -40 -30 0 -30 C40 -30 76 -10 72 40" fill="none" stroke="#7A5CFF" stroke-width="7" stroke-linecap="round"/>
    <rect x="-90" y="26" width="28" height="46" rx="12" fill="#7A5CFF" stroke=${INK} stroke-width="5"/>
    <rect x="62" y="26" width="28" height="46" rx="12" fill="#7A5CFF" stroke=${INK} stroke-width="5"/>
    <path d="M-82 36 V60 M82 36 V60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.35"/>`,
  hat_flowers: svg`<path d="M-54 0 Q0 -16 54 0" fill="none" stroke=${INK} stroke-width="11" stroke-linecap="round"/>
    <path d="M-54 0 Q0 -16 54 0" fill="none" stroke="#4FB36B" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="-33" cy="-1" rx="7" ry="4" fill="#4FB36B" stroke=${INK} stroke-width="2" transform="rotate(-30 -33 -1)"/>
    <ellipse cx="33" cy="-1" rx="7" ry="4" fill="#4FB36B" stroke=${INK} stroke-width="2" transform="rotate(30 33 -1)"/>
    ${flower(-46, -3, "#FF7FB0")}${flower(-22, -10, "#FFFFFF")}${flower(0, -13, "#B07FE0")}${flower(22, -10, "#FF9F5C")}${flower(46, -3, "#FF7FB0")}`,
  hat_chef: svg`<path d="M-30 -16 C-56 -20 -58 -58 -32 -60 C-30 -84 -4 -90 6 -76 C20 -92 48 -80 40 -58 C62 -54 58 -20 30 -16 Z" fill="#FFFFFF" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-12 -18 V-42 M10 -18 V-44" stroke="#CFCFCF" stroke-width="3" stroke-linecap="round"/>
    <rect x="-34" y="-20" width="68" height="22" rx="4" fill="#F2F2F2" stroke=${INK} stroke-width="5"/>`,
  hat_tophat: topHat("#26262E", "#1E1E24", "#33333D", "#E8505B"),
  hat_cowboy: svg`<path d="M-34 -2 C-38 -30 -34 -56 -18 -58 C-8 -50 8 -50 18 -58 C34 -56 38 -30 34 -2 Z" fill="#B07A44" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-35 -15 Q0 -9 35 -15 L34.5 -5 Q0 1 -34.5 -5 Z" fill="#5A3A1E" stroke=${INK} stroke-width="4" stroke-linejoin="round"/>
    <path d="M-80 -16 C-68 6 -30 8 0 8 C30 8 68 6 80 -16 C66 -3 40 -5 0 -5 C-40 -5 -66 -3 -80 -16 Z" fill="#9A6A3A" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>`,
  hat_pirate: svg`<path d="M-68 -2 C-60 -40 -30 -62 0 -62 C30 -62 60 -40 68 -2 C40 -12 -40 -12 -68 -2 Z" fill="#1E1E24" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    <path d="M-62 -8 C-40 -18 40 -18 62 -8" fill="none" stroke="#E0B040" stroke-width="4" stroke-linecap="round"/>
    <path d="M-12 -24 L12 -46 M12 -24 L-12 -46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-38" r="10" fill="#fff"/><rect x="-5.5" y="-31" width="11" height="7" rx="2" fill="#fff"/>
    <circle cx="-3.6" cy="-38" r="2.6" fill=${INK}/><circle cx="3.6" cy="-38" r="2.6" fill=${INK}/>`,
  hat_wizard: svg`<ellipse cx="0" cy="-2" rx="60" ry="12" fill="#4B2E8A" stroke=${INK} stroke-width="5"/>
    <path d="M-34 -6 C-24 -40 -6 -70 10 -92 C18 -102 32 -98 36 -88 C22 -86 16 -70 20 -50 C24 -30 30 -16 34 -6 Z" fill="#5B37A6" stroke=${INK} stroke-width="5" stroke-linejoin="round"/>
    ${star(-10, -28, 7, "#FFE45C")}${star(12, -54, 5.5, "#FFE45C")}${star(14, -18, 4.5, "#FFE45C")}
    <path d="M-34 -8 Q0 2 34 -8" fill="none" stroke="#FFE45C" stroke-width="4" stroke-linecap="round"/>`,
  hat_tophat_gold: topHat("#E8B830", "#C9961C", "#F7D56A", "#1E1E24"),
  crown_steps: crown("steps"),
  crown_chores: crown("chores"),
  crown_meals: crown("meals"),
  crown_streak: crown("streak"),
  crown_level: crown("level"),
};

/** The ids of everything worn on the head. */
export const HEAD_ITEMS = Object.keys(HATS);

/** The part of a hat's own drawing a shop picture shows (x, y, width, height in hat units), so each fills its square. */
const PICTURE_BOX: Record<string, [number, number, number, number]> = {
  hat_beanie: [-56, -84, 112, 96],
  hat_cap: [-50, -62, 140, 76],
  hat_party: [-40, -100, 80, 112],
  hat_beret: [-68, -50, 128, 58],
  hat_bow: [-10, -22, 80, 60],
  hat_straw: [-80, -56, 160, 72],
  hat_headphones: [-96, -44, 192, 122],
  hat_flowers: [-62, -26, 124, 34],
  hat_chef: [-60, -94, 120, 100],
  hat_tophat: [-60, -90, 120, 104],
  hat_cowboy: [-84, -64, 168, 76],
  hat_pirate: [-72, -66, 144, 72],
  hat_wizard: [-62, -104, 124, 120],
  hat_tophat_gold: [-60, -90, 120, 104],
};
const CROWN_BOX: [number, number, number, number] = [-60, -96, 120, 104];

/** A hat or crown on a pet's head. Drawn last inside the pet's body group, so it moves with every mood and moment. `id` empty = nothing. */
export function headArt(id: string | undefined, at: HeadAt): SVGTemplateResult {
  const hat = id ? HATS[id] : undefined;
  if (!hat) return svg``;
  return svg`<g class="hat" transform="translate(${at.x} ${at.y}) rotate(${at.tilt}) scale(${at.w / 100})">${hat}</g>`;
}

/** A hat or crown as a picture, for the shop and the inventory. */
export function headPicture(id: string): SVGTemplateResult {
  const box = PICTURE_BOX[id] ?? CROWN_BOX;
  return svg`<svg viewBox=${box.join(" ")} aria-hidden="true">${HATS[id] ?? svg``}</svg>`;
}

/** A bow tie's colours: the wings, their edge, the knot in the middle, and an optional trim line on the wings. */
interface Bow {
  wing: string;
  edge: string;
  knot: string;
  trim?: string;
}

/** What can be worn at the neck: a scarf ("#rrggbb", or "#rrggbb|#rrggbb" for stripes, see splitScarf) or a bow tie. */
const NECK_WEAR: Record<string, { scarf: string } | { bow: Bow }> = {
  scarf_red: { scarf: "#E8505B" },
  scarf_blue: { scarf: "#4F86E0" },
  scarf_green: { scarf: "#4FB36B" },
  scarf_striped: { scarf: "#F6E3B4|#3E6FD0" },
  scarf_gold: { scarf: "#E8C45A" },
  bow_teal: { bow: { wing: "#1F9C7C", edge: "#0E5C48", knot: "#27B592" } },
  bow_red: { bow: { wing: "#E8505B", edge: "#8E2430", knot: "#F07A82" } },
  bow_black: { bow: { wing: "#1E1E24", edge: "#C9961C", knot: "#E8B830", trim: "#E8B830" } },
};

/** The ids of everything worn at the neck. */
export const NECK_ITEMS = Object.keys(NECK_WEAR);

/** A bow tie, about 40 units wide with the knot at 0,0. */
function bowTie(b: Bow): SVGTemplateResult {
  return svg`<path d="M0 0 L-20 -9 L-20 9 Z" fill=${b.wing} stroke=${b.edge} stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M0 0 L20 -9 L20 9 Z" fill=${b.wing} stroke=${b.edge} stroke-width="2.4" stroke-linejoin="round"/>
    ${b.trim ? svg`<path d="M-16 -5.5 L-16 5.5 M16 -5.5 L16 5.5" fill="none" stroke=${b.trim} stroke-width="2"/>` : svg``}
    <circle cx="0" cy="0" r="5" fill=${b.knot} stroke=${b.edge} stroke-width="2.4"/>`;
}

/** A scarf at a pet's neck. Drawn before the head, so the chin lies over it. `id` empty (or a bow tie) = nothing. */
export function neckArt(id: string | undefined, at: NeckAt): SVGTemplateResult {
  const wear = id ? NECK_WEAR[id] : undefined;
  return wear && "scarf" in wear ? scarfArt(wear.scarf, at) : svg``;
}

/** A bow tie at a pet's neck. Drawn after the head, so it sits in front of the chin. `id` empty (or a scarf) = nothing. */
export function bowArt(id: string | undefined, at: NeckAt): SVGTemplateResult {
  const wear = id ? NECK_WEAR[id] : undefined;
  if (!wear || !("bow" in wear)) return svg``;
  // A bow tie grows a little with a wide neck, within bounds (the slime's "neck" is its whole width).
  const scale = Math.min(1.5, Math.max(1.2, at.w / 45));
  return svg`<g class="bow" transform="translate(${at.x} ${at.y}) scale(${scale.toFixed(3)})">${bowTie(wear.bow)}</g>`;
}

/** The colours of a scarf, for its shop picture ("" for anything that is not a scarf). */
export function scarfColors(id: string): string {
  const wear = NECK_WEAR[id];
  return wear && "scarf" in wear ? wear.scarf : "";
}

/** A bow tie as a picture, for the shop and the inventory ("" = not a bow tie). */
export function bowPicture(id: string): SVGTemplateResult | "" {
  const wear = NECK_WEAR[id];
  if (!wear || !("bow" in wear)) return "";
  return svg`<svg viewBox="-24 -14 48 28" aria-hidden="true">${bowTie(wear.bow)}</svg>`;
}
