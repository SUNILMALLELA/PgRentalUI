import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { updatePg } from "../services/pgService";
import Spinner from "../../../components/Spinner";
import { C, FONT, inputBase } from "../../../theme";

const GENDER_OPTIONS = [
  { value:"",       label:"Select gender preference" },
  { value:"MALE",   label:"Male only"               },
  { value:"FEMALE", label:"Female only"             },
  { value:"ANY",    label:"Any gender"              },
];

function validate(f) {
  const e = {};
  if (!f.title.trim())       e.title       = "PG name is required";
  if (!f.location.trim())    e.location    = "Location is required";
  if (!f.description.trim()) e.description = "Description is required";
  if (!f.price||Number(f.price)<=0) e.price = "Enter a valid rent amount";
  return e;
}

export default function EditPg() {
  const { state } = useLocation() || {};
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [form, setForm] = useState({
    title:            state?.title            || "",
    location:         state?.location         || "",
    description:      state?.description      || "",
    price:            state?.price            || "",
    genderPreference: state?.genderPreference || "",
  });
  const [errors, setErrors] = useState({});
  const [touch,  setTouch]  = useState({});
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]:value }));
    if (touch[name]) setErrors((v) => ({ ...v, [name]:validate({ ...form, [name]:value })[name] }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouch((t) => ({ ...t, [name]:true }));
    setErrors((v) => ({ ...v, [name]:validate(form)[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setTouch({ title:true, location:true, description:true, price:true });
      return;
    }
    setStatus("loading");
    try {
      await updatePg(id, form);
      setStatus("success");
      setTimeout(() => navigate("/home/listings"), 1800);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Update failed.";
      setStatus({ error: typeof msg === "string" ? msg : "Update failed." });
    }
  };

  const inp = (name) => ({
    ...inputBase, paddingLeft:36,
    borderColor: touch[name]&&errors[name] ? "#fca5a5" : C.gray200,
    background:  touch[name]&&errors[name] ? "#fff5f5" : C.white,
  });

  const disabled = status === "loading" || status === "success";

  return (
    <>
      <style>{`
        @keyframes pgSpin { to { transform:rotate(360deg); } }
        .ep-input:focus { border-color:${C.blue500}!important; box-shadow:0 0 0 3px rgba(37,84,224,.12)!important; outline:none; }
        .ep-input::placeholder { color:${C.gray300}; font-size:13px; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }
      `}</style>

      <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 56px)", overflow:"hidden", padding:"16px 20px", background:C.gray50, fontFamily:FONT }}>

        {/* Title bar */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:`linear-gradient(135deg,#1e40af,${C.blue500})`, borderRadius:12, padding:"14px 20px", marginBottom:14, flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:38, height:38, borderRadius:9, background:"rgba(255,255,255,.18)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 9l1.5-1.5M13.5 2L14 2.5l-8 8L4.5 9l9-7z" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 14h12" stroke="white" strokeWidth="1.4" strokeLinecap="round"/></svg>
            </div>
            <div>
              <h1 style={{ fontSize:15, fontWeight:700, color:"#fff" }}>Edit PG Listing</h1>
              <p style={{ fontSize:11, color:"rgba(255,255,255,.65)", marginTop:2 }}>Update your listing — changes go live after review</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate("/home/listings")}
            style={{ display:"flex", alignItems:"center", gap:7, background:"rgba(255,255,255,.12)", border:"1px solid rgba(255,255,255,.22)", color:"#fff", padding:"6px 14px", borderRadius:7, fontSize:12, fontWeight:500, cursor:"pointer", fontFamily:FONT }}>
            ← Back
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display:"flex", flexDirection:"column", gap:12, flex:1, minHeight:0 }}>
          <div style={{ display:"flex", gap:14, flex:1, minHeight:0 }}>

            {/* Card 1 */}
            <div style={{ flex:"1.35", background:C.white, border:`1px solid ${C.gray200}`, borderRadius:12, overflow:"hidden", display:"flex", flexDirection:"column", minHeight:0 }}>
              <div style={{ display:"flex", alignItems:"center", gap:11, padding:"11px 16px", borderBottom:`1px solid ${C.gray100}`, background:"#eff6ff", flexShrink:0 }}>
                <div style={{ fontSize:12.5, fontWeight:700, color:C.gray900 }}>Basic Information</div>
              </div>
              <div style={{ padding:"14px 16px", flex:1, overflowY:"auto" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
                  <FF label="PG Name" required error={touch.title&&errors.title}>
                    <W><I><HomeIco/></I><input className="ep-input" name="title" value={form.title} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Green View PG" style={inp("title")}/></W>
                  </FF>
                  <FF label="Location" required error={touch.location&&errors.location}>
                    <W><I><PinIco/></I><input className="ep-input" name="location" value={form.location} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Koramangala, Bangalore" style={inp("location")}/></W>
                  </FF>
                </div>
                <FF label="Description" required error={touch.description&&errors.description}>
                  <W><I style={{ top:11, transform:"none" }}><TextIco/></I>
                    <textarea className="ep-input" name="description" value={form.description} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Describe amenities, house rules…"
                      style={{ ...inp("description"), height:88, paddingTop:9, resize:"none", lineHeight:1.55 }}/>
                  </W>
                </FF>
              </div>
            </div>

            {/* Card 2 */}
            <div style={{ flex:"0.85", background:C.white, border:`1px solid ${C.gray200}`, borderRadius:12, overflow:"hidden", display:"flex", flexDirection:"column", minHeight:0 }}>
              <div style={{ display:"flex", alignItems:"center", gap:11, padding:"11px 16px", borderBottom:`1px solid ${C.gray100}`, background:"#f0fdf4", flexShrink:0 }}>
                <div style={{ fontSize:12.5, fontWeight:700, color:C.gray900 }}>Pricing & Preferences</div>
              </div>
              <div style={{ padding:"14px 16px", flex:1, overflowY:"auto" }}>
                <FF label="Monthly Rent (₹)" required error={touch.price&&errors.price}>
                  <W>
                    <span style={{ position:"absolute", left:0, top:0, bottom:0, width:36, display:"flex", alignItems:"center", justifyContent:"center", borderRight:`1.5px solid ${C.gray200}`, fontSize:13, fontWeight:700, color:C.gray500, pointerEvents:"none", zIndex:1, borderRadius:"8px 0 0 8px" }}>₹</span>
                    <input className="ep-input" type="number" name="price" value={form.price} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 8500" style={{ ...inp("price"), paddingLeft:44 }}/>
                  </W>
                  <div style={{ fontSize:11, color:C.gray400, marginTop:4 }}>Enter amount in Indian Rupees</div>
                </FF>

                <FF label="Gender Preference">
                  <W><I><PersonIco/></I>
                    <select className="ep-input" name="genderPreference" value={form.genderPreference} onChange={handleChange}
                      style={{ ...inputBase, paddingLeft:36, appearance:"none", cursor:"pointer", borderColor:C.gray200 }}>
                      {GENDER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </W>
                </FF>

                {status === "success" && <div style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 12px", borderRadius:8, border:"1px solid #86efac", background:"#f0fdf4", color:"#15803d", fontSize:12, fontWeight:500, marginBottom:10 }}>✓ Updated! Redirecting…</div>}
                {status?.error      && <div style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 12px", borderRadius:8, border:"1px solid #fca5a5", background:C.red50, color:C.red600, fontSize:12, fontWeight:500, marginBottom:10 }}>⚠ {status.error}</div>}

                <div style={{ display:"flex", alignItems:"flex-start", gap:8, background:C.blue50, border:`1px solid ${C.blue100}`, borderRadius:8, padding:"9px 12px", fontSize:11, color:C.blue600, lineHeight:1.55 }}>
                  ℹ Changes will be reviewed before going live.
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"11px 16px", background:C.white, border:`1px solid ${C.gray200}`, borderRadius:10, flexShrink:0 }}>
            <span style={{ fontSize:12, color:C.gray400 }}><span style={{ color:"#e24b4a", fontWeight:700 }}>* </span>Required fields</span>
            <div style={{ display:"flex", gap:10 }}>
              <button type="button" onClick={() => navigate("/home/listings")}
                style={{ display:"flex", alignItems:"center", gap:7, height:38, padding:"0 20px", borderRadius:8, border:`1.5px solid ${C.gray200}`, background:C.white, fontSize:13, fontWeight:500, color:C.gray600, cursor:"pointer", fontFamily:FONT }}>
                Cancel
              </button>
              <button type="submit" disabled={disabled}
                style={{ display:"flex", alignItems:"center", gap:7, height:38, padding:"0 22px", borderRadius:8, border:"none", background:`linear-gradient(135deg,${C.blue600},${C.blue500})`, fontSize:13, fontWeight:600, color:"#fff", fontFamily:FONT, cursor:disabled?"not-allowed":"pointer", opacity:disabled?.8:1 }}>
                {status==="loading" ? <Spinner/> : "✓"}
                {status==="loading" ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

const W       = ({ children }) => <div style={{ position:"relative" }}>{children}</div>;
const I       = ({ children, style={} }) => <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"#9ca3af", display:"flex", alignItems:"center", pointerEvents:"none", zIndex:1, ...style }}>{children}</span>;
const FF      = ({ label, required, error, children }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:14 }}>
    <label style={{ fontSize:12, fontWeight:600, color:"#374151" }}>{label} {required&&<span style={{ color:"#e24b4a" }}>*</span>}</label>
    {children}
    {error && <div style={{ fontSize:11, color:C.red600 }}>⚠ {error}</div>}
  </div>
);
const HomeIco  = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M2 8l6-5 6 5v6h-4v-3H6v3H2V8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
const PinIco   = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 2a4 4 0 014 4c0 3-4 8-4 8S4 9 4 6a4 4 0 014-4z" stroke="currentColor" strokeWidth="1.4"/></svg>;
const TextIco  = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 4h10M3 7h10M3 10h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
const PersonIco= () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.4"/><path d="M2 14c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
