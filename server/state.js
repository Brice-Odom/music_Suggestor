const db = require('./db');
const { normalize } = require('./util');

async function getBlacklistedNormalizedSet() {
  const { rows } = await db.query('SELECT normalized FROM blacklist');
  return new Set(rows.map(r => r.normalized));
}

async function getListenedNormalizedSet() {
  const { rows } = await db.query('SELECT normalized FROM listened');
  return new Set(rows.map(r => r.normalized));
}

async function getSavedNormalizedSet() {
  const { rows } = await db.query('SELECT normalized FROM saved');
  return new Set(rows.map(r => r.normalized));
}

async function getFullState() {
  const [bl, listened, saved] = await Promise.all([
    db.query('SELECT id, artist, created_at, normalized FROM blacklist ORDER BY created_at DESC'),
    db.query('SELECT id, artist, listened_at, normalized FROM listened ORDER BY listened_at DESC'),
    db.query('SELECT id, artist, seed, created_at, normalized FROM saved ORDER BY created_at DESC')
  ]);
  return {
    blacklist: bl.rows,
    listened: listened.rows,
    saved: saved.rows
  };
}

module.exports = {
  normalize,
  getBlacklistedNormalizedSet,
  getListenedNormalizedSet,
  getSavedNormalizedSet,
  getFullState
};
