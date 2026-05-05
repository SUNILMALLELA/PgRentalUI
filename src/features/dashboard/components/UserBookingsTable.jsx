import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserBookings } from "../services/dashboardService";
import StatusBadge from "../../../components/StatusBadge";
import ErrorBanner from "../../../components/ErrorBanner";

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "—";
const PER_PAGE = 8;

function Skeleton() {
  return Array.from({ length: 5 }).map((_, i) => (
    <tr key={i}>
      {[1,2,3,4,5,6].map((j) => (
        <td key={j} style={S.td}>
          <div style={{ height:11, width:`${j===6?72:80}%`, borderRadius:6, background:"#f3f4f6", animation:"pgPulse 1.4s ease-in-out infinite" }}/>
        </td>
      ))}
    </tr>
  ));
}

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
    setLoading(true); setError(null);
    try   { const res = await getUserBookings(); setBookings(res.data); }
    catch { setError("Failed to load bookings."); }
    finally { setLoading(false); }
  };

  const filtered = bookings
    .filter((b) => status === "ALL" || b.status === status)
    .filter((b) => !search || [b.pgTitle, b.location, b.ownerPhone].some((v) => v?.toLowerCase().includes(search.toLowerCase())));

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <div style={S.card}>
      <style>{`@keyframes pgPulse{0%,100%{opacity:1}50%{opacity:.45}}`}</style>

      {/* Header */}
      <div style={S.cardHeader}>
        <div>
          <div style={S.cardTitle}>My Booking Requests</div>
          <div style={S.cardSubtitle}>{loading ? "Loading…" : `${filtered.length} records found`}</div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={load}                               style={S.btnOutline}>Refresh</button>
          <button onClick={() => navigate("/home/bookings")}   style={S.btnOutline}>View all →</button>
        </div>
      </div>

      {/* Controls */}
      <div style={S.controls}>
        <div style={{ position:"relative", flex:1 }}>
          <input type="text" placeholder="Search by PG name, location, phone…" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={S.searchInput}/>
          {search && <button onClick={() => setSearch("")} style={{ position:"absolute", right:8, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#9ca3af", fontSize:13 }}>✕</button>}
        </div>
        <div style={{ display:"flex", gap:5 }}>
          {["ALL","APPROVED","PENDING","REJECTED"].map((tab) => (
            <button key={tab} onClick={() => { setStatus(tab); setPage(1); }}
              style={{ padding:"5px 12px", borderRadius:99, fontSize:12, fontWeight:600, cursor:"pointer", border:"1px solid", transition:"all .15s",
                background: status===tab ? "#3730a3" : "#fff",
                color:      status===tab ? "#fff"    : "#6b7280",
                borderColor:status===tab ? "#3730a3" : "#e5e7eb",
              }}>
              {tab === "ALL" ? "All" : tab[0] + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {error && <div style={{ margin:"12px 20px" }}><ErrorBanner message={error} onRetry={load}/></div>}

      {/* Table */}
      <div style={{ overflowX:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", minWidth:600 }}>
          <thead>
            <tr style={{ background:"#f9fafb" }}>
              {["#","PG Name","Location","Owner Phone","Date","Status"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <Skeleton/> : paginated.length === 0 ? (
              <tr><td colSpan={6} style={{ ...S.td, textAlign:"center", padding:"48px 0", color:"#9ca3af" }}>No bookings match your filters</td></tr>
            ) : paginated.map((b, i) => {
              const rowBg = i%2===0 ? "#fff" : "#fafafa";
              return (
                <tr key={b.bookingId} style={{ background:rowBg }}
                  onMouseEnter={(e) => (e.currentTarget.style.background="#F5F3FF")}
                  onMouseLeave={(e) => (e.currentTarget.style.background=rowBg)}>
                  <td style={{ ...S.td, color:"#9ca3af", fontSize:12, fontWeight:600 }}>#{b.bookingId}</td>
                  <td style={{ ...S.td, fontWeight:600, color:"#111827", maxWidth:160, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.pgTitle}</td>
                  <td style={{ ...S.td, color:"#6b7280" }}>{b.location || "—"}</td>
                  <td style={{ ...S.td, color:"#6b7280" }}>{b.ownerPhone || "—"}</td>
                  <td style={{ ...S.td, color:"#6b7280" }}>{fmtDate(b.createdAt)}</td>
                  <td style={S.td}><StatusBadge status={b.status}/></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div style={S.pagination}>
          <span style={{ fontSize:13, color:"#9ca3af" }}>Page {page} of {totalPages}</span>
          <div style={{ display:"flex", gap:4 }}>
            <button onClick={() => setPage((p)=>Math.max(1,p-1))} disabled={page===1} style={{ ...S.pageBtn, opacity:page===1?.4:1 }}>‹</button>
            {Array.from({ length:totalPages }).map((_,i) => (
              <button key={i} onClick={() => setPage(i+1)}
                style={{ ...S.pageBtn, background:page===i+1?"#3730a3":"#fff", color:page===i+1?"#fff":"#6b7280", borderColor:page===i+1?"#3730a3":"#e5e7eb" }}>
                {i+1}
              </button>
            ))}
            <button onClick={() => setPage((p)=>Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ ...S.pageBtn, opacity:page===totalPages?.4:1 }}>›</button>
          </div>
        </div>
      )}
    </div>
  );
}

const S = {
  card:       { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden", fontFamily:"'DM Sans',system-ui,sans-serif" },
  cardHeader: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"20px 20px 16px", borderBottom:"1px solid #f3f4f6" },
  cardTitle:  { fontSize:15, fontWeight:600, color:"#111827", marginBottom:3 },
  cardSubtitle:{ fontSize:13, color:"#9ca3af" },
  controls:   { display:"flex", gap:10, padding:"12px 20px", alignItems:"center", flexWrap:"wrap", borderBottom:"1px solid #f3f4f6", background:"#fafafa" },
  searchInput:{ width:"100%", padding:"7px 28px 7px 12px", borderRadius:8, border:"1px solid #e5e7eb", fontSize:13, color:"#111827", background:"#fff", outline:"none", boxSizing:"border-box" },
  th:         { padding:"10px 16px", fontSize:11, fontWeight:700, color:"#6b7280", textAlign:"left", textTransform:"uppercase", letterSpacing:"0.05em", borderBottom:"1px solid #f3f4f6", whiteSpace:"nowrap" },
  td:         { padding:"13px 16px", fontSize:13, color:"#374151", borderBottom:"1px solid #f9fafb", verticalAlign:"middle" },
  pagination: { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 20px", borderTop:"1px solid #f3f4f6" },
  pageBtn:    { width:30, height:30, borderRadius:6, border:"1px solid #e5e7eb", background:"#fff", color:"#6b7280", fontSize:13, fontWeight:500, cursor:"pointer", display:"inline-flex", alignItems:"center", justifyContent:"center" },
  btnOutline: { background:"#fff", color:"#374151", border:"1px solid #e5e7eb", padding:"7px 14px", borderRadius:8, fontSize:13, fontWeight:500, cursor:"pointer" },
};
