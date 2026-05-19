// src/features/dashboard/components/UserBookingsTable.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserBookings } from "../services/dashboardService";
import StatusBadge from "../../../components/StatusBadge";
import ErrorBanner from "../../../components/ErrorBanner";

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "—";

const PER_PAGE = 8;

/* ── Skeleton rows ───────────────────────────────────────────────────────── */
function Skeleton() {
  return Array.from({ length: 5 }).map((_, i) => (
    <tr key={i}>
      {[1, 2, 3, 4, 5, 6].map((j) => (
        <td key={j} style={S.td}>
          <div style={{
            height: 11,
            width: `${j === 6 ? 72 : 80}%`,
            borderRadius: 6,
            background: "#f3f4f6",
            animation: "pgPulse 1.4s ease-in-out infinite",
          }}/>
        </td>
      ))}
    </tr>
  ));
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function UserBookingsTable() {
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [search,   setSearch]   = useState("");
  const [status,   setStatus]   = useState("ALL");
  const [page,     setPage]     = useState(1);
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getUserBookings();
      setBookings(res.data);
    } catch {
      setError("Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Filter + paginate ── */
  const filtered = bookings
    .filter((b) => status === "ALL" || b.status === status)
    .filter((b) =>
      !search ||
      [b.pgTitle, b.location, b.ownerPhone].some((v) =>
        v?.toLowerCase().includes(search.toLowerCase())
      )
    );

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  /* ── Status tab pill ── */
  const STATUS_TABS = ["ALL", "APPROVED", "PENDING", "REJECTED"];

  /* ── Count badge per tab ── */
  const countFor = (s) =>
    s === "ALL"
      ? bookings.length
      : bookings.filter((b) => b.status === s).length;

  return (
    <div style={S.card}>
      <style>{`@keyframes pgPulse{0%,100%{opacity:1}50%{opacity:.45}}`}</style>

      {/* ── Card header ── */}
      <div style={S.cardHeader}>
        <div>
          <div style={S.cardTitle}>My Booking Requests</div>
          <div style={S.cardSubtitle}>
            {loading ? "Loading…" : `${filtered.length} record${filtered.length !== 1 ? "s" : ""} found`}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={load} style={S.btnOutline}>
            ↺ Refresh
          </button>
          <button
            onClick={() => navigate("/home/bookings")}
            style={S.btnOutline}
          >
            View all →
          </button>
        </div>
      </div>

      {/* ── Controls ── */}
      <div style={S.controls}>
        {/* Search */}
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <svg
            width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="#9ca3af" strokeWidth="2"
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}
          >
            <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Search by PG name, location, phone…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            onKeyDown={(e) => e.key === "Escape" && setSearch("")}
            style={{ ...S.searchInput, paddingLeft: 32 }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                position: "absolute", right: 8, top: "50%",
                transform: "translateY(-50%)",
                background: "none", border: "none",
                cursor: "pointer", color: "#9ca3af", fontSize: 13,
              }}
            >✕</button>
          )}
        </div>

        {/* Status tabs */}
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {STATUS_TABS.map((tab) => {
            const active = status === tab;
            const cnt    = countFor(tab);
            return (
              <button
                key={tab}
                onClick={() => { setStatus(tab); setPage(1); }}
                style={{
                  padding: "5px 12px",
                  borderRadius: 99,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px solid",
                  transition: "all .15s",
                  background:   active ? "#3730a3" : "#fff",
                  color:        active ? "#fff"    : "#6b7280",
                  borderColor:  active ? "#3730a3" : "#e5e7eb",
                  display: "flex", alignItems: "center", gap: 5,
                }}
              >
                {tab === "ALL" ? "All" : tab[0] + tab.slice(1).toLowerCase()}
                {/* Count bubble */}
                {cnt > 0 && (
                  <span style={{
                    fontSize: 10, fontWeight: 700,
                    padding: "0 5px", borderRadius: 99, lineHeight: "16px",
                    background: active ? "rgba(255,255,255,.25)" : "#f3f4f6",
                    color:      active ? "#fff" : "#6b7280",
                    minWidth: 16, textAlign: "center",
                  }}>
                    {cnt}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div style={{ margin: "12px 20px" }}>
          <ErrorBanner message={error} onRetry={load}/>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["#", "PG Name", "Location", "Owner Phone", "Visit Date", "Booked On", "Status"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <Skeleton/>
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={7} style={{
                  ...S.td, textAlign: "center",
                  padding: "48px 0", color: "#9ca3af",
                }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>📭</div>
                  No bookings match your filters
                </td>
              </tr>
            ) : (
              paginated.map((b, i) => {
                const rowBg = i % 2 === 0 ? "#fff" : "#fafafa";
                return (
                  <tr
                    key={b.bookingId}
                    style={{ background: rowBg }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#F5F3FF")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = rowBg)}
                  >
                    {/* ID */}
                    <td style={{ ...S.td, color: "#9ca3af", fontSize: 12, fontWeight: 600 }}>
                      #{b.bookingId}
                    </td>

                    {/* PG Title */}
                    <td style={{
                      ...S.td, fontWeight: 600, color: "#111827",
                      maxWidth: 160, overflow: "hidden",
                      textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {b.pgTitle}
                    </td>

                    {/* Location */}
                    <td style={{ ...S.td, color: "#6b7280" }}>
                      {b.location || "—"}
                    </td>

                    {/* Phone */}
                    <td style={{ ...S.td, color: "#6b7280" }}>
                      {b.ownerPhone || "—"}
                    </td>

                    {/* Visit date */}
                    <td style={{ ...S.td, color: "#6b7280" }}>
                      {b.visitDate
                        ? <span style={{
                            background: "#EEF2FF", color: "#3730a3",
                            padding: "2px 8px", borderRadius: 6,
                            fontSize: 12, fontWeight: 500,
                          }}>
                            {fmtDate(b.visitDate)}
                          </span>
                        : "—"
                      }
                    </td>

                    {/* Booked on */}
                    <td style={{ ...S.td, color: "#6b7280", fontSize: 12 }}>
                      {fmtDate(b.bookedAt || b.createdAt)}
                    </td>

                    {/* Status */}
                    <td style={S.td}>
                      <StatusBadge status={b.status}/>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {!loading && totalPages > 1 && (
        <div style={S.pagination}>
          <span style={{ fontSize: 13, color: "#9ca3af" }}>
            Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
          </span>

          <div style={{ display: "flex", gap: 4 }}>
            {/* Prev */}
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{ ...S.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
            >‹</button>

            {/* Page numbers */}
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                style={{
                  ...S.pageBtn,
                  background:   page === i + 1 ? "#3730a3" : "#fff",
                  color:        page === i + 1 ? "#fff"    : "#6b7280",
                  borderColor:  page === i + 1 ? "#3730a3" : "#e5e7eb",
                  fontWeight:   page === i + 1 ? 700 : 400,
                }}
              >
                {i + 1}
              </button>
            ))}

            {/* Next */}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{ ...S.pageBtn, opacity: page === totalPages ? 0.4 : 1 }}
            >›</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Styles ──────────────────────────────────────────────────────────────── */
const S = {
  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    overflow: "hidden",
    fontFamily: "'DM Sans',system-ui,sans-serif",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "20px 20px 16px",
    borderBottom: "1px solid #f3f4f6",
  },
  cardTitle:   { fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 3 },
  cardSubtitle:{ fontSize: 13, color: "#9ca3af" },
  controls: {
    display: "flex", gap: 10,
    padding: "12px 20px",
    alignItems: "center",
    flexWrap: "wrap",
    borderBottom: "1px solid #f3f4f6",
    background: "#fafafa",
  },
  searchInput: {
    width: "100%",
    padding: "7px 28px 7px 12px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    fontSize: 13,
    color: "#111827",
    background: "#fff",
    outline: "none",
    boxSizing: "border-box",
  },
  th: {
    padding: "10px 16px",
    fontSize: 11,
    fontWeight: 700,
    color: "#6b7280",
    textAlign: "left",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "1px solid #f3f4f6",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "13px 16px",
    fontSize: 13,
    color: "#374151",
    borderBottom: "1px solid #f9fafb",
    verticalAlign: "middle",
  },
  pagination: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 20px",
    borderTop: "1px solid #f3f4f6",
  },
  pageBtn: {
    width: 30, height: 30,
    borderRadius: 6,
    border: "1px solid #e5e7eb",
    background: "#fff",
    color: "#6b7280",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all .15s",
  },
  btnOutline: {
    background: "#fff",
    color: "#374151",
    border: "1px solid #e5e7eb",
    padding: "7px 14px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
};
