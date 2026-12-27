export function moveId<T>(ids: T[], id: T, direction: -1 | 1) {
  const index = ids.indexOf(id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= ids.length) return ids;
  const copy = [...ids];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

export function moveWithinGroup(allIds: number[], groupIds: number[], id: number, direction: -1 | 1) {
  const groupIndex = groupIds.indexOf(id);
  const swapId = groupIds[groupIndex + direction];
  if (groupIndex < 0 || swapId == null) return allIds;
  const next = [...allIds];
  const from = next.indexOf(id);
  const to = next.indexOf(swapId);
  if (from < 0 || to < 0) return allIds;
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
