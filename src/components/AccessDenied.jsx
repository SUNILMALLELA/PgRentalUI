import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * AccessDenied
 * Shown when a user navigates to a page they don't have role access to.
 *
 * Props:
 *   requiredRole — "USER" | "OWNER"   (what role IS needed)
 */
export default function AccessDenied({ requiredRole = "USER" }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const isOwner     = user?.role?.includes("OWNER");
  const currentRole = isOwner ? "Owner" : "Tenant";
  const neededRole  = requiredRole === "OWNER" ? "Owner" : "Tenant";

  /* Where to send them based on their real role */
  const goHome = () => navigate("/home/dashboard");
  const goToRightPlace = () =>
    navigate(requiredRole === "OWNER" ? "/home/browse" : "/home/listings");

  return (
    <div style={S.page}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }
        @keyframes pulse  { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }
      `}</style>

      <div style={S.card}>
        {/* Lock icon */}
        <div style={S.iconWrap}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="11" width="18" height="11" rx="2" stroke="#dc2626" strokeWidth="1.8"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="12" cy="16" r="1.5" fill="#dc2626"/>
          </svg>
        </div>

        {/* Title */}
        <h1 style={S.title}>Access Denied</h1>
        <p style={S.sub}>
          This page is for <strong>{neededRole} accounts</strong> only.
          You're logged in as a <strong>{currentRole}</strong>.
        </p>

        {/* Info strip */}
        <div style={S.infoStrip}>
          <span style={S.infoDot} />
          <span>
            {requiredRole === "OWNER"
              ? "Only property owners can manage listings and view booking requests."
              : "Only tenants can browse PGs and make booking requests."}
          </span>
        </div>

        {/* Buttons */}
        <div style={S.btnRow}>
          <button onClick={goHome} style={S.btnOutline}>
            ← Go to Dashboard
          </button>
          <button onClick={goToRightPlace} style={S.btnPrimary}>
            {requiredRole === "OWNER"
              ? "Browse PGs instead"
              : "View My Listings instead"}
          </button>
        </div>
      </div>
    </div>
  );
}

const S = {
  page:      { display:"flex", alignItems:"center", justifyContent:"center", minHeight:"calc(100vh - 56px)", padding:"32px 20px", background:"#f9fafb", fontFamily:"'DM Sans',system-ui,sans-serif" },
  card:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:16, padding:"44px 40px", maxWidth:460, width:"100%", textAlign:"center", boxShadow:"0 8px 32px rgba(0,0,0,0.07)", animation:"fadeUp .35s ease" },
  iconWrap:  { width:72, height:72, borderRadius:"50%", background:"#fef2f2", border:"1.5px solid #fecaca", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px", animation:"pulse 2s ease-in-out infinite" },
  title:     { fontSize:22, fontWeight:700, color:"#111827", marginBottom:10 },
  sub:       { fontSize:14, color:"#6b7280", lineHeight:1.65, marginBottom:20 },
  infoStrip: { display:"flex", alignItems:"flex-start", gap:10, background:"#fef3c7", border:"1px solid #fde68a", borderRadius:10, padding:"12px 14px", fontSize:13, color:"#92400e", textAlign:"left", marginBottom:28, lineHeight:1.55 },
  infoDot:   { width:8, height:8, borderRadius:"50%", background:"#f59e0b", flexShrink:0, marginTop:3 },
  btnRow:    { display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" },
  btnPrimary:{ background:"#3730a3", color:"#fff", border:"none", padding:"10px 20px", borderRadius:9, fontSize:14, fontWeight:600, cursor:"pointer" },
  btnOutline:{ background:"#fff", color:"#374151", border:"1px solid #e5e7eb", padding:"10px 18px", borderRadius:9, fontSize:14, fontWeight:500, cursor:"pointer" },
};
