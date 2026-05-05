import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyBookings } from "../services/bookingService";
import StatusBadge from "../../../components/StatusBadge";
import EmptyState  from "../../../components/EmptyState";
import ErrorBanner from "../../../components/ErrorBanner";

const GRADIENTS = [
  "linear-gradient(135deg,#c7d2fe,#a5f3fc)",
  "linear-gradient(135deg,#fce7f3,#fbcfe8)",
  "linear-gradient(135deg,#d1fae5,#a7f3d0)",
  "linear-gradient(135deg,#fef3c7,#fde68a)",
  "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
  "linear-gradient(135deg,#cffafe,#a5f3fc)",
];

const INFO_MSG = {
  APPROVED: { bg:"#F0FDF4", color:"#065F46", text:"Your visit has been approved — the owner will contact you shortly." },
  REJECTED: { bg:"#FEF2F2", color:"#991B1B", text:"This request was declined. You can explore and book other PGs." },
  PENDING:  { bg:"#FFFBEB", color:"#92400E", text:"Awaiting owner confirmation. We'll notify you once confirmed." },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : null;

function SkeletonCard() {
  return (
    <div style={{ ...S.card, display:"flex", overflow:"hidden", minHeight:100 }}>
      <div style={{ width:4, background:"#f3f4f6", flexShrink:0 }}/>
      <div style={{ width:88, background:"#f3f4f6", flexShrink:0, animation:"pgPulse 1.4s ease-in-out infinite" }}/>
      <div style={{ flex:1, padding:"16px 20px" }}>
        {[55,35,72].map((w,i) => <div key={i} style={{ height:11, width:`${w}%`, borderRadius:6, background:"#f3f4f6", marginBottom:10, animation:"pgPulse 1.4s ease-in-out infinite", animationDelay:`${i*.1}s` }}/>)}
      </div>
    </div>
  );
}

function BookingCard({ booking, index }) {
  const [hovered, setHovered] = useState(false);
  const msg  = INFO_MSG[booking.status];
  const grad = GRADIENTS[index % GRADIENTS.length];

  return (
    <div style={{ ...S.card, ...(hovered?S.cardHover:{}), display:"flex", overflow:"hidden" }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div style={{ width:4, flexShrink:0, background: booking.status==="APPROVED"?"#10B981":booking.status==="REJECTED"?"#EF4444":"#F59E0B" }}/>
      <div style={{ width:88, flexShrink:0, background:grad, display:"flex", alignItems:"center", justifyContent:"center" }}>
        🏠
      </div>
      <div style={{ flex:1, padding:"14px 18px", minWidth:0 }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10, marginBottom:8 }}>
          <div style={{ fontSize:15, fontWeight:600, color:"#111827", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", flex:1 }}>
            {booking.pgTitle}
          </div>
          <StatusBadge status={booking.status}/>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:14, marginBottom:10, fontSize:13, color:"#6b7280" }}>
          {booking.location  && <span>📍 {booking.location}</span>}
          {booking.visitDate && <span>📅 Visit: {fmtDate(booking.visitDate)}</span>}
        </div>
        {msg && (
          <div style={{ display:"flex", alignItems:"center", gap:6, background:msg.bg, color:msg.color, fontSize:12, fontWeight:500, padding:"6px 10px", borderRadius:7 }}>
            {msg.text}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [error,    setError]      = useState(null);
  const [filter,   setFilter]     = useState("ALL");
  const [search,   setSearch]     = useState("");
  const navigate = useNavigate();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true); setError(null);
    try   { const r = await getMyBookings(); setBookings(r.data); }
    catch { setError("Could not load your bookings. Please try again."); }
    finally { setLoading(false); }
  };

  const counts = {
    ALL:      bookings.length,
    PENDING:  bookings.filter((b) => b.status==="PENDING").length,
    APPROVED: bookings.filter((b) => b.status==="APPROVED").length,
    REJECTED: bookings.filter((b) => b.status==="REJECTED").length,
  };

  const visible = bookings
    .filter((b) => filter==="ALL" || b.status===filter)
    .filter((b) => !search || b.pgTitle?.toLowerCase().includes(search.toLowerCase()) || b.location?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={S.page}>
      <style>{`@keyframes pgPulse{0%,100%{opacity:1}50%{opacity:.45}} @keyframes mfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}} .mcard{animation:mfade .3s ease forwards}`}</style>

      <div style={S.header}>
        <div>
          <h1 style={S.title}>My Bookings</h1>
          <p style={S.subtitle}>Track all your PG visit requests and their status</p>
        </div>
        <button onClick={() => navigate("/home/browse")} style={S.btnPrimary}>Browse PGs</button>
      </div>

      {/* Filter pills */}
      {!loading && bookings.length > 0 && (
        <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
          {[["ALL","All","#6366f1"],["PENDING","Pending","#F59E0B"],["APPROVED","Approved","#10B981"],["REJECTED","Rejected","#EF4444"]].map(([key,label,dot]) => (
            <button key={key} onClick={() => setFilter(key)}
              style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"7px 14px", borderRadius:99, border:`1px solid ${filter===key?"#3730a3":"#e5e7eb"}`, background:filter===key?"#3730a3":"#fff", color:filter===key?"#fff":"#374151", fontSize:13, fontWeight:500, cursor:"pointer" }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:filter===key?"#fff":dot }}/>
              {label}
              <span style={{ fontSize:11, fontWeight:700, padding:"1px 7px", borderRadius:99, background:filter===key?"rgba(255,255,255,.25)":"#f3f4f6", color:filter===key?"#fff":"#6b7280" }}>{counts[key]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      {!loading && bookings.length > 0 && (
        <div style={{ position:"relative", marginBottom:18 }}>
          <input type="text" placeholder="Search by PG name or location…" value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width:"100%", padding:"9px 36px 9px 12px", borderRadius:10, border:"1px solid #e5e7eb", fontSize:14, color:"#111827", background:"#fff", outline:"none", boxSizing:"border-box" }}/>
          {search && <button onClick={() => setSearch("")} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#9ca3af", fontSize:13 }}>✕</button>}
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={load}/>}

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {loading
          ? Array.from({ length:3 }).map((_,i) => <SkeletonCard key={i}/>)
          : visible.length === 0
            ? <EmptyState
                title={bookings.length===0 ? "No bookings yet" : "No results found"}
                sub={bookings.length===0 ? "Browse PGs and book a visit to get started." : "Try a different search term or filter."}
                action={bookings.length===0
                  ? { label:"Browse PGs", onClick:() => navigate("/home/browse") }
                  : { label:"Clear filters", onClick:() => { setFilter("ALL"); setSearch(""); } }
                }/>
            : visible.map((b,i) => (
                <div key={b.bookingId} className="mcard" style={{ animationDelay:`${i*.05}s` }}>
                  <BookingCard booking={b} index={i}/>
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
