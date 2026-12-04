/**
 * Repeats `items` in order until there are at least `min` entries. Only the first round is real
 * (`repeat: false`); the rest are visual filler. Keys are unique per slot.
 */
export function fillRing<T>(items: T[], min: number): { item: T; repeat: boolean; key: string }[] {
  if (items.length === 0) return [];
  const count = Math.max(min, items.length);
  return Array.from({ length: count }, (_, i) => ({
    item: items[i % items.length],
    repeat: i >= items.length,
    key: `slot-${i}`,
  }));
}

/** Smallest gap between neighbouring cards, measured centre to centre minus a card width. */
export const RING_GAP = 20; // px: what the owner-tuned narrow ring (260px cards, radius 280) shows at 6 slots

/**
 * The ring's radius for `slots` cards of `width`: the tuned `base`, or more once the slots no
 * longer fit, so the chord between neighbouring centres is at least `width + RING_GAP`.
 */
export function ringRadius(base: number, width: number, slots: number): number {
  if (slots < 2) return base;
  const needed = (width + RING_GAP) / (2 * Math.sin(Math.PI / slots));
  // Whole pixels; the epsilon keeps float noise (280.00000000000006) from rounding an exact fit up.
  return Math.max(base, Math.ceil(needed - 1e-6));
}
