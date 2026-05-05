/** Displays an error message with an optional retry button. */
export default function ErrorBanner({ message, onRetry }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: "#fef2f2", border: "1px solid #fecaca",
      color: "#991b1b", borderRadius: 8,
      padding: "12px 16px", fontSize: 14, marginBottom: 16,
    }}>
      <span>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: "#fff", color: "#374151",
            border: "1px solid #e5e7eb",
            padding: "4px 12px", borderRadius: 7,
            fontSize: 13, fontWeight: 500, cursor: "pointer",
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
}
