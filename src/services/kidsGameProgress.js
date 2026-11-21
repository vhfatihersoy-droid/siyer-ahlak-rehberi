// A replay is practice. Previously earned rewards must remain earned exactly once.
export function awardGameProgress(earnedIds, id, points) {
  if (earnedIds.includes(id)) return { ids: earnedIds, points: 0 };
  return { ids: [...earnedIds, id], points };
}

export function matchingRounds(pairs, size = 3) {
  return Array.from({ length: Math.ceil(pairs.length / size) }, (_, i) => pairs.slice(i * size, (i + 1) * size));
}

export function cleanClue(clue) {
  return clue.replace(/^(?:\d+\.\s*İpucu|Clue\s*\d+|\d+\.\s*Clue)\s*:\s*/iu, '').trim();
}
