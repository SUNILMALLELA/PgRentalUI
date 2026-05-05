import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getOwnerBookings, updateBookingStatus } from "../services/bookingService";
import StatusBadge from "../../../components/StatusBadge";
import EmptyState  from "../../../components/EmptyState";
import ErrorBanner from "../../../components/ErrorBanner";

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : null;

/* ── Confirm modal ── */
function ConfirmModal({ action, pgTitle, tenantName, onConfirm, onCancel, loading }) {
  const isApprove = action === "APPROVED";
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", zIndex:50, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}
      onClick={(e) => e.target===e.currentTarget && onCancel()}>
      <div style={{ background:"#fff", borderRadius:16, padding:"28px", width:"100%", maxWidth:400, boxShadow:"0 20px 60px rgba(0,0,0,.18)" }}>
        <div style={{ width:48, height:48, borderRadius:"50%", background:isApprove?"#D1FAE5":"#FEE2E2", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", fontSize:20 }}>
          {isApprove ? "✓" : "✕"}
        </div>
        <h3 style={{ fontSize:17, fontWeight:600, color:"#111827", textAlign:"center", marginBottom:8 }}>
          {isApprove ? "Approve this request?" : "Reject this request?"}
        </h3>
        <p style={{ fontSize:14, color:"#6b7280", textAlign:"center", marginBottom:24, lineHeight:1.6 }}>
          {isApprove
            ? <>Approving <strong>{tenantName||"the tenant"}</strong>'s visit to <strong>{pgTitle}</strong>.</>
            : <>Rejecting <strong>{tenantName||"the tenant"}</strong>'s request for <strong>{pgTitle}</strong>.</>
          }
        </p>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={onCancel} style={{ flex:1, padding:"10px 18px", borderRadius:8, border:"1px solid #e5e7eb", background:"#fff", color:"#374151", fontSize:14, fontWeight:500, cursor:"pointer" }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading}
            style={{ flex:1, padding:"10px 18px", borderRadius:8, border:"none", background:isApprove?"#059669":"#dc2626", color:"#fff", fontSize:14, fontWeight:500, cursor:loading?"not-allowed":"pointer", opacity:loading?.7:1 }}>
            {loading ? "Processing…" : isApprove ? "Approve" : "Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

function BookingCard({ booking, index, onAction }) {
  const [hovered, setHovered] = useState(false);
  const isPending = booking.status === "PENDING";

  return (
    <div style={{ ...S.card, ...(hovered?S.cardHover:{}), display:"flex", overflow:"hidden" }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div style={{ width:4, flexShrink:0, background: booking.status==="APPROVED"?"#10B981":booking.status==="REJECTED"?"#EF4444":"#F59E0B" }}/>
      <div style={{ flex:1, padding:"14px 18px", minWidth:0 }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10, marginBottom:8 }}>
          <div style={{ fontSize:15, fontWeight:600, color:"#111827", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>
            {booking.pgTitle}
          </div>
          <StatusBadge status={booking.status}/>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:14, marginBottom:10, fontSize:13, color:"#6b7280" }}>
          {booking.tenantName  && <span>👤 {booking.tenantName}</span>}
          {booking.location    && <span>📍 {booking.location}</span>}
          {booking.visitDate   && <span>📅 Visit: {fmtDate(booking.visitDate)}</span>}
          {booking.createdAt   && <span>🕐 Requested: {fmtDate(booking.createdAt)}</span>}
        </div>
        {booking.note && (
          <div style={{ background:"#F8FAFC", border:"1px solid #e5e7eb", color:"#374151", fontSize:13, padding:"8px 11px", borderRadius:8, marginBottom:12, lineHeight:1.5 }}>
            💬 {booking.note}
          </div>
        )}
        {isPending ? (
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => onAction(booking.bookingId,"APPROVED",booking.pgTitle,booking.tenantName)}
              style={{ background:"#F0FDF4", color:"#065F46", border:"1px solid #A7F3D0", padding:"7px 14px", borderRadius:8, fontSize:13, fontWeight:600, cursor:"pointer" }}>
              ✓ Approve
            </button>
            <button onClick={() => onAction(booking.bookingId,"REJECTED",booking.pgTitle,booking.tenantName)}
              style={{ background:"#FEF2F2", color:"#991B1B", border:"1px solid #FECACA", padding:"7px 14px", borderRadius:8, fontSize:13, fontWeight:600, cursor:"pointer" }}>
              ✕ Reject
            </button>
          </div>
        ) : (
          <div style={{ fontSize:12, color:"#9ca3af", fontStyle:"italic" }}>
            {booking.status==="APPROVED" && "✓ You approved this visit request."}
            {booking.status==="REJECTED" && "✕ You rejected this visit request."}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OwnerBookings() {
  const [bookings,     setBookings]    = useState([]);
  const [loading,      setLoading]     = useState(true);
  const [error,        setError]       = useState(null);
  const [filter,       setFilter]      = useState("ALL");
  const [search,       setSearch]      = useState("");
  const [confirm,      setConfirm]     = useState(null);
  const [actionLoading,setActLoading]  = useState(false);
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true); setError(null);
    try   { const r = await getOwnerBookings(); setBookings(r.data); }
    catch { setError("Could not load booking requests. Please try again."); }
    finally { setLoading(false); }
  };

  const handleAction = (id, action, pgTitle, tenantName) => setConfirm({ id, action, pgTitle, tenantName });

  const handleConfirmed = async () => {
    if (!confirm) return;
    setActLoading(true);
    try {
      await updateBookingStatus(confirm.id, confirm.action);
      setConfirm(null);
      await load();
    } catch {
      setError("Action failed. Please try again.");
      setConfirm(null);
    } finally {
      setActLoading(false);
    }
  };

  const counts = {
    ALL:      bookings.length,
    PENDING:  bookings.filter((b)=>b.status==="PENDING").length,
    APPROVED: bookings.filter((b)=>b.status==="APPROVED").length,
    REJECTED: bookings.filter((b)=>b.status==="REJECTED").length,
  };

  const visible = bookings
    .filter((b) => filter==="ALL" || b.status===filter)
    .filter((b) => !search || b.pgTitle?.toLowerCase().includes(search.toLowerCase()) || b.tenantName?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={S.page}>
      <style>{`@keyframes pgPulse{0%,100%{opacity:1}50%{opacity:.45}} @keyframes ofade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}} .ocard{animation:ofade .3s ease forwards}`}</style>

      {confirm && <ConfirmModal {...confirm} loading={actionLoading} onConfirm={handleConfirmed} onCancel={() => setConfirm(null)}/>}

      <div style={S.header}>
        <div>
          <h1 style={S.title}>Booking Requests</h1>
          <p style={S.subtitle}>Review and manage visit requests from tenants</p>
        </div>
        <button onClick={() => navigate("/home/listings/new")} style={S.btnPrimary}>+ Add Listing</button>
      </div>

      {/* Pending alert */}
      {!loading && counts.PENDING > 0 && (
        <div style={{ display:"flex", alignItems:"center", gap:8, background:"#FEF3C7", border:"1px solid #FDE68A", color:"#92400E", borderRadius:10, padding:"10px 14px", fontSize:13, fontWeight:500, marginBottom:18 }}>
          🕐 You have <strong>{counts.PENDING}</strong> pending request{counts.PENDING>1?"s":""} waiting.
          <button onClick={() => setFilter("PENDING")} style={{ marginLeft:"auto", background:"#92400E", color:"#fff", border:"none", padding:"4px 12px", borderRadius:6, fontSize:12, fontWeight:600, cursor:"pointer" }}>
            View pending
          </button>
        </div>
      )}

      {/* Filter pills */}
      {!loading && bookings.length > 0 && (
        <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
          {[["ALL","All requests","#6366f1"],["PENDING","Pending","#F59E0B"],["APPROVED","Approved","#10B981"],["REJECTED","Rejected","#EF4444"]].map(([key,label,dot]) => (
            <button key={key} onClick={() => setFilter(key)}
              style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"7px 14px", borderRadius:99, border:`1px solid ${filter===key?"#3730a3":"#e5e7eb"}`, background:filter===key?"#3730a3":"#fff", color:filter===key?"#fff":"#374151", fontSize:13, fontWeight:500, cursor:"pointer" }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:filter===key?"#fff":dot }}/>
              {label} <span style={{ fontSize:11, fontWeight:700, padding:"1px 7px", borderRadius:99, background:filter===key?"rgba(255,255,255,.25)":"#f3f4f6", color:filter===key?"#fff":"#6b7280" }}>{counts[key]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      {!loading && bookings.length > 0 && (
        <div style={{ position:"relative", marginBottom:18 }}>
          <input type="text" placeholder="Search by PG name, tenant name or location…" value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width:"100%", padding:"9px 36px 9px 12px", borderRadius:10, border:"1px solid #e5e7eb", fontSize:14, color:"#111827", background:"#fff", outline:"none", boxSizing:"border-box" }}/>
          {search && <button onClick={() => setSearch("")} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#9ca3af", fontSize:13 }}>✕</button>}
        </div>
      )}

      {!loading && visible.length > 0 && (
        <p style={{ fontSize:13, color:"#9ca3af", marginBottom:12 }}>Showing {visible.length} of {bookings.length} request{bookings.length!==1?"s":""}</p>
      )}

      {error && <ErrorBanner message={error} onRetry={load}/>}

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {loading
          ? Array.from({ length:3 }).map((_,i) => <div key={i} style={{ ...S.card, height:110, background:"#f3f4f6", animation:"pgPulse 1.4s ease-in-out infinite", borderRadius:14 }}/>)
          : visible.length===0
            ? <EmptyState
                title={bookings.length===0?"No requests yet":"No results found"}
                sub={bookings.length===0?"You haven't received any booking requests yet.":"Try adjusting your search or filter."}
                action={bookings.length===0
                  ? { label:"My Listings", onClick:() => navigate("/home/listings") }
                  : { label:"Clear filters", onClick:() => { setFilter("ALL"); setSearch(""); } }
                }/>
            : visible.map((b,i) => (
                <div key={b.bookingId} className="ocard" style={{ animationDelay:`${i*.05}s` }}>
                  <BookingCard booking={b} index={i} onAction={handleAction}/>
                </div>
              ))
        }
      </div>
    </div>
  );
}

const S = {
  page:      { padding:"28px 32px", maxWidth:860, margin:"0 auto", fontFamily:"'DM Sans',system-ui,sans-serif" },
  header:    { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:22 },
  title:     { fontSize:24, fontWeight:600, color:"#111827", margin:0 },
  subtitle:  { fontSize:14, color:"#6b7280", marginTop:4 },
  card:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, transition:"border-color .15s, box-shadow .15s" },
  cardHover: { borderColor:"#a5b4fc", boxShadow:"0 4px 18px rgba(99,102,241,.09)" },
  btnPrimary:{ background:"#3730a3", color:"#fff", border:"none", padding:"9px 18px", borderRadius:8, fontSize:14, fontWeight:500, cursor:"pointer" },
};
