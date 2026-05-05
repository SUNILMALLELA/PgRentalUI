/**
 * EmptyState — shows a centred illustration + message.
 * Usage: <EmptyState title="No PGs found" sub="Try a different search." action={{ label:"Browse", onClick: fn }} />
 */
export default function EmptyState({ title, sub, action }) {
  return (
    <div style={{
      textAlign: "center", padding: "60px 20px",
      background: "#fff", border: "1px solid #e5e7eb",
      borderRadius: 14, display: "flex",
      flexDirection: "column", alignItems: "center", gap: 4,
    }}>
      <svg width="52" height="52" fill="none" stroke="#d1d5db" strokeWidth="1.2" viewBox="0 0 24 24">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
      <p style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginTop: 12 }}>{title}</p>
      {sub && <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 12 }}>{sub}</p>}
      {action && (
        <button
          onClick={action.onClick}
          style={{
            marginTop: 8,
            background: "#3730a3", color: "#fff", border: "none",
            padding: "9px 18px", borderRadius: 8,
            fontSize: 14, fontWeight: 500, cursor: "pointer",
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
