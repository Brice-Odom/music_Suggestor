const db = require('./db');
const { getSimilarArtists } = require('./lastfm');
const {
  normalize,
  getBlacklistedNormalizedSet,
  getListenedNormalizedSet,
  getSavedNormalizedSet,
  getFullState
} = require('./state');
const { filterAndRank } = require('./scoring');

function mountRoutes(app) {
  app.get('/recommend', async (req, res) => {
    const artist = req.query.artist;
    if (!artist) return res.status(400).json({ error: 'Missing artist query parameter' });
    try {
      const candidates = await getSimilarArtists(artist);
      const blSet = await getBlacklistedNormalizedSet();
      const listenedSet = await getListenedNormalizedSet();
      const savedSet = await getSavedNormalizedSet();
      const results = filterAndRank(artist, candidates, blSet, listenedSet, savedSet)
        .map(c => ({
          name: c.name,
          match: c.match,
          score: c.score,
          deprioritized: listenedSet.has(normalize(c.name)),
          saved: savedSet.has(normalize(c.name))
        }));
      res.json({ seed: artist, recommendations: results });
    } catch (err) {
      console.error('Error in /recommend:', err && err.message);
      res.status(500).json({ error: 'Failed to fetch recommendations' });
    }
  });

  app.post('/action/blacklist', async (req, res) => {
    const { artist } = req.body;
    if (!artist) return res.status(400).json({ error: 'Missing artist in body' });
    const normalized = normalize(artist);
    try {
      await db.query(
        `INSERT INTO blacklist (artist, normalized)
         SELECT $1, $2
         WHERE NOT EXISTS (SELECT 1 FROM blacklist WHERE normalized = $2)`,
        [artist, normalized]
      );
      res.json({ ok: true, action: 'blacklist_added', artist });
    } catch (err) {
      console.error('blacklist insert error:', err && err.message);
      res.status(500).json({ error: 'Failed to add blacklist' });
    }
  });

  app.delete('/action/blacklist', async (req, res) => {
    const artist = req.query.artist;
    if (!artist) return res.status(400).json({ error: 'Missing artist query parameter' });
    const normalized = normalize(artist);
    try {
      const result = await db.query('DELETE FROM blacklist WHERE normalized = $1', [normalized]);
      res.json({ ok: true, action: 'blacklist_removed', artist, deletedRows: result.rowCount });
    } catch (err) {
      console.error('blacklist delete error:', err && err.message);
      res.status(500).json({ error: 'Failed to remove blacklist' });
    }
  });

  app.post('/action/listened', async (req, res) => {
    const { artist } = req.body;
    if (!artist) return res.status(400).json({ error: 'Missing artist in body' });
    const normalized = normalize(artist);
    try {
      await db.query(
        'INSERT INTO listened (artist, normalized, listened_at) VALUES ($1, $2, now())',
        [artist, normalized]
      );
      res.json({ ok: true, action: 'listened_added', artist });
    } catch (err) {
      console.error('listened insert error:', err && err.message);
      res.status(500).json({ error: 'Failed to add listened' });
    }
  });

  app.delete('/action/listened', async (req, res) => {
    const artist = req.query.artist;
    if (!artist) return res.status(400).json({ error: 'Missing artist query parameter' });
    const normalized = normalize(artist);
    try {
      const result = await db.query('DELETE FROM listened WHERE normalized = $1', [normalized]);
      res.json({ ok: true, action: 'listened_removed', artist, deletedRows: result.rowCount });
    } catch (err) {
      console.error('listened delete error:', err && err.message);
      res.status(500).json({ error: 'Failed to remove listened' });
    }
  });

  app.post('/action/save', async (req, res) => {
    const { artist, seed } = req.body;
    if (!artist) return res.status(400).json({ error: 'Missing artist in body' });
    const normalized = normalize(artist);
    try {
      await db.query(
        `INSERT INTO saved (artist, normalized, seed)
         SELECT $1, $2, $3
         WHERE NOT EXISTS (SELECT 1 FROM saved WHERE normalized = $2)`,
        [artist, normalized, seed || null]
      );
      res.json({ ok: true, action: 'saved_added', artist, seed });
    } catch (err) {
      console.error('save insert error:', err && err.message);
      res.status(500).json({ error: 'Failed to add saved' });
    }
  });

  app.delete('/action/save', async (req, res) => {
    const artist = req.query.artist;
    if (!artist) return res.status(400).json({ error: 'Missing artist query parameter' });
    const normalized = normalize(artist);
    try {
      const result = await db.query('DELETE FROM saved WHERE normalized = $1', [normalized]);
      res.json({ ok: true, action: 'saved_removed', artist, deletedRows: result.rowCount });
    } catch (err) {
      console.error('save delete error:', err && err.message);
      res.status(500).json({ error: 'Failed to remove saved' });
    }
  });

  app.get('/state', async (req, res) => {
    try {
      const state = await getFullState();
      res.json(state);
    } catch (err) {
      console.error('state fetch error:', err);
      res.status(500).json({ error: 'Failed to fetch state' });
    }
  });
}

module.exports = { mountRoutes };
