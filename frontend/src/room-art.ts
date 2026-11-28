import { svg } from "lit";

/**
 * Pictures of the smaller room things: the starter items of the modular shop (an attachment and an item of
 * one pet kind). Like the other pictures they are code; the room (shop-art.ts, ROOM_ITEMS) says where they go.
 */

const INK = "#101010";

/** A gem: it sits on a bowl. The picture is square and the room sizes it by the bowl. */
export const GEM = svg`<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M12 3 L20 9 L12 21 L4 9 Z" fill="#5CE1E6" stroke=${INK} stroke-width="2" stroke-linejoin="round"/>
  <path d="M4 9 H20 M9 9 L12 3 L15 9 M9 9 L12 21 M15 9 L12 21" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity="0.75"/>
  <path d="M7.4 7 L9.6 5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
</svg>`;

/** A bone to chew on, for the dog. */
export const BONE = svg`<svg viewBox="0 0 56 32" aria-hidden="true">
  <ellipse cx="28" cy="28" rx="22" ry="3" fill="#000" opacity="0.2"/>
  <g stroke=${INK} stroke-width="2.5" fill="#FFF1D6">
    <circle cx="9" cy="14" r="5.5"/><circle cx="9" cy="23" r="5.5"/>
    <circle cx="47" cy="14" r="5.5"/><circle cx="47" cy="23" r="5.5"/>
  </g>
  <rect x="10" y="12" width="36" height="12" rx="5" fill="#FFF1D6" stroke=${INK} stroke-width="2.5"/>
  <rect x="6" y="14.5" width="8" height="7" fill="#FFF1D6"/>
  <rect x="42" y="14.5" width="8" height="7" fill="#FFF1D6"/>
  <path d="M16 16 H36" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
</svg>`;

/** A ball of yarn, for the cat. */
export const YARN = svg`<svg viewBox="0 0 48 36" aria-hidden="true">
  <ellipse cx="24" cy="32" rx="18" ry="3" fill="#000" opacity="0.2"/>
  <path d="M34 28 Q44 30 46 24 Q40 26 36 24" fill="none" stroke="#FF6FA5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="22" cy="19" r="12.5" fill="#FF6FA5" stroke=${INK} stroke-width="2.5"/>
  <path d="M12 14 Q22 22 32 12 M10 20 Q22 28 34 18 M14 27 Q24 29 31 25" fill="none" stroke="#FFC2DA" stroke-width="2" stroke-linecap="round"/>
</svg>`;

/** A pine cone, for the fox. */
export const PINE_CONE = svg`<svg viewBox="0 0 48 36" aria-hidden="true">
  <ellipse cx="24" cy="32" rx="18" ry="3" fill="#000" opacity="0.2"/>
  <g transform="rotate(-18 24 18)">
    <path d="M12 18 Q12 6 24 5 Q36 6 36 18 Q36 31 24 31 Q12 31 12 18 Z" fill="#9A6A3F" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M13 12 Q18 15 24 12 Q30 15 35 12 M12 18 Q18 21 24 18 Q30 21 36 18 M13 24 Q18 27 24 24 Q30 27 35 24" fill="none" stroke="#C99663" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M24 5 L24 2" stroke=${INK} stroke-width="2.5" stroke-linecap="round"/>
  </g>
</svg>`;

/** A pot of honey, for the bear. */
export const HONEY_POT = svg`<svg viewBox="0 0 48 40" aria-hidden="true">
  <ellipse cx="24" cy="36" rx="18" ry="3" fill="#000" opacity="0.2"/>
  <path d="M10 14 Q6 32 14 34 H34 Q42 32 38 14 Z" fill="#F5B83D" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M9 14 H39 V9 H9 Z" fill="#8A5A2B" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M10 14 Q12 22 15 20 Q17 25 20 20 Q23 24 26 20 Q30 23 33 19 Q36 22 38 14 Z" fill="#E8961E" stroke=${INK} stroke-width="1.8" stroke-linejoin="round"/>
  <rect x="15" y="23" width="18" height="8" rx="3" fill="#FFF1D6" stroke=${INK} stroke-width="1.6"/>
  <path d="M24 30.4 C19 27 19 24.6 21.6 24.6 C23 24.6 24 25.6 24 26.4 C24 25.6 25 24.6 26.4 24.6 C29 24.6 29 27 24 30.4 Z" fill="#E8505B" stroke=${INK} stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M13 20 Q12 28 15 31" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
</svg>`;

/** A ball of glitter, for the slime. */
export const GLITTER_BALL = svg`<svg viewBox="0 0 48 40" aria-hidden="true">
  <ellipse cx="24" cy="36" rx="16" ry="3" fill="#000" opacity="0.2"/>
  <circle cx="24" cy="20" r="14" fill="#B98CFF" stroke=${INK} stroke-width="2.5"/>
  <path d="M14 14 Q24 8 34 14 M11 22 Q24 30 37 22 M18 9 L18 31 M30 9 L30 31" fill="none" stroke="#E6D4FF" stroke-width="1.6" opacity="0.7"/>
  <path d="M17 12 Q20 9 24 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
  <path d="M36 8 l1.2 2.6 2.6 1.2 -2.6 1.2 -1.2 2.6 -1.2 -2.6 -2.6 -1.2 2.6 -1.2 z" fill="#FFE45C"/>
  <path d="M10 12 l.9 2 2 .9 -2 .9 -.9 2 -.9 -2 -2 -.9 2 -.9 z" fill="#fff"/>
</svg>`;

/** A picture in a frame, for the wall. */
export const PICTURE = svg`<svg viewBox="0 0 44 52" aria-hidden="true">
  <path d="M22 2 L6 10 M22 2 L38 10" fill="none" stroke=${INK} stroke-width="2" stroke-linecap="round" opacity="0.5"/>
  <rect x="4" y="8" width="36" height="40" rx="3" fill="#C98A5A" stroke=${INK} stroke-width="2.5"/>
  <rect x="9" y="13" width="26" height="30" rx="1.5" fill="#BDE7FF" stroke=${INK} stroke-width="1.8"/>
  <circle cx="27" cy="21" r="4.6" fill="#FFE45C" stroke=${INK} stroke-width="1.6"/>
  <path d="M9 43 L9 34 Q16 26 22 34 Q28 28 35 35 L35 43 Z" fill="#6FCF7F" stroke=${INK} stroke-width="1.8" stroke-linejoin="round"/>
</svg>`;

/** A round wall clock. */
export const CLOCK = svg`<svg viewBox="0 0 44 44" aria-hidden="true">
  <circle cx="22" cy="22" r="19" fill="#FFF1D6" stroke=${INK} stroke-width="3"/>
  <circle cx="22" cy="22" r="14.5" fill="#fff" stroke=${INK} stroke-width="1.4"/>
  <path d="M22 9 V12 M22 32 V35 M9 22 H12 M32 22 H35" stroke=${INK} stroke-width="2" stroke-linecap="round"/>
  <path d="M22 22 V14" stroke=${INK} stroke-width="2.6" stroke-linecap="round"/>
  <path d="M22 22 L28 25" stroke="#E8505B" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="22" cy="22" r="2" fill=${INK}/>
</svg>`;

/** A plant in a pot, for the floor. */
export const PLANT = svg`<svg viewBox="0 0 40 64" aria-hidden="true">
  <ellipse cx="20" cy="60" rx="15" ry="3" fill="#000" opacity="0.2"/>
  <path d="M20 40 Q8 34 7 16 Q19 18 20 40 Z" fill="#4FB36B" stroke=${INK} stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M20 40 Q32 34 33 14 Q21 16 20 40 Z" fill="#6FCF7F" stroke=${INK} stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M20 40 Q15 24 20 6 Q26 24 20 40 Z" fill="#3E9E5B" stroke=${INK} stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M9 40 H31 L28 58 H12 Z" fill="#E08A5B" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M8 40 H32 V45 H8 Z" fill="#F2A878" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

/** A pillow: it lies on the bed. The picture is wide and the room sizes it by the bed. */
export const PILLOW = svg`<svg viewBox="0 0 48 28" aria-hidden="true">
  <path d="M5 8 Q24 2 43 8 Q46 14 43 20 Q24 26 5 20 Q2 14 5 8 Z" fill="#FF8FB5" stroke=${INK} stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="24" cy="14" r="2.2" fill="#FFE0EC" stroke=${INK} stroke-width="1.4"/>
  <path d="M24 14 L9 9 M24 14 L9 19 M24 14 L39 9 M24 14 L39 19" stroke=${INK} stroke-width="1.2" opacity="0.35"/>
</svg>`;

/** A flower: it stands at the rim of a bowl. The picture is square and the room sizes it by the bowl. */
export const FLOWER = svg`<svg viewBox="0 0 24 32" aria-hidden="true">
  <path d="M12 14 Q11 24 12 31" fill="none" stroke="#3E9E5B" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M12 24 Q5 22 4 17 Q10 17 12 24 Z" fill="#6FCF7F" stroke=${INK} stroke-width="1.5" stroke-linejoin="round"/>
  <g fill="#FFB3D1" stroke=${INK} stroke-width="1.6">
    <circle cx="12" cy="5" r="3.6"/><circle cx="18" cy="10" r="3.6"/><circle cx="6" cy="10" r="3.6"/><circle cx="9" cy="16" r="3.6"/><circle cx="15" cy="16" r="3.6"/>
  </g>
  <circle cx="12" cy="11" r="3.4" fill="#FFE45C" stroke=${INK} stroke-width="1.6"/>
</svg>`;
