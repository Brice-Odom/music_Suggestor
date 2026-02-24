export default function RecCard({
  rec,
  serverListened,
  serverBlacklisted,
  serverSaved,
  onSave,
  onBlacklist
}) {
  const Badge = ({ children, color = '#eee' }) => (
    <span style={{
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: 999,
      fontSize: 12,
      background: color,
      color: '#0f172a',
      marginRight: 8
    }}>{children}</span>
  );

  return (
    <div style={{
      border: '1px solid #e5e7eb',
      borderRadius: 10,
      padding: 12,
      background: '#fff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minHeight: 120
    }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{rec.name}</div>
        <div style={{ color: '#6b7280', marginTop: 6, fontSize: 13 }}>match: {rec.match}</div>

        <div style={{ marginTop: 10 }}>
          {serverBlacklisted && <Badge color="#fee2e2">Do not suggest</Badge>}
          {serverListened && <Badge color="#fffbeb">Listened</Badge>}
          {serverSaved && <Badge color="#fff7ed">Want to listen</Badge>}
          {rec.deprioritized && !serverListened && (
            <div style={{ marginTop: 8, color: '#b45309', fontSize: 13 }}>Marked listened (deprioritized)</div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button
          onClick={onSave}
          style={{
            flex: 1,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #f0d9c7',
            background: serverSaved ? '#fff7ed' : '#fff8f0',
            fontWeight: 700,
            color: '#92400e'
          }}
        >
          {serverSaved ? 'Remove from list' : 'Want to listen'}
        </button>

        <button
          onClick={onBlacklist}
          style={{
            flex: 1,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #f7caca',
            background: serverBlacklisted ? '#fff1f2' : '#fff8f8',
            fontWeight: 700,
            color: '#991b1b'
          }}
        >
          {serverBlacklisted ? 'Undo' : 'Do not suggest'}
        </button>
      </div>
    </div>
  );
}
