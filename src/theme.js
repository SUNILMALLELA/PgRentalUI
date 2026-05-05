/* ─────────────────────────────────────────────────────
   theme.js  –  Single source of truth for all colours,
   fonts, and base input styles.
   Import { C, FONT, inputBase, GLOBAL_CSS } anywhere.
───────────────────────────────────────────────────── */

export const C = {
  /* blues */
  blue600: "#1c4ed8",
  blue500: "#2563eb",
  blue100: "#dbeafe",
  blue50:  "#eff6ff",

  /* grays */
  gray900: "#111827",
  gray700: "#374151",
  gray600: "#4b5563",
  gray500: "#6b7280",
  gray400: "#9ca3af",
  gray300: "#d1d5db",
  gray200: "#e5e7eb",
  gray100: "#f3f4f6",
  gray50:  "#f9fafb",

  /* status */
  red600:  "#dc2626",
  red100:  "#fee2e2",
  red50:   "#fef2f2",
  green600:"#16a34a",
  amber500:"#f59e0b",

  white:   "#ffffff",
};

export const FONT = "'Plus Jakarta Sans', 'Segoe UI', sans-serif";

/** Base style object for every <input> / <textarea> / <select> */
export const inputBase = {
  width:        "100%",
  height:       40,
  padding:      "0 12px",
  border:       `1.5px solid ${C.gray200}`,
  borderRadius: 9,
  fontSize:     13,
  fontFamily:   FONT,
  color:        C.gray900,
  background:   C.gray50,
  outline:      "none",
  transition:   "border-color .15s, box-shadow .15s, background .15s",
  appearance:   "none",
};

/** Global CSS injected once at the root layout */
export const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: ${FONT}; }

  @keyframes pgFadeIn  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
  @keyframes pgSpin    { to   { transform: rotate(360deg); } }
  @keyframes pgPulse   { 0%,100%{opacity:1} 50%{opacity:.45} }

  /* shared input focus ring */
  .pg-input:focus {
    border-color: ${C.blue500} !important;
    box-shadow: 0 0 0 3px rgba(37,99,235,0.1) !important;
    background: ${C.white} !important;
    outline: none;
  }
  .pg-input::placeholder { color: ${C.gray300}; font-size: 13px; }

  /* primary button */
  .pg-btn-primary {
    display: inline-flex; align-items: center; gap: 7px;
    height: 38px; padding: 0 20px;
    border-radius: 9px; border: none;
    background: linear-gradient(135deg, ${C.blue600}, ${C.blue500});
    color: #fff; font-family: ${FONT}; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: opacity .15s;
  }
  .pg-btn-primary:disabled { opacity: .7; cursor: not-allowed; }

  /* ghost / outline button */
  .pg-btn-ghost {
    display: inline-flex; align-items: center; gap: 7px;
    height: 38px; padding: 0 18px;
    border-radius: 9px; border: 1.5px solid ${C.gray200};
    background: transparent;
    color: ${C.gray600}; font-family: ${FONT}; font-size: 13px; font-weight: 500;
    cursor: pointer; transition: background .12s, border-color .12s;
  }
  .pg-btn-ghost:hover { background: ${C.gray50}; border-color: ${C.gray300}; }

  /* sidebar nav item hover */
  .pg-nav-item:hover { background: ${C.gray100} !important; }

  /* scrollbar */
  ::-webkit-scrollbar        { width: 4px; }
  ::-webkit-scrollbar-track  { background: transparent; }
  ::-webkit-scrollbar-thumb  { background: ${C.gray200}; border-radius: 4px; }
`;
