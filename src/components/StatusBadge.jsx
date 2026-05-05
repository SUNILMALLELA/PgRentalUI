/**
 * StatusBadge — reusable pill for PENDING / APPROVED / REJECTED.
 * Usage: <StatusBadge status="APPROVED" />
 */
const CONFIG = {
  APPROVED:  { label: "Approved",  bg: "#D1FAE5", color: "#065F46", dot: "#10B981", border: "#A7F3D0" },
  PENDING:   { label: "Pending",   bg: "#FEF3C7", color: "#92400E", dot: "#F59E0B", border: "#FDE68A" },
  REJECTED:  { label: "Rejected",  bg: "#FEE2E2", color: "#991B1B", dot: "#EF4444", border: "#FECACA" },
  CANCELLED: { label: "Cancelled", bg: "#F3F4F6", color: "#6B7280", dot: "#9CA3AF", border: "#E5E7EB" },
};

export default function StatusBadge({ status }) {
  const cfg = CONFIG[status] || CONFIG.PENDING;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: cfg.bg, color: cfg.color,
      border: `1px solid ${cfg.border}`,
      fontSize: 11, fontWeight: 700,
      padding: "3px 10px", borderRadius: 99,
      flexShrink: 0,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}
