import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyPgs, deletePg } from "../services/pgService";
import EmptyState  from "../../../components/EmptyState";
import ErrorBanner from "../../../components/ErrorBanner";
import { C, FONT } from "../../../theme";

const genderLabel = (g) => ({ MALE:"Male only", FEMALE:"Female only", ANY:"Any gender" }[g] || "Not specified");
const genderColor = (g) => g==="MALE" ? { bg:C.blue50, color:C.blue600 } : g==="FEMALE" ? { bg:"#fdf2f8", color:"#9d174d" } : { bg:"#f0fdf4", color:"#15803d" };

export default function GetListing() {
  const [data,     setData]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true); setError(null);
    try   { const res = await getMyPgs(); setData(res.data); }
    catch { setError("Failed to load your listings."); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this PG listing? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await deletePg(id);
      setData((d) => d.filter((p) => p.id !== id));
    } catch {
      alert("Delete failed. Please try again.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <style>{`
        @keyframes pgFadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        @keyframes pgSpin   { to{transform:rotate(360deg)} }
        .pg-card-item:hover { box-shadow:0 4px 16px rgba(0,0,0,.1)!important; transform:translateY(-1px); transition:all .15s; }
        .pg-edit-btn:hover  { background:${C.blue50}!important; color:${C.blue600}!important; border-color:${C.blue100}!important; }
        .pg-del-btn:hover   { background:${C.red100}!important; color:${C.red600}!important; border-color:#fca5a5!important; }
      `}</style>

      <div style={S.page}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <h1 style={S.headTitle}>My PG Listings</h1>
            <p style={S.headSub}>Manage your properties and track their status</p>
          </div>
          <button onClick={() => navigate("/home/listings/new")} style={S.addBtn}>+ Add New Listing</button>
        </div>

        {/* Stats */}
        <div style={S.statsRow}>
          {[
            { label:"Total Listings", value:data.length,          color:C.blue600, bg:C.blue50  },
            { label:"Active",         value:data.length,          color:"#15803d", bg:"#f0fdf4" },
            { label:"Pending Review", value:0,                    color:"#92400e", bg:"#fef3c7" },
          ].map((s) => (
            <div key={s.label} style={{ ...S.statCard, background:s.bg }}>
              <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.value}</div>
              <div style={{ fontSize:11, color:C.gray500, marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {error && <ErrorBanner message={error} onRetry={fetchData}/>}

        {/* Content */}
        {loading ? (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", flex:1, gap:10, color:C.gray400 }}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" style={{ animation:"pgSpin .75s linear infinite" }}><circle cx="8" cy="8" r="6" stroke={C.gray200} strokeWidth="2"/><path d="M8 2a6 6 0 016 6" stroke={C.blue500} strokeWidth="2" strokeLinecap="round"/></svg>
            Loading your listings…
          </div>
        ) : data.length === 0 ? (
          <EmptyState title="No listings yet" sub="Add your first PG to start receiving tenant inquiries."
            action={{ label:"Add your first listing", onClick:() => navigate("/home/listings/new") }}/>
        ) : (
          <div style={S.grid}>
            {data.map((pg, i) => {
              const gc = genderColor(pg.genderPreference);
              return (
                <div key={pg.id} className="pg-card-item" style={{ ...S.pgCard, animationDelay:`${i*.05}s`, animation:"pgFadeIn .2s ease both" }}>
                  <div style={S.pgCardHead}>
                    <div style={S.pgAvatar}>{pg.title?.[0]?.toUpperCase()||"P"}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={S.pgName}>{pg.title}</div>
                      <div style={S.pgLoc}>📍 {pg.location}</div>
                    </div>
                    <span style={{ ...S.genderBadge, background:gc.bg, color:gc.color }}>{genderLabel(pg.genderPreference)}</span>
                  </div>
                  <p style={S.pgDesc}>{pg.description || "No description provided."}</p>
                  <div style={S.pgMeta}>
                    <span style={S.priceTag}>₹{Number(pg.price).toLocaleString("en-IN")}/mo</span>
                    {pg.ownerName && <span style={{ fontSize:11, color:C.gray500 }}>👤 {pg.ownerName}</span>}
                  </div>
                  <div style={S.pgActions}>
                    <button className="pg-edit-btn" onClick={() => navigate(`/home/edit/${pg.id}`, { state:pg })} style={S.editBtn}>✏ Edit</button>
                    <button className="pg-del-btn"  onClick={() => handleDelete(pg.id)} disabled={deleting===pg.id}
                      style={{ ...S.delBtn, opacity:deleting===pg.id?.6:1 }}>
                      {deleting===pg.id ? "Deleting…" : "🗑 Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

const S = {
  page:      { display:"flex", flexDirection:"column", minHeight:"calc(100vh - 56px)", padding:"20px 24px", background:C.gray50, fontFamily:FONT },
  header:    { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexShrink:0 },
  headTitle: { fontSize:18, fontWeight:700, color:C.gray900 },
  headSub:   { fontSize:12.5, color:C.gray500, marginTop:3 },
  addBtn:    { display:"flex", alignItems:"center", gap:7, height:36, padding:"0 18px", borderRadius:8, border:"none", background:`linear-gradient(135deg,${C.blue600},${C.blue500})`, color:"#fff", fontSize:13, fontWeight:600, fontFamily:FONT, cursor:"pointer" },
  statsRow:  { display:"flex", gap:12, marginBottom:20, flexShrink:0 },
  statCard:  { flex:1, padding:"12px 16px", borderRadius:10, border:`1px solid ${C.gray200}` },
  grid:      { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:16 },
  pgCard:    { background:C.white, border:`1px solid ${C.gray200}`, borderRadius:12, padding:16, display:"flex", flexDirection:"column", gap:10, boxShadow:"0 1px 3px rgba(0,0,0,.05)", transition:"all .15s" },
  pgCardHead:{ display:"flex", alignItems:"flex-start", gap:10 },
  pgAvatar:  { width:36, height:36, borderRadius:9, background:C.blue50, border:`1px solid ${C.blue100}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:C.blue600, flexShrink:0 },
  pgName:    { fontSize:13.5, fontWeight:700, color:C.gray900, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" },
  pgLoc:     { fontSize:11.5, color:C.gray500, marginTop:2 },
  genderBadge:{ fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20, flexShrink:0, whiteSpace:"nowrap" },
  pgDesc:    { fontSize:12, color:C.gray600, lineHeight:1.55, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" },
  pgMeta:    { display:"flex", alignItems:"center", justifyContent:"space-between", paddingTop:8, borderTop:`1px solid ${C.gray100}` },
  priceTag:  { fontSize:13, fontWeight:700, color:C.blue600 },
  pgActions: { display:"flex", gap:8 },
  editBtn:   { flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:5, height:32, borderRadius:7, border:`1.5px solid ${C.gray200}`, background:C.white, fontSize:12, fontWeight:500, color:C.gray600, cursor:"pointer", fontFamily:FONT, transition:"all .12s" },
  delBtn:    { flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:5, height:32, borderRadius:7, border:`1.5px solid ${C.gray200}`, background:C.white, fontSize:12, fontWeight:500, color:C.gray600, cursor:"pointer", fontFamily:FONT, transition:"all .12s" },
};
