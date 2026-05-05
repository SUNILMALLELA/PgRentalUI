import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats } from "../services/dashboardService";
import UserBarChart      from "../components/UserBarChart";
import UserBookingsTable from "../components/UserBookingsTable";
import BookingDonut      from "../components/BookingDonut";
import ErrorBanner       from "../../../components/ErrorBanner";

/* ── icons ── */
const CalIcon    = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
const CheckIcon  = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="20 6 9 17 4 12"/></svg>;
const ClockIcon  = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>;
const XIcon      = () => <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
const RefreshIcon= () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;

function StatCard({ icon, label, value, accent, loading, delay = 0 }) {
  return (
    <div style={{ ...S.statCard, animationDelay: `${delay}s` }}>
      <div style={{ ...S.statIcon, background: accent + "18", color: accent }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={S.statLabel}>{label}</div>
        {loading
          ? <div style={{ height: 26, width: "55%", borderRadius: 6, background: "#f3f4f6", animation: "pgPulse 1.4s ease-in-out infinite" }}/>
          : <div style={{ ...S.statValue, color: accent }}>{value ?? 0}</div>
        }
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const [stats,   setStats]   = useState({ totalBookings:0, approved:0, rejected:0, pending:0 });
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [tick,    setTick]    = useState(0);
  const navigate = useNavigate();

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    setLoading(true); setError(null);
    try {
      const res = await getDashboardStats();
      setStats(res.data);
      setTick((t) => t + 1);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const STAT_CARDS = [
    { icon: <CalIcon/>,   label: "Total Bookings",   value: stats.totalBookings, accent: "#3730a3" },
    { icon: <CheckIcon/>, label: "Approved Visits",  value: stats.approved,      accent: "#10B981" },
    { icon: <ClockIcon/>, label: "Pending Requests", value: stats.pending,       accent: "#F59E0B" },
    { icon: <XIcon/>,     label: "Rejected",         value: stats.rejected,      accent: "#EF4444" },
  ];

  return (
    <div style={S.page}>
      <style>{`
        @keyframes pgPulse { 0%,100%{opacity:1} 50%{opacity:.45} }
        @keyframes udFade  { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
      `}</style>

      {/* Header */}
      <div style={S.header}>
        <div>
          <p style={{ fontSize: 13, color: "#9ca3af", margin: "0 0 3px", fontWeight: 500 }}>
            {new Date().toLocaleDateString("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
          </p>
          <h1 style={S.title}>My Dashboard</h1>
          <p style={S.subtitle}>Summary of all your PG booking activity</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={fetchStats} style={S.btnOutline}><RefreshIcon/> Refresh</button>
          <button onClick={() => navigate("/home/browse")} style={S.btnPrimary}>Browse PGs</button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchStats}/>}

      {/* Stat cards */}
      <div style={S.statsGrid}>
        {STAT_CARDS.map(({ icon, label, value, accent }, i) => (
          <StatCard key={label} icon={icon} label={label} value={value}
            accent={accent} loading={loading} delay={i * 0.07}/>
        ))}
      </div>

      {/* Charts row */}
      <div style={S.chartsRow}>
        <div style={{ flex: 2 }}><UserBarChart stats={stats} loading={loading}/></div>
        <div style={{ flex: 1 }}><BookingDonut stats={stats} loading={loading}/></div>
      </div>

      {/* Bookings table — re-mounts on Refresh via key={tick} */}
      <UserBookingsTable key={tick}/>
    </div>
  );
}

const S = {
  page:      { padding:"28px 32px", maxWidth:1200, margin:"0 auto", fontFamily:"'DM Sans',system-ui,sans-serif", background:"#f9fafb", minHeight:"100vh" },
  header:    { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 },
  title:     { fontSize:24, fontWeight:700, color:"#111827", margin:"0 0 4px", lineHeight:1.2 },
  subtitle:  { fontSize:14, color:"#6b7280", margin:0 },
  statsGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 },
  statCard:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", display:"flex", alignItems:"center", gap:14 },
  statIcon:  { width:44, height:44, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  statLabel: { fontSize:11, fontWeight:700, color:"#9ca3af", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:5 },
  statValue: { fontSize:28, fontWeight:700, lineHeight:1 },
  chartsRow: { display:"flex", gap:16, marginBottom:20 },
  btnPrimary:{ background:"#3730a3", color:"#fff", border:"none", padding:"9px 18px", borderRadius:8, fontSize:14, fontWeight:500, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:6 },
  btnOutline:{ background:"#fff", color:"#374151", border:"1px solid #e5e7eb", padding:"9px 16px", borderRadius:8, fontSize:14, fontWeight:500, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:6 },
};
