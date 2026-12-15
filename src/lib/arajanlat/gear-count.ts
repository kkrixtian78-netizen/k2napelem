/** Azonos katalógustételek mennyisége, a felvitel sorrendjében. */
export function countCatalogIds(ids: string[]): Array<{ id: string; quantity: number }> {
  const counts = new Map<string, number>();
  for (const raw of ids) {
    const id = String(raw || '').trim();
    if (!id || id === 'bat-none') continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts].map(([id, quantity]) => ({ id, quantity }));
}
