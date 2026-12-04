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
