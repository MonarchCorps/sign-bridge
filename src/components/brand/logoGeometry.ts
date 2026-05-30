/**
 * SignBridge mark geometry (single source of truth).
 *
 * Faithful to the brand icon: a bold ear — drawn as a thick outer-ear outline
 * with a thinner inner ridge — wrapped over a raised, open signing hand whose
 * fingers reach up into the ear's opening. Authored on a 512x512 viewBox as
 * clean vectors so it scales from a 16px favicon to a full-screen hero without
 * pixelating. Logo.tsx, AnimatedLogo.tsx and app/icon.svg all derive from this.
 */

export const LOGO_VIEWBOX = 512;
export const LOGO_BG = "#241f1a"; // warm near-black, harmonizes with the ivory palette

/** The ear: a thick outer outline + a thinner inner ridge, open toward the hand. */
export const ARCS: { d: string; width: number }[] = [
  { d: "M164.1 242 A138 138 0 1 1 369 337.5", width: 30 },
  { d: "M225.3 219 A80 80 0 1 1 332.4 287.2", width: 17 },
];

/** Open raised hand: four fanned fingers + an angled thumb over a rounded palm. */
export interface Finger {
  x: number;
  y: number;
  w: number;
  h: number;
  rx: number;
  rot: number;
  ox: number;
  oy: number;
}

export const FINGERS: Finger[] = [
  { x: 178, y: 192, w: 30, h: 160, rx: 15, rot: -10, ox: 193, oy: 350 }, // index
  { x: 213, y: 176, w: 30, h: 176, rx: 15, rot: -3, ox: 228, oy: 350 }, // middle
  { x: 246, y: 189, w: 30, h: 163, rx: 15, rot: 5, ox: 261, oy: 350 }, // ring
  { x: 277, y: 214, w: 30, h: 138, rx: 15, rot: 14, ox: 291, oy: 350 }, // pinky
  { x: 169, y: 262, w: 32, h: 116, rx: 16, rot: -48, ox: 185, oy: 372 }, // thumb
];

export const PALM = { x: 158, y: 296, w: 150, h: 108, rx: 46 };
