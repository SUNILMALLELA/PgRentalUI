import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPgById } from "../services/pgService";
import { createBooking } from "../../bookings/services/bookingService";
import StatusBadge from "../../../components/StatusBadge";

// ── NEW IMPORT ─────────────────────────────────────────────────────────────
import { savePg,unsavePg,checkIsSaved } from "../../savedPg/services/savedPgService";
// ──────────────────────────────────────────────────────────────────────────

/* PG Images */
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

export default function ViewPg() {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [pg, setPg]           = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const [activeTab, setActiveTab] = useState("overview");

  const [showModal, setShowModal] = useState(false);

  const [visitDate, setVisitDate] = useState("");
  const [note, setNote]           = useState("");

  const [booked, setBooked] = useState(false);

  // ── NEW STATE ────────────────────────────────────────────────────────────
  const [saved, setSaved]             = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [toast, setToast]             = useState(null); // { msg, type }
  // ─────────────────────────────────────────────────────────────────────────

  // ── UPDATED useEffect — now also checks save status after PG loads ───────
  useEffect(() => {
    if (!id) return;

    setLoading(true);

    getPgById(id)
      .then((res) => {
        setPg(res.data);
        // NEW: check if this PG is already saved by the current user
        return checkIsSaved(id);
      })
      .then((res) => setSaved(res.data))          // res.data is boolean
      .catch(() => setError("Could not load this listing."))
      .finally(() => setLoading(false));
  }, [id]);
  // ─────────────────────────────────────────────────────────────────────────

  // ── NEW: toast helper ────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };
  // ─────────────────────────────────────────────────────────────────────────

  // ── NEW: save / unsave toggle handler ────────────────────────────────────
  const handleSaveToggle = async () => {
    setSaveLoading(true);
    try {
      if (saved) {
        await unsavePg(pg.id);
        setSaved(false);
        showToast("Removed from saved list.");
      } else {
        await savePg(pg.id);
        setSaved(true);
        showToast("PG saved successfully! ");
      }
    } catch {
      showToast("Action failed. Please try again.", "error");
    } finally {
      setSaveLoading(false);
    }
  };
  // ─────────────────────────────────────────────────────────────────────────

  const handleBooking = async () => {
    try {
      await createBooking({
        pgId: pg.id,
        visitDate,
        note,
      });

      setBooked(true);
      setShowModal(false);
    } catch {
      alert("Booking failed. Please try again.");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
        Loading…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#991b1b" }}>
        {error}
        <button
          onClick={() => navigate(-1)}
          style={{ marginLeft: 10, cursor: "pointer" }}
        >
          Go back
        </button>
      </div>
    );
  }

  if (!pg) return null;

  const gender = GENDER_CONFIG[pg.genderPreference] || GENDER_CONFIG.ANY;

  /* Dynamic Image */
  const image = PG_IMAGES[Number(id) % PG_IMAGES.length];

  return (
    <div style={S.page}>
      <style>
        {`
          @keyframes fadeIn {
            from { opacity:0; transform:translateY(8px) }
            to   { opacity:1; transform:none }
          }

          /* NEW — toast slide-down animation */
          @keyframes slideDown {
            from { opacity:0; transform:translateY(-14px) }
            to   { opacity:1; transform:none }
          }

          /* NEW — save button pulse when active */
          @keyframes savePop {
            0%   { transform: scale(1) }
            40%  { transform: scale(1.18) }
            100% { transform: scale(1) }
          }
        `}
      </style>

      {/* ── NEW: Toast notification ────────────────────────────────────── */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 200,
            padding: "10px 18px",
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 500,
            boxShadow: "0 4px 20px rgba(0,0,0,.12)",
            animation: "slideDown .25s ease",
            background: toast.type === "error" ? "#fee2e2" : "#d1fae5",
            color:      toast.type === "error" ? "#991b1b" : "#065f46",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {toast.type === "error" ? "✕" : "✓"} {toast.msg}
        </div>
      )}
      {/* ───────────────────────────────────────────────────────────────── */}

      {/* Breadcrumb */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 14,
            color: "#6b7280",
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: 0,
            fontWeight: 500,
          }}
        >
          ← Back to listings
        </button>

        <span style={{ color: "#d1d5db" }}>›</span>

        <span style={{ fontSize: 13, color: "#6b7280" }}>
          {pg.title}
        </span>
      </div>

      {/* Hero */}
      <div style={S.hero}>
        <img
          src={image}
          alt={pg.title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        <div style={S.heroOverlay} />

        {/* ── NEW: Save / Bookmark button floating on hero ──────────────── */}
        <button
          onClick={handleSaveToggle}
          disabled={saveLoading}
          title={saved ? "Remove from saved" : "Save this PG"}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: saved ? "#3730a3" : "rgba(255,255,255,0.92)",
            border: "none",
            cursor: saveLoading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            boxShadow: "0 2px 12px rgba(0,0,0,.25)",
            transition: "background .2s, transform .15s",
            animation: saved && !saveLoading ? "savePop .35s ease" : "none",
            zIndex: 10,
          }}
        >
          {saveLoading
            ? <span style={{ fontSize: 12, color: "#6b7280" }}>…</span>
            : <span style={{ filter: saved ? "brightness(10)" : "none" }}>🔖</span>
          }
        </button>
        {/* ───────────────────────────────────────────────────────────────── */}

        <div style={{ position: "absolute", bottom: 20, left: 20 }}>
          <span
            style={{
              ...S.genderBadge,
              background: gender.bg,
              color: gender.color,
            }}
          >
            {gender.label}
          </span>

          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: "#fff",
              margin: "6px 0 4px",
            }}
          >
            {pg.title}
          </h1>

          <div style={{ color: "rgba(255,255,255,.85)", fontSize: 14 }}>
            📍 {pg.location}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={S.body}>
        {/* Left */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Tabs */}
          <div style={S.tabRow}>
            {["overview", "amenities", "rules"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                style={{
                  ...S.tab,
                  ...(activeTab === t ? S.tabActive : {}),
                }}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* Overview */}
          {activeTab === "overview" && (
            <div>
              <h2 style={S.sectionTitle}>About this PG</h2>

              <p style={S.desc}>
                {pg.description || "No description provided."}
              </p>

              <div style={S.infoGrid}>
                {[
                  {
                    label: "Monthly rent",
                    value: `₹${Number(pg.price).toLocaleString("en-IN")}/mo`,
                  },
                  { label: "Gender",    value: gender.label },
                  { label: "Location",  value: pg.location  },
                  { label: "Listed by", value: pg.ownerName || "Owner" },
                ].map(({ label, value }) => (
                  <div key={label} style={S.infoCard}>
                    <div style={S.infoLabel}>{label}</div>
                    <div style={S.infoValue}>{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          {activeTab === "amenities" && (
            <div>
              <h2 style={S.sectionTitle}>Amenities</h2>
              <p style={{ fontSize: 14, color: "#6b7280" }}>
                Amenities are mentioned in the description above.
              </p>
            </div>
          )}

          {/* Rules */}
          {activeTab === "rules" && (
            <div>
              <h2 style={S.sectionTitle}>House rules</h2>

              {[
                "No smoking inside rooms",
                "Guests must leave by 10 PM",
                "Keep common areas clean",
              ].map((r) => (
                <div
                  key={r}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "11px 0",
                    borderBottom: "1px solid #f9fafb",
                  }}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      background: "#d1fae5",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#065f46",
                      flexShrink: 0,
                      fontSize: 13,
                    }}
                  >
                    ✓
                  </span>

                  <span style={{ fontSize: 14, color: "#374151" }}>{r}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={S.sidebar}>
          <div style={S.priceCard}>
            <div
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#111827",
              }}
            >
              ₹{Number(pg.price).toLocaleString("en-IN")}
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 400,
                  color: "#6b7280",
                }}
              >
                /month
              </span>
            </div>

            <div
              style={{
                height: 1,
                background: "#f3f4f6",
                margin: "14px 0",
              }}
            />

            {/* Owner */}
            {pg.ownerName && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: "#EEF2FF",
                    color: "#3730a3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    fontWeight: 600,
                  }}
                >
                  {pg.ownerName[0].toUpperCase()}
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 500,
                      color: "#111827",
                    }}
                  >
                    {pg.ownerName}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    Property owner
                  </div>
                </div>
              </div>
            )}

            {/* Booking Success */}
            {booked && (
              <div
                style={{
                  background: "#d1fae5",
                  color: "#065f46",
                  borderRadius: 8,
                  padding: "10px 14px",
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 12,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                ✓ Booking request sent!
              </div>
            )}

            {/* Book Button */}
            <button
              onClick={() => setShowModal(true)}
              disabled={booked}
              style={{
                ...S.btnPrimary,
                width: "100%",
                justifyContent: "center",
                marginBottom: 10,
                opacity: booked ? 0.7 : 1,
              }}
            >
              {booked ? "Requested" : "Book a visit"}
            </button>

            {/* ── NEW: Save / Unsave button in sidebar ──────────────────── */}
            <button
              onClick={handleSaveToggle}
              disabled={saveLoading}
              style={{
                ...S.btnOutline,
                width: "100%",
                justifyContent: "center",
                marginBottom: 10,
                // Highlight when saved
                color:       saved ? "#3730a3" : "#374151",
                borderColor: saved ? "#a5b4fc"  : "#e5e7eb",
                background:  saved ? "#EEF2FF"  : "#fff",
                transition:  "all .2s",
                opacity: saveLoading ? 0.7 : 1,
                cursor: saveLoading ? "not-allowed" : "pointer",
              }}
            >
              {saveLoading
                ? "Please wait…"
                : saved
                  ? " Saved"
                  : " Save PG"
              }
            </button>
            {/* ───────────────────────────────────────────────────────────── */}

            {/* Phone */}
            {pg.ownerPhone && (
              <div
                style={{
                  fontSize: 13,
                  color: "#6b7280",
                  textAlign: "center",
                }}
              >
                {pg.ownerPhone}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showModal && (
        <div
          style={S.overlay}
          onClick={(e) =>
            e.target === e.currentTarget && setShowModal(false)
          }
        >
          <div style={S.modal}>
            <h2
              style={{
                fontSize: 18,
                fontWeight: 600,
                marginBottom: 4,
              }}
            >
              Book a visit
            </h2>

            <p
              style={{
                fontSize: 14,
                color: "#6b7280",
                marginBottom: 20,
              }}
            >
              Choose a date and we'll notify the owner.
            </p>

            <label style={S.modalLabel}>Preferred visit date</label>

            <input
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              style={{ ...S.modalInput, marginBottom: 16 }}
            />

            <label style={S.modalLabel}>Message to owner</label>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any specific requirements?"
              rows={3}
              style={{ ...S.modalInput, resize: "vertical", marginBottom: 20 }}
            />

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={handleBooking}
                disabled={!visitDate}
                style={{
                  ...S.btnPrimary,
                  flex: 1,
                  justifyContent: "center",
                  opacity: !visitDate ? 0.6 : 1,
                }}
              >
                Confirm request
              </button>

              <button
                onClick={() => setShowModal(false)}
                style={S.btnOutline}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Styles (unchanged from original + no new additions needed) ─────────── */
const S = {
  page: {
    maxWidth: 1100,
    margin: "0 auto",
    padding: "20px 28px 60px",
    fontFamily: "'DM Sans',system-ui,sans-serif",
  },

  hero: {
    width: "100%",
    height: 400,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    marginBottom: 28,
  },

  heroOverlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(to top,rgba(0,0,0,.6) 0%,transparent 55%)",
    pointerEvents: "none",
  },

  genderBadge: {
    display: "inline-block",
    fontSize: 12,
    fontWeight: 500,
    padding: "3px 10px",
    borderRadius: 99,
  },

  body: {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 32,
    alignItems: "start",
  },

  tabRow: {
    display: "flex",
    gap: 4,
    borderBottom: "1px solid #f3f4f6",
    marginBottom: 24,
  },

  tab: {
    padding: "10px 18px",
    background: "none",
    border: "none",
    borderBottom: "2px solid transparent",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    color: "#6b7280",
    marginBottom: -1,
  },

  tabActive: {
    color: "#3730a3",
    borderBottomColor: "#3730a3",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 600,
    color: "#111827",
    marginBottom: 12,
    marginTop: 0,
  },

  desc: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 1.7,
    marginBottom: 24,
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2,1fr)",
    gap: 12,
  },

  infoCard: {
    background: "#f9fafb",
    border: "1px solid #f3f4f6",
    borderRadius: 10,
    padding: "14px 16px",
  },

  infoLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: 6,
  },

  infoValue: {
    fontSize: 17,
    fontWeight: 600,
    color: "#111827",
  },

  sidebar: {
    position: "sticky",
    top: 24,
  },

  priceCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 14,
    padding: "20px",
    boxShadow: "0 4px 20px rgba(0,0,0,.06)",
  },

  btnPrimary: {
    background: "#3730a3",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: 9,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
  },

  btnOutline: {
    background: "#fff",
    color: "#374151",
    border: "1px solid #e5e7eb",
    padding: "10px 16px",
    borderRadius: 9,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.45)",
    zIndex: 50,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },

  modal: {
    background: "#fff",
    borderRadius: 16,
    padding: "28px",
    width: "100%",
    maxWidth: 440,
    boxShadow: "0 20px 60px rgba(0,0,0,.18)",
  },

  modalLabel: {
    display: "block",
    fontSize: 13,
    fontWeight: 500,
    color: "#374151",
    marginBottom: 6,
  },

  modalInput: {
    width: "100%",
    padding: "9px 12px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    fontSize: 14,
    color: "#111827",
    background: "#f9fafb",
    outline: "none",
    display: "block",
    boxSizing: "border-box",
  },
};
