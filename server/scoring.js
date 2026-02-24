const { normalize } = require('./util');

function scoreCandidate(c, listenedSet, savedSet) {
  const match = Number(c.match) || 0;
  const listenedPenalty = listenedSet.has(normalize(c.name)) ? 0.6 : 0;
  return 1.0 * match - listenedPenalty;
}

function filterAndRank(seedName, candidates, blSet, listenedSet, savedSet) {
  const seedNorm = normalize(seedName);
  const filtered = candidates.filter(c => {
    const n = normalize(c.name);
    if (!n) return false;
    if (n === seedNorm) return false;
    if (blSet.has(n)) return false;
    if (savedSet.has(n)) return false; // never suggest artists already on listen list
    return true;
  });
  return filtered
    .map(c => ({ ...c, score: scoreCandidate(c, listenedSet, savedSet) }))
    .sort((a, b) => b.score - a.score);
}

module.exports = { scoreCandidate, filterAndRank };
