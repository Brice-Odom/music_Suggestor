import { useState, useEffect } from 'react';
import * as api from './api';
import RecCard from './components/RecCard';

function normalize(s) {
  return (s || '').trim().toLowerCase();
}

function spotifySearchUrl(name) {
  return `https://open.spotify.com/search/${encodeURIComponent(name)}`;
}

export default function App() {
  const [artist, setArtist] = useState('');
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stateView, setStateView] = useState({ blacklist: [], listened: [], saved: [] });
  const [lastSeed, setLastSeed] = useState('');
  const [activeTab, setActiveTab] = useState('discover');

  const isServerBlacklisted = (name) =>
    stateView.blacklist.some((x) => normalize(x.artist) === normalize(name));
  const isServerListened = (name) =>
    stateView.listened.some((x) => normalize(x.artist) === normalize(name));
  const isServerSaved = (name) =>
    stateView.saved.some((x) => normalize(x.artist) === normalize(name));

  async function getRecommendations(seed) {
    if (!seed?.trim()) return;
    setLastSeed(seed);
    setLoading(true);
    try {
      const list = await api.fetchRecommendations(seed);
      setRecs(list);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch recommendations. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  async function fetchState() {
    try {
      const state = await api.fetchState();
      setStateView(state);
      const blSet = new Set(state.blacklist.map((x) => normalize(x.artist)));
      const listenedSet = new Set(state.listened.map((x) => normalize(x.artist)));
      const savedSet = new Set(state.saved.map((x) => normalize(x.artist)));
      setRecs((prev) =>
        prev
          .filter((r) => {
            const n = normalize(r.name);
            if (blSet.has(n)) return false;
            if (savedSet.has(n)) return false;
            return true;
          })
          .map((r) => ({ ...r, deprioritized: listenedSet.has(normalize(r.name)) }))
      );
    } catch (err) {
      console.error('fetchState error', err);
    }
  }

  useEffect(() => {
    fetchState();
  }, []);

  async function toggleSave(name) {
    const wasSaved = isServerSaved(name);
    try {
      if (wasSaved) {
        await api.deleteSave(name);
      } else {
        await api.postSave(name, lastSeed || null);
        setRecs((prev) => prev.filter((r) => normalize(r.name) !== normalize(name)));
        setActiveTab('lists');
      }
      await fetchState();
    } catch (err) {
      console.error('toggleSave error', err);
      alert('Failed to toggle save (will-listen)');
    }
  }

  async function toggleBlacklist(name) {
    const wasBlacklisted = isServerBlacklisted(name);
    try {
      if (wasBlacklisted) {
        await api.deleteBlacklist(name);
      } else {
        await api.postBlacklist(name);
        setRecs((prev) => prev.filter((r) => normalize(r.name) !== normalize(name)));
        setActiveTab('lists');
      }
      await fetchState();
    } catch (err) {
      console.error('toggleBlacklist error', err);
      alert('Failed to toggle blacklist');
    }
  }

  const filteredRecs = recs.filter((r) => !isServerSaved(r.name));

  const tabButtonStyle = (tab) => ({
    padding: '6px 12px',
    borderRadius: 999,
    border: '1px solid #e5e7eb',
    background: activeTab === tab ? '#0f172a' : '#f9fafb',
    color: activeTab === tab ? '#f9fafb' : '#111827',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer'
  });

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>Music Recommender</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button type="button" style={tabButtonStyle('discover')} onClick={() => setActiveTab('discover')}>
          Discover
        </button>
        <button type="button" style={tabButtonStyle('lists')} onClick={() => setActiveTab('lists')}>
          My lists
        </button>
      </div>

      <div style={{ marginBottom: 8, color: '#555' }}>
        Do not suggest: {stateView.blacklist.length} · Listened: {stateView.listened.length} · Want to listen:{' '}
        {stateView.saved.length}
      </div>

      {activeTab === 'discover' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Enter artist name (e.g. Radiohead)"
              style={{ flex: 1, padding: '8px 10px', borderRadius: 6, border: '1px solid #ccc' }}
              onKeyDown={(e) => e.key === 'Enter' && getRecommendations(artist)}
            />
            <button onClick={() => getRecommendations(artist)} style={{ padding: '8px 12px' }}>
              Search
            </button>
            <button onClick={fetchState} style={{ padding: '8px 12px' }}>
              Sync state
            </button>
          </div>

          {loading && <div>Loading recommendations…</div>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
            {filteredRecs.map((r) => (
              <RecCard
                key={r.name}
                rec={r}
                serverListened={isServerListened(r.name)}
                serverBlacklisted={isServerBlacklisted(r.name)}
                serverSaved={isServerSaved(r.name)}
                onSave={() => toggleSave(r.name)}
                onBlacklist={() => toggleBlacklist(r.name)}
              />
            ))}
          </div>
        </>
      )}

      {activeTab === 'lists' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 8 }}>Want to listen</h2>
            {stateView.saved.length === 0 && <div style={{ color: '#6b7280', fontSize: 14 }}>Empty for now.</div>}
            {stateView.saved.map((row) => (
              <div
                key={row.id}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{row.artist}</div>
                  <a
                    href={spotifySearchUrl(row.artist)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 13, color: '#2563eb' }}
                  >
                    Open in Spotify
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSave(row.artist)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    fontSize: 13
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div>
            <h2 style={{ fontSize: 18, marginBottom: 8 }}>Do not suggest</h2>
            {stateView.blacklist.length === 0 && (
              <div style={{ color: '#6b7280', fontSize: 14 }}>Empty for now.</div>
            )}
            {stateView.blacklist.map((row) => (
              <div
                key={row.id}
                style={{
                  border: '1px solid #fee2e2',
                  borderRadius: 10,
                  padding: 10,
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{row.artist}</div>
                  <a
                    href={spotifySearchUrl(row.artist)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 13, color: '#2563eb' }}
                  >
                    Open in Spotify
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBlacklist(row.artist)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: 999,
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
                    fontSize: 13
                  }}
                >
                  Undo
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
