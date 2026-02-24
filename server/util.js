/** Normalize artist name for comparison and DB lookups */
function normalize(s) {
  return (s || '').toString().trim().toLowerCase();
}

module.exports = { normalize };
