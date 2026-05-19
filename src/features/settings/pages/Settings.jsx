// src/features/settings/pages/Settings.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getSettings,
  updateSettings,
  deleteAccount,
} from "../services/settingsService";

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 300,
      padding: "10px 18px", borderRadius: 10, fontSize: 14, fontWeight: 500,
      boxShadow: "0 4px 20px rgba(0,0,0,.12)",
      animation: "slideDown .25s ease",
      background: toast.type === "error" ? "#fee2e2" : "#d1fae5",
      color:      toast.type === "error" ? "#991b1b" : "#065f46",
      display: "flex", alignItems: "center", gap: 8,
    }}>
      {toast.type === "error" ? "✕" : "✓"} {toast.msg}
    </div>
  );
}

// Reusable toggle switch
function Toggle({ value, onChange, disabled }) {
  return (
    <div
      onClick={() => !disabled && onChange(!value)}
      style={{
        width: 44, height: 24, borderRadius: 99,
        background: value ? "#3730a3" : "#d1d5db",
        position: "relative", cursor: disabled ? "not-allowed" : "pointer",
        transition: "background .2s", flexShrink: 0,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: "50%", background: "#fff",
        position: "absolute", top: 3,
        left: value ? 23 : 3,
        transition: "left .2s",
        boxShadow: "0 1px 4px rgba(0,0,0,.2)",
      }} />
    </div>
  );
}

// Section wrapper
function Section({ title, subtitle, children }) {
  return (
    <div style={S.section}>
      <div style={S.sectionHeader}>
        <h2 style={S.sectionTitle}>{title}</h2>
        {subtitle && <p style={S.sectionSub}>{subtitle}</p>}
      </div>
      <div style={S.sectionBody}>{children}</div>
    </div>
  );
}

// Row inside a section
function SettingRow({ label, description, control }) {
  return (
    <div style={S.row}>
      <div style={{ flex: 1 }}>
        <div style={S.rowLabel}>{label}</div>
        {description && <div style={S.rowDesc}>{description}</div>}
      </div>
      <div style={{ flexShrink: 0 }}>{control}</div>
    </div>
  );
}

/* ─── Delete Account Modal ───────────────────────────────────────────────── */

function DeleteAccountModal({ onConfirm, onClose }) {
  const [confirmed, setConfirmed] = useState("");
  const [deleting,  setDeleting]  = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try { await onConfirm(); }
    finally { setDeleting(false); }
  };

  return (
    <div style={S.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        {/* Warning icon */}
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "#fee2e2", display: "flex",
          alignItems: "center", justifyContent: "center",
          fontSize: 26, margin: "0 auto 16px",
        }}>⚠️</div>

        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#111827",
          textAlign: "center", marginBottom: 8 }}>
          Delete Account
        </h2>
        <p style={{ fontSize: 14, color: "#6b7280", textAlign: "center",
          marginBottom: 20, lineHeight: 1.6 }}>
          This will permanently delete your account, all your bookings, saved PGs,
          and reviews. <strong>This cannot be undone.</strong>
        </p>

        <label style={S.label}>
          Type <strong>DELETE</strong> to confirm
        </label>
        <input
          type="text"
          value={confirmed}
          onChange={(e) => setConfirmed(e.target.value)}
          placeholder="DELETE"
          style={{ ...S.input, marginBottom: 20, display: "block", width: "100%" }}
        />

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={handleConfirm}
            disabled={confirmed !== "DELETE" || deleting}
            style={{
              flex: 1, padding: "10px 0", borderRadius: 9,
              background: confirmed === "DELETE" ? "#dc2626" : "#fee2e2",
              color: confirmed === "DELETE" ? "#fff" : "#9ca3af",
              border: "none", fontWeight: 600, fontSize: 14,
              cursor: confirmed === "DELETE" ? "pointer" : "not-allowed",
              transition: "all .2s",
            }}
          >
            {deleting ? "Deleting…" : "Delete My Account"}
          </button>
          <button onClick={onClose} style={S.btnOutline}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────────────────────── */

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi (हिन्दी)" },
  { value: "kn", label: "Kannada (ಕನ್ನಡ)" },
  { value: "ta", label: "Tamil (தமிழ்)" },
  { value: "te", label: "Telugu (తెలుగు)" },
  { value: "mr", label: "Marathi (मराठी)" },
];

const CURRENCIES = [
  { value: "INR", label: "₹ Indian Rupee (INR)" },
  { value: "USD", label: "$ US Dollar (USD)" },
  { value: "EUR", label: "€ Euro (EUR)" },
];

export default function Settings() {
  const navigate = useNavigate();

  const [form,    setForm]    = useState(null);  // null = still loading
  const [saving,  setSaving]  = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await getSettings();
        setForm(res.data);
      } catch {
        showToast("Failed to load settings.", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateSettings(form);
      setForm(res.data);
      showToast("Settings saved successfully.");

      // Apply theme to root immediately (connect to your global theme system)
      document.documentElement.setAttribute("data-theme", res.data.theme);
    } catch {
      showToast("Failed to save settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      // Clear auth and redirect to login
      localStorage.clear();
      navigate("/login", { replace: true });
    } catch {
      showToast("Failed to delete account. Try again.", "error");
      throw new Error("delete failed");
    }
  };

  if (loading) {
    return (
      <div style={S.page}>
        <div style={S.pageHeader}>
          <h1 style={S.pageTitle}> Settings</h1>
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} style={{ ...S.section, marginBottom: 16 }}>
            <div style={{
              height: 16, width: "30%", borderRadius: 6,
              background: "#f3f4f6", marginBottom: 14,
              animation: "pulse 1.5s ease-in-out infinite",
            }} />
            {[60, 80, 50].map((w, j) => (
              <div key={j} style={{
                height: 12, width: `${w}%`, borderRadius: 6,
                background: "#f3f4f6", marginBottom: 10,
                animation: "pulse 1.5s ease-in-out infinite",
                animationDelay: `${j * 0.1}s`,
              }} />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={S.page}>
      <style>{`
        @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:.45} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-14px)} to{opacity:1;transform:none} }
        @keyframes fadeIn    { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        select { appearance: auto; }
      `}</style>

      <Toast toast={toast} />

      {/* Header */}
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.pageTitle}> Settings</h1>
          <p style={S.pageSubtitle}>Manage your preferences and account</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{ ...S.btnPrimary, opacity: saving ? 0.8 : 1 }}
        >
          {saving ? "Saving…" : " Save Changes"}
        </button>
      </div>

      <div style={{ animation: "fadeIn .3s ease" }}>

        {/* ── 1. Notifications ──────────────────────────────────────────── */}
        <Section
          title=" Notifications"
          subtitle="Choose what you get notified about"
        >
          <SettingRow
            label="Booking updates"
            description="Get notified when a booking is approved, rejected or pending"
            control={
              <Toggle
                value={form.emailOnBooking}
                onChange={(v) => set("emailOnBooking", v)}
              />
            }
          />
          <SettingRow
            label="Review alerts"
            description="Get notified when someone reviews your PG"
            control={
              <Toggle
                value={form.emailOnReview}
                onChange={(v) => set("emailOnReview", v)}
              />
            }
          />
          <SettingRow
            label="In-app notifications"
            description="Show notification badges and alerts inside the app"
            control={
              <Toggle
                value={form.appNotifications}
                onChange={(v) => set("appNotifications", v)}
              />
            }
          />
        </Section>

        

       

        {/* ── 4. Privacy & Account ──────────────────────────────────────── */}
        <Section
          title=" Privacy & Account"
          subtitle="Manage your account security and data"
        >
          <SettingRow
            label="Change Password"
            description="Update your account password"
            control={
              <button
                onClick={() => navigate("/home/profile")}
                style={S.btnOutline}
              >
                Go to Profile →
              </button>
            }
          />
          <SettingRow
            label="Log out of all devices"
            description="Invalidates all active sessions across devices"
            control={
              <button
                onClick={() => {
                  localStorage.clear();
                  navigate("/login", { replace: true });
                }}
                style={{ ...S.btnOutline, color: "#d97706", borderColor: "#fde68a" }}
              >
                Logout All
              </button>
            }
          />

          {/* Danger zone */}
          <div style={{
            marginTop: 20, padding: "18px 20px",
            background: "#fff5f5", border: "1px solid #fecaca",
            borderRadius: 12,
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#991b1b", marginBottom: 4 }}>
              Danger Zone
            </div>
            <p style={{ fontSize: 13, color: "#b91c1c", margin: "0 0 14px", lineHeight: 1.6 }}>
              Deleting your account is permanent and cannot be undone. All your data
              including bookings, saved PGs, and reviews will be removed.
            </p>
            <button
              onClick={() => setShowDeleteModal(true)}
              style={{
                background: "#dc2626", color: "#fff", border: "none",
                padding: "9px 18px", borderRadius: 8, fontSize: 13,
                fontWeight: 600, cursor: "pointer",
              }}
            >
               Delete My Account
            </button>
          </div>
        </Section>

      </div>

      {/* Delete account modal */}
      {showDeleteModal && (
        <DeleteAccountModal
          onConfirm={handleDeleteAccount}
          onClose={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const S = {
  page: {
    padding: "28px 32px",
    maxWidth: 800,
    margin: "0 auto",
    fontFamily: "'DM Sans',system-ui,sans-serif",
    position: "relative",
  },
  pageHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-start", marginBottom: 28,
  },
  pageTitle:    { fontSize: 24, fontWeight: 600, color: "#111827", margin: 0 },
  pageSubtitle: { fontSize: 14, color: "#6b7280", marginTop: 4 },

  section: {
    background: "#fff", border: "1px solid #e5e7eb",
    borderRadius: 14, marginBottom: 20,
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(0,0,0,.04)",
  },
  sectionHeader: {
    padding: "18px 22px 14px",
    borderBottom: "1px solid #f3f4f6",
  },
  sectionTitle: {
    fontSize: 15, fontWeight: 600, color: "#111827",
    margin: 0, marginBottom: 3,
  },
  sectionSub: {
    fontSize: 13, color: "#9ca3af", margin: 0,
  },
  sectionBody: { padding: "6px 0" },

  row: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 16, padding: "15px 22px",
    borderBottom: "1px solid #f9fafb",
  },
  rowLabel: { fontSize: 14, fontWeight: 500, color: "#111827", marginBottom: 2 },
  rowDesc:  { fontSize: 12, color: "#9ca3af" },

  select: {
    padding: "7px 12px", borderRadius: 8,
    border: "1px solid #e5e7eb", fontSize: 13,
    color: "#111827", background: "#f9fafb",
    outline: "none", cursor: "pointer",
    minWidth: 180,
  },
  input: {
    padding: "9px 12px", borderRadius: 8,
    border: "1px solid #e5e7eb", fontSize: 14,
    color: "#111827", background: "#f9fafb",
    outline: "none", boxSizing: "border-box",
  },
  label: {
    display: "block", fontSize: 13, fontWeight: 500,
    color: "#374151", marginBottom: 8,
  },
  btnPrimary: {
    background: "#3730a3", color: "#fff", border: "none",
    padding: "10px 20px", borderRadius: 9, fontSize: 14,
    fontWeight: 500, cursor: "pointer",
    display: "inline-flex", alignItems: "center", gap: 7,
  },
  btnOutline: {
    background: "#fff", color: "#374151", border: "1px solid #e5e7eb",
    padding: "8px 14px", borderRadius: 8, fontSize: 13,
    fontWeight: 500, cursor: "pointer",
    display: "inline-flex", alignItems: "center",
  },
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,.45)",
    zIndex: 50, display: "flex", alignItems: "center",
    justifyContent: "center", padding: 20,
  },
  modal: {
    background: "#fff", borderRadius: 16, padding: 28,
    width: "100%", maxWidth: 440,
    boxShadow: "0 20px 60px rgba(0,0,0,.18)",
  },
};
