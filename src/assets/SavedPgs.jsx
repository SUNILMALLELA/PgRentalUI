import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

// ← pure localStorage, NO backend needed
import { getSavedPgs, unsavePg, clearAllSaved, getSavedCount } from "../savedPgsService";

ChartJS.register(ArcElement, Tooltip, Legend);

// ── icons ─────────────────────────────────────────────────────────────────────
const BookmarkIcon  = ({filled}) => (<svg width="18" height="18" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>);
const LocationIcon  = () => (<svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>);
const RupeeIcon     = () => (<svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 3h12M6 8h12M6 13h8a4 4 0 0 0 0-8M6 21l8-8"/></svg>);
const ArrowIcon     = () => (<svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>);
const TrashIcon     = () => (<svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>);
const SearchIcon    = () => (<svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>);
const BackIcon      = () => (<svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>);
const UserIcon      = () => (<svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);
const CalendarIcon  = () => (<svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>);
const TrendDownIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>);
const MapPinIcon    = () => (<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>);

// ── constants ─────────────────────────────────────────────────────────────────
const GRADIENTS = [
  "linear-gradient(135deg,#c7d2fe,#a5f3fc)",
  "linear-gradient(135deg,#fce7f3,#fbcfe8)",
  "linear-gradient(135deg,#d1fae5,#a7f3d0)",
  "linear-gradient(135deg,#fef3c7,#fde68a)",
  "linear-gradient(135deg,#e0e7ff,#c7d2fe)",
  "linear-gradient(135deg,#cffafe,#a5f3fc)",
];

const GENDER_CONFIG = {
  MALE:  {label:"Male only",  bg:"#DBEAFE",color:"#1d4ed8"},
  FEMALE:{label:"Female only",bg:"#FCE7F3",color:"#9d174d"},
  ANY:   {label:"Any gender", bg:"#EEF2FF",color:"#3730a3"},
};

const fmtPrice = (p) => p ? "₹"+Number(p).toLocaleString("en-IN")+"/mo" : "—";
const fmtDate  = (d) => d ? new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : null;

// ── donut chart helper ────────────────────────────────────────────────────────
function buildDonutOptions(label) {
  return {
    responsive: true, maintainAspectRatio: false, cutout: "74%",
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor:"#111827", titleColor:"#f9fafb", bodyColor:"#d1d5db",
        cornerRadius:8, padding:10,
        callbacks: { title: ctx => ctx[0].label, label: ctx => ` ${ctx.parsed} PG${ctx.parsed!==1?"s":""}` },
      },
    },
  };
}

// ── stat box ──────────────────────────────────────────────────────────────────
function StatBox({ label, value, accent, icon, delay=0 }) {
  return (
    <div className="sp-fade" style={{...S.statBox, animationDelay:`${delay}s`}}>
      <div style={{width:42,height:42,borderRadius:10,background:accent+"15",color:accent,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{icon}</div>
      <div>
        <div style={{fontSize:11,fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4}}>{label}</div>
        <div style={{fontSize:24,fontWeight:700,color:accent,lineHeight:1}}>{value}</div>
      </div>
    </div>
  );
}

// ── gender donut ──────────────────────────────────────────────────────────────
function GenderDonut({ pgs }) {
  const male   = pgs.filter(p=>p.genderPreference==="MALE").length;
  const female = pgs.filter(p=>p.genderPreference==="FEMALE").length;
  const any    = pgs.filter(p=>!p.genderPreference||p.genderPreference==="ANY").length;
  const total  = pgs.length;

  const chartData = {
    labels:["Male only","Female only","Any gender"],
    datasets:[{
      data: total>0 ? [male,female,any] : [1,1,1],
      backgroundColor: total>0 ? ["#3B82F6","#EC4899","#6366F1"] : ["#f3f4f6","#f3f4f6","#f3f4f6"],
      borderColor:"#fff", borderWidth:3, hoverOffset:8,
    }],
  };

  const rows = [
    {label:"Male only",  count:male,   color:"#3B82F6", bg:"#DBEAFE", tc:"#1d4ed8"},
    {label:"Female only",count:female, color:"#EC4899", bg:"#FCE7F3", tc:"#9d174d"},
    {label:"Any gender", count:any,    color:"#6366F1", bg:"#EEF2FF", tc:"#3730a3"},
  ];

  return (
    <div style={S.chartCard}>
      <div style={S.chartCardHeader}>
        <div style={S.chartCardTitle}>Gender Preference</div>
        <div style={S.chartCardSub}>Saved PGs by gender suitability</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:24}}>
        {/* donut */}
        <div style={{width:150,height:150,position:"relative",flexShrink:0}}>
          <Doughnut data={chartData} options={buildDonutOptions("Gender")}/>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
            <div style={{fontSize:24,fontWeight:700,color:"#111827"}}>{total}</div>
            <div style={{fontSize:11,color:"#9ca3af",fontWeight:500}}>Saved</div>
          </div>
        </div>
        {/* legend */}
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:12}}>
          {rows.map(({label,count,color,bg,tc})=>{
            const pct = total>0 ? Math.round(count/total*100) : 0;
            return (
              <div key={label} style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:7}}>
                  <div style={{width:9,height:9,borderRadius:"50%",background:color}}/>
                  <span style={{fontSize:13,color:"#6b7280"}}>{label}</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:54,height:4,borderRadius:99,background:"#f3f4f6",overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:99,transition:"width 0.8s ease"}}/>
                  </div>
                  <div style={{fontSize:12,fontWeight:700,padding:"2px 8px",borderRadius:99,background:bg,color:tc,minWidth:22,textAlign:"center"}}>{count}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── price donut ───────────────────────────────────────────────────────────────
function PriceDonut({ pgs }) {
  const brackets = [
    {label:"Under ₹5K",  min:0,     max:5000,      color:"#10B981", bg:"#D1FAE5", tc:"#065F46"},
    {label:"₹5K – ₹8K",  min:5000,  max:8000,      color:"#3B82F6", bg:"#DBEAFE", tc:"#1e40af"},
    {label:"₹8K – ₹12K", min:8000,  max:12000,     color:"#F59E0B", bg:"#FEF3C7", tc:"#92400E"},
    {label:"Above ₹12K", min:12000, max:Infinity,  color:"#EF4444", bg:"#FEE2E2", tc:"#991B1B"},
  ];
  const counts = brackets.map(b=>pgs.filter(p=>Number(p.price)>=b.min&&Number(p.price)<b.max).length);
  const total  = pgs.length;
  const avg    = total>0 ? Math.round(pgs.reduce((a,p)=>a+Number(p.price||0),0)/total) : 0;

  const chartData = {
    labels: brackets.map(b=>b.label),
    datasets:[{
      data: total>0 ? counts : [1,1,1,1],
      backgroundColor: total>0 ? brackets.map(b=>b.color) : ["#f3f4f6","#f3f4f6","#f3f4f6","#f3f4f6"],
      borderColor:"#fff", borderWidth:3, hoverOffset:8,
    }],
  };

  return (
    <div style={S.chartCard}>
      <div style={{...S.chartCardHeader, alignItems:"flex-start"}}>
        <div>
          <div style={S.chartCardTitle}>Price Range</div>
          <div style={S.chartCardSub}>Monthly rent distribution</div>
        </div>
        {total>0 && (
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:"#9ca3af",fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em"}}>Avg</div>
            <div style={{fontSize:15,fontWeight:700,color:"#111827"}}>₹{avg.toLocaleString("en-IN")}</div>
          </div>
        )}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:24}}>
        <div style={{width:150,height:150,position:"relative",flexShrink:0}}>
          <Doughnut data={chartData} options={buildDonutOptions("Price")}/>
          <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
            <div style={{fontSize:22,fontWeight:700,color:"#111827"}}>{total}</div>
            <div style={{fontSize:11,color:"#9ca3af",fontWeight:500}}>PGs</div>
          </div>
        </div>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:11}}>
          {brackets.map(({label,color,bg,tc},i)=>{
            const count=counts[i], pct=total>0?Math.round(count/total*100):0;
            return (
              <div key={label} style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:7}}>
                  <div style={{width:9,height:9,borderRadius:"50%",background:color}}/>
                  <span style={{fontSize:12,color:"#6b7280"}}>{label}</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{width:54,height:4,borderRadius:99,background:"#f3f4f6",overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:99,transition:"width 0.8s ease"}}/>
                  </div>
                  <div style={{fontSize:12,fontWeight:700,padding:"2px 8px",borderRadius:99,background:bg,color:tc,minWidth:22,textAlign:"center"}}>{count}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── single PG card ────────────────────────────────────────────────────────────
function SavedPgCard({ pg, index, onView, onRemove }) {
  const [hovered,  setHovered]  = useState(false);
  const [removing, setRemoving] = useState(false);
  const gender = GENDER_CONFIG[pg.genderPreference] || GENDER_CONFIG.ANY;
  const grad   = GRADIENTS[index % GRADIENTS.length];

  const handleRemove = (e) => {
    e.stopPropagation();
    setRemoving(true);
    setTimeout(()=>onRemove(pg.id), 280);
  };

  return (
    <div
      style={{...S.card,...(hovered?S.cardHover:{}),opacity:removing?0:1,transform:removing?"scale(0.94)":"none",transition:"all 0.25s ease"}}
      onMouseEnter={()=>setHovered(true)}
      onMouseLeave={()=>setHovered(false)}
    >
      {/* image area */}
      <div style={{height:165,background:grad,position:"relative",overflow:"hidden"}}>
        <img
          src={`/assets/Image${(index%6)+1}.jpg`} alt={pg.title}
          onError={e=>{e.target.style.display="none"}}
          style={{width:"100%",height:"100%",objectFit:"cover",position:"absolute",inset:0}}
        />
        <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,0.28) 0%,transparent 60%)"}}/>

        {/* gender badge */}
        <div style={{position:"absolute",top:10,right:10,background:gender.bg,color:gender.color,fontSize:11,fontWeight:600,padding:"3px 9px",borderRadius:99}}>
          {gender.label}
        </div>

        {/* remove button */}
        <button onClick={handleRemove} title="Remove from saved"
          style={{position:"absolute",top:10,left:10,width:30,height:30,borderRadius:"50%",background:"rgba(255,255,255,0.9)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#EF4444",transition:"opacity 0.15s"}}>
          <TrashIcon/>
        </button>

        {/* saved-at date */}
        {pg.savedAt && (
          <div style={{position:"absolute",bottom:8,left:10,display:"flex",alignItems:"center",gap:4,color:"rgba(255,255,255,0.88)",fontSize:11,fontWeight:500}}>
            <CalendarIcon/> Saved {fmtDate(pg.savedAt)}
          </div>
        )}
      </div>

      {/* card body */}
      <div style={{padding:"14px 16px 16px"}}>
        <div style={{fontSize:15,fontWeight:600,color:"#111827",marginBottom:5,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{pg.title}</div>

        <div style={{display:"flex",alignItems:"center",gap:4,fontSize:13,color:"#6b7280",marginBottom:8}}>
          <LocationIcon/>{pg.location}
        </div>

        {pg.description && (
          <p style={{fontSize:13,color:"#6b7280",lineHeight:1.55,marginBottom:10,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>
            {pg.description}
          </p>
        )}

        {pg.ownerName && (
          <div style={{display:"flex",alignItems:"center",gap:5,fontSize:12,color:"#9ca3af",marginBottom:12}}>
            <UserIcon/>{pg.ownerName}
          </div>
        )}

        {/* footer */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:10,borderTop:"1px solid #f3f4f6"}}>
          <div style={{display:"flex",alignItems:"center",gap:4,fontSize:16,fontWeight:700,color:"#111827"}}>
            <RupeeIcon/>{fmtPrice(pg.price)}
          </div>
          <button onClick={()=>onView(pg.id)} style={{...S.btnPrimary,padding:"7px 14px",fontSize:13,gap:5}}>
            View PG <ArrowIcon/>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onBrowse }) {
  return (
    <div style={{gridColumn:"1/-1",textAlign:"center",padding:"72px 20px",background:"#fff",border:"1px solid #e5e7eb",borderRadius:14,display:"flex",flexDirection:"column",alignItems:"center"}}>
      <div style={{width:64,height:64,background:"#EEF2FF",borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",color:"#6366f1"}}>
        <BookmarkIcon filled/>
      </div>
      <p style={{fontSize:17,fontWeight:600,color:"#374151",marginBottom:6}}>No saved PGs yet</p>
      <p style={{fontSize:14,color:"#9ca3af",marginBottom:24,maxWidth:340}}>
        While viewing a PG, tap the 🔖 bookmark icon to save it here. Your saved PGs are stored on this device.
      </p>
      <button onClick={onBrowse} style={S.btnPrimary}>Browse PGs</button>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────
function SavedPgs() {
  const [pgs,    setPgs]    = useState([]);        // all saved pgs from localStorage
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("savedAt"); // savedAt | price_asc | price_desc | title
  const navigate = useNavigate();

  // ── load saved pgs from localStorage ──
  const load = useCallback(() => {
    setPgs(getSavedPgs()); // ← savedPgsService.js, pure localStorage, no API
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── remove one ──
  const handleRemove = (pgId) => {
    unsavePg(pgId); // ← savedPgsService.js
    load();
  };

  // ── clear all ──
  const handleClearAll = () => {
    if (!window.confirm(`Remove all ${pgs.length} saved PGs?`)) return;
    clearAllSaved(); // ← savedPgsService.js
    setPgs([]);
  };

  // ── filter + sort ──
  const filtered = pgs
    .filter(p => !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a,b) => {
      if (sortBy==="price_asc")  return Number(a.price||0)-Number(b.price||0);
      if (sortBy==="price_desc") return Number(b.price||0)-Number(a.price||0);
      if (sortBy==="title")      return (a.title||"").localeCompare(b.title||"");
      return new Date(b.savedAt||0)-new Date(a.savedAt||0); // default: newest first
    });

  // ── derived stats ──
  const total    = pgs.length;
  const avgPrice = total>0 ? Math.round(pgs.reduce((a,p)=>a+Number(p.price||0),0)/total) : 0;
  const minPrice = total>0 ? Math.min(...pgs.map(p=>Number(p.price||0))) : 0;
  const cities   = new Set(pgs.map(p=>p.location?.split(",")[0]?.trim()).filter(Boolean)).size;

  return (
    <div style={S.page}>
      <style>{`
        @keyframes spfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .sp-fade{animation:spfade 0.4s ease forwards;opacity:0}
      `}</style>

      {/* ── page header ── */}
      <div className="sp-fade" style={S.header}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button onClick={()=>navigate(-1)} style={{display:"inline-flex",alignItems:"center",gap:5,background:"none",border:"none",cursor:"pointer",fontSize:14,color:"#6b7280",fontWeight:500,padding:0}}>
            <BackIcon/> Back
          </button>
          <span style={{color:"#d1d5db"}}>›</span>
          <h1 style={S.title}>Saved PGs</h1>
          {total>0 && (
            <span style={{background:"#EEF2FF",color:"#3730a3",fontSize:13,fontWeight:700,padding:"2px 10px",borderRadius:99}}>{total}</span>
          )}
        </div>
        <div style={{display:"flex",gap:10}}>
          {total>0 && (
            <button onClick={handleClearAll} style={{...S.btnOutline,color:"#EF4444",borderColor:"#FECACA",gap:6,fontSize:13}}>
              <TrashIcon/> Clear all
            </button>
          )}
          <button onClick={()=>navigate("/home/browse")} style={S.btnPrimary}>Browse PGs</button>
        </div>
      </div>

      {/* ── stat boxes (only when data exists) ── */}
      {total>0 && (
        <div style={S.statsGrid}>
          <StatBox label="Total Saved" value={total} accent="#3730a3" delay={0}
            icon={<BookmarkIcon filled/>}
          />
          <StatBox label="Avg Rent" value={`₹${avgPrice.toLocaleString("en-IN")}`} accent="#10B981" delay={0.06}
            icon={<RupeeIcon/>}
          />
          <StatBox label="Lowest Rent" value={`₹${minPrice.toLocaleString("en-IN")}`} accent="#F59E0B" delay={0.12}
            icon={<TrendDownIcon/>}
          />
          <StatBox label="Cities" value={cities} accent="#6366F1" delay={0.18}
            icon={<MapPinIcon/>}
          />
        </div>
      )}

      {/* ── two donut charts (only when data exists) ── */}
      {total>0 && (
        <div className="sp-fade" style={{display:"flex",gap:16,marginBottom:20,animationDelay:"0.22s"}}>
          <div style={{flex:1}}><GenderDonut pgs={pgs}/></div>
          <div style={{flex:1}}><PriceDonut  pgs={pgs}/></div>
        </div>
      )}

      {/* ── search + sort bar ── */}
      {total>0 && (
        <div className="sp-fade" style={{display:"flex",gap:10,marginBottom:18,animationDelay:"0.28s",flexWrap:"wrap"}}>
          {/* search */}
          <div style={{position:"relative",flex:1,minWidth:220}}>
            <span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#9ca3af",display:"flex",pointerEvents:"none"}}><SearchIcon/></span>
            <input
              type="text" placeholder="Search by PG name or location…"
              value={search} onChange={e=>setSearch(e.target.value)}
              style={{width:"100%",padding:"9px 10px 9px 34px",borderRadius:10,border:"1px solid #e5e7eb",fontSize:14,color:"#111827",background:"#fff",outline:"none",boxSizing:"border-box"}}
            />
            {search && (
              <button onClick={()=>setSearch("")} style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#9ca3af",fontSize:13}}>✕</button>
            )}
          </div>
          {/* sort */}
          <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
            style={{padding:"9px 14px",borderRadius:10,border:"1px solid #e5e7eb",fontSize:14,color:"#374151",background:"#fff",outline:"none",cursor:"pointer"}}>
            <option value="savedAt">Recently saved</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="title">Name A → Z</option>
          </select>
        </div>
      )}

      {/* ── results count ── */}
      {total>0 && search && (
        <p style={{fontSize:13,color:"#9ca3af",marginBottom:12}}>
          {filtered.length} result{filtered.length!==1?"s":""} for "<strong style={{color:"#374151"}}>{search}</strong>"
        </p>
      )}

      {/* ── cards grid ── */}
      <div className="sp-fade" style={{...S.grid,animationDelay:"0.32s"}}>
        {total===0
          ? <EmptyState onBrowse={()=>navigate("/home/browse")}/>
          : filtered.length===0
            ? (
              <div style={{gridColumn:"1/-1",textAlign:"center",padding:"48px 0",color:"#9ca3af",fontSize:14}}>
                No PGs match "<strong>{search}</strong>"
                <button onClick={()=>setSearch("")} style={{...S.btnOutline,marginLeft:12,padding:"5px 12px",fontSize:13}}>Clear search</button>
              </div>
            )
            : filtered.map((pg,i)=>(
              <div key={pg.id} className="sp-fade" style={{animationDelay:`${i*0.06}s`}}>
                <SavedPgCard
                  pg={pg} index={i}
                  onView={id=>navigate(`/home/view/${id}`)}
                  onRemove={handleRemove}
                />
              </div>
            ))
        }
      </div>
    </div>
  );
}

// ── styles ────────────────────────────────────────────────────────────────────
const S = {
  page:          {padding:"28px 32px",maxWidth:1200,margin:"0 auto",fontFamily:"'DM Sans', system-ui, sans-serif",background:"#f9fafb",minHeight:"100vh"},
  header:        {display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24},
  title:         {fontSize:24,fontWeight:700,color:"#111827",margin:0},
  statsGrid:     {display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20},
  statBox:       {background:"#fff",border:"1px solid #e5e7eb",borderRadius:14,padding:"18px 20px",display:"flex",alignItems:"center",gap:14,opacity:0},
  chartCard:     {background:"#fff",border:"1px solid #e5e7eb",borderRadius:14,padding:"20px"},
  chartCardHeader:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18},
  chartCardTitle:{fontSize:15,fontWeight:600,color:"#111827",marginBottom:3},
  chartCardSub:  {fontSize:13,color:"#9ca3af"},
  grid:          {display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:18,opacity:0},
  card:          {background:"#fff",border:"1px solid #e5e7eb",borderRadius:14,overflow:"hidden",transition:"border-color 0.15s, box-shadow 0.15s, transform 0.15s, opacity 0.25s"},
  cardHover:     {borderColor:"#a5b4fc",boxShadow:"0 4px 24px rgba(99,102,241,0.10)",transform:"translateY(-2px)"},
  btnPrimary:    {background:"#3730a3",color:"#fff",border:"none",padding:"9px 18px",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6},
  btnOutline:    {background:"#fff",color:"#374151",border:"1px solid #e5e7eb",padding:"9px 16px",borderRadius:8,fontSize:14,fontWeight:500,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6},
};

export default SavedPgs;
