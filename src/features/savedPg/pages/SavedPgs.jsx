// src/features/savedPgs/pages/SavedPgs.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { unsavePg,getMySavedPgs } from "../services/savedPgService";

import pg1 from "../../../assets/Image1.jpg";
import pg2 from "../../../assets/Image2.jpg";
import pg3 from "../../../assets/Image3.jpg";
import pg4 from "../../../assets/Image4.jpg";
import pg5 from "../../../assets/Image5.jpg";
import pg6 from "../../../assets/Image6.jpg";

const PG_IMAGES = [pg1, pg2, pg3, pg4, pg5, pg6];

const GENDER_CONFIG = {
  MALE:   { label: "Male only",   bg: "#DBEAFE", color: "#1d4ed8" },
  FEMALE: { label: "Female only", bg: "#FCE7F3", color: "#9d174d" },
  ANY:    { label: "Any gender",  bg: "#EEF2FF", color: "#3730a3" },
};

function SkeletonCard() {
  return (
    <div style={S.card}>
      <div style={{ ...S.cardImg, background: "#f3f4f6",
        animation: "pulse 1.5s ease-in-out infinite" }} />
      <div style={{ padding: "14px 16px" }}>
        {[80, 55, 100, 45].map((w, i) => (
          <div key={i} style={{
            height: 12, width: `${w}%`, borderRadius: 6,
            background: "#f3f4f6", marginBottom: 10,
            animation: "pulse 1.5s ease-in-out infinite",
            animationDelay: `${i * 0.1}s`,
          }} />
        ))}
      </div>
    </div>
  );
}

function SavedPgCard({ pg, onView, onUnsave, removing }) {
  const [hovered, setHovered] = useState(false);
  const gender = GENDER_CONFIG[pg.genderPreference] || GENDER_CONFIG.ANY;
  const image  = PG_IMAGES[Number(pg.pgId) % PG_IMAGES.length];

  return (
    <div
      style={{ ...S.card, ...(hovered ? S.cardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div style={{ position: "relative", overflow: "hidden" }}>
        <img src={image} alt={pg.title}
          style={{ width: "100%", height: 168, objectFit: "cover" }} />

        <div style={S.imgOverlay} />

        {/* Gender badge */}
        <div style={{ ...S.badge,
          background: gender.bg, color: gender.color,
          position: "absolute", top: 10, left: 10 }}>
          {gender.label}
        </div>

        {/* Unsave / bookmark button */}
        <button
          onClick={(e) => { e.stopPropagation(); onUnsave(pg.pgId); }}
          disabled={removing}
          title="Remove from saved"
          style={{
            position: "absolute", top: 10, right: 10,
            width: 32, height: 32, borderRadius: "50%",
            background: removing ? "#f3f4f6" : "#fff",
            border: "none", cursor: removing ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,.15)",
            transition: "transform .15s",
            transform: hovered && !removing ? "scale(1.1)" : "scale(1)",
          }}
        >
          {removing ? "…" : "🔖"}
        </button>
      </div>

      {/* Content */}
      <div style={{ padding: "14px 16px 16px" }}>
        <div style={S.cardTitle}>{pg.title}</div>
        <div style={S.cardLoc}>📍 {pg.location}</div>
        <div style={S.cardDesc}>{pg.description || "No description."}</div>

        {/* Saved date */}
        {pg.savedAt && (
          <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 10 }}>
            Saved on {new Date(pg.savedAt).toLocaleDateString("en-IN",
              { day: "numeric", month: "short", year: "numeric" })}
          </div>
        )}

        <div style={S.cardFooter}>
          <span style={{ fontWeight: 600, fontSize: 16, color: "#374151" }}>
            ₹{Number(pg.price).toLocaleString("en-IN")}/mo
          </span>

          <button onClick={() => onView(pg.pgId)} style={S.btnPrimary}>
            View PG →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SavedPgs() {
  const navigate = useNavigate();

  const [savedPgs, setSavedPgs]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [removing, setRemoving]   = useState(null); // pgId being removed
  const [toast, setToast]         = useState(null); // { msg, type }

  useEffect(() => { fetchSaved(); }, []);

  const fetchSaved = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMySavedPgs();
      setSavedPgs(res.data);
    } catch {
      setError("Failed to load saved PGs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUnsave = async (pgId) => {
    setRemoving(pgId);
    try {
      await unsavePg(pgId);
      // Optimistic UI — remove from list instantly
      setSavedPgs((prev) => prev.filter((p) => p.pgId !== pgId));
      showToast("Removed from saved list.");
    } catch {
      showToast("Failed to remove. Try again.", "error");
    } finally {
      setRemoving(null);
    }
  };

  return (
    <div style={S.page}>
      <style>{`
        @keyframes pulse {
          0%,100% { opacity:1 }
          50%      { opacity:.45 }
        }
        @keyframes fadeIn {
          from { opacity:0; transform:translateY(8px) }
          to   { opacity:1; transform:none }
        }
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-12px) }
          to   { opacity:1; transform:none }
        }
        .saved-card { animation: fadeIn .35s ease forwards }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          ...S.toast,
          background: toast.type === "error" ? "#fee2e2" : "#d1fae5",
          color:      toast.type === "error" ? "#991b1b" : "#065f46",
        }}>
          {toast.type === "error" ? "✕" : "✓"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={S.pageHeader}>
        <div>
          <h3 style={{color:"black"}}>Saved PGs</h3>
          <p style={{color:"black"}}>Your favorite accommodations in one place  
          </p>
        </div>

        <button onClick={fetchSaved} style={S.btnOutline} disabled={loading}>
          {loading ? "Refreshing…" : "↺ Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={S.errorBanner}>
          {error}
          <button onClick={fetchSaved} style={{ marginLeft: 12,
            background: "none", border: "none",
            color: "#991b1b", cursor: "pointer", fontWeight: 600 }}>
            Retry
          </button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div style={S.grid}>
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : savedPgs.length === 0 ? (
        <EmptyState onBrowse={() => navigate("/home/browse")} />
      ) : (
        <div style={S.grid}>
          {savedPgs.map((pg, i) => (
            <div key={pg.savedId} className="saved-card"
              style={{ animationDelay: `${i * 0.05}s` }}>
              <SavedPgCard
                pg={pg}
                onView={(id)  => navigate(`/home/view/${id}`)}
                onUnsave={handleUnsave}
                removing={removing === pg.pgId}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Empty state ── */
function EmptyState({ onBrowse }) {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px" }}>
     
      <h2 style={{ fontSize: 20, fontWeight: 600, color: "#111827", marginBottom: 8 }}>
        No saved PGs yet
      </h2>
      <p style={{ fontSize: 14, color: "#6b7280", marginBottom: 24 }}>
        Browse listings and click the bookmark icon to save PGs you like.
      </p>
      <button onClick={onBrowse} style={S.btnPrimary}>
        Browse PGs →
      </button>
    </div>
  );
}

/* ── Styles ── */
const S = {
  page: {
    padding: "28px 32px",
    maxWidth: 1200,
    margin: "0 auto",
    fontFamily: "'DM Sans',system-ui,sans-serif",
    position: "relative",
  },
  pageHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 24,
  },
  pageTitle:   { fontSize: 24, fontWeight: 600, color: "#111827", margin: 0 },
  pageSubtitle:{ fontSize: 14, color: "#6b7280", marginTop: 4 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))",
    gap: 18,
  },
  card: {
    background: "#fff", border: "1px solid #e5e7eb",
    borderRadius: 14, overflow: "hidden",
    transition: "border-color .15s, box-shadow .15s, transform .15s",
    cursor: "pointer",
  },
  cardHover: {
    border: "1px solid #a5b4fc",
    boxShadow: "0 4px 24px rgba(99,102,241,.10)",
    transform: "translateY(-2px)",
  },
  cardImg:  { width: "100%", height: 168 },
  imgOverlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(to top,rgba(0,0,0,.18) 0%,transparent 60%)",
    pointerEvents: "none",
  },
  cardTitle: {
    fontSize: 15, fontWeight: 600, color: "#111827",
    marginBottom: 5, whiteSpace: "nowrap",
    overflow: "hidden", textOverflow: "ellipsis",
  },
  cardLoc:  { fontSize: 13, color: "#6b7280", marginBottom: 6 },
  cardDesc: {
    fontSize: 13, color: "#6b7280", lineHeight: 1.55,
    display: "-webkit-box", WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical", overflow: "hidden", marginBottom: 8,
  },
  cardFooter: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12, borderTop: "1px solid #f3f4f6",
  },
  badge: { fontSize: 11, fontWeight: 500, padding: "3px 9px", borderRadius: 99 },
  btnPrimary: {
    background: "#3730a3", color: "#fff", border: "none",
    padding: "8px 18px", borderRadius: 8, fontSize: 14,
    fontWeight: 500, cursor: "pointer",
    display: "inline-flex", alignItems: "center", gap: 6,
  },
  btnOutline: {
    background: "#fff", color: "#374151", border: "1px solid #e5e7eb",
    padding: "8px 16px", borderRadius: 8, fontSize: 14,
    fontWeight: 500, cursor: "pointer",
    display: "inline-flex", alignItems: "center", gap: 6,
  },
  errorBanner: {
    background: "#fee2e2", color: "#991b1b", borderRadius: 10,
    padding: "12px 16px", marginBottom: 20, fontSize: 14,
  },
  toast: {
    position: "fixed", top: 20, right: 20, zIndex: 100,
    padding: "10px 18px", borderRadius: 10, fontSize: 14,
    fontWeight: 500, boxShadow: "0 4px 20px rgba(0,0,0,.12)",
    animation: "slideDown .25s ease",
  },
};