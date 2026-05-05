import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPg } from "../services/pgService";
import Spinner from "../../../components/Spinner";
import { C, FONT } from "../../../theme";

const GENDER_OPTIONS = [
  { value:"",       label:"Select preference" },
  { value:"MALE",   label:"Male only"         },
  { value:"FEMALE", label:"Female only"       },
  { value:"ANY",    label:"Any gender"        },
];

const INITIAL = { title:"", description:"", location:"", price:"", genderPreference:"" };

function validate(data) {
  const e = {};
  if (!data.title.trim())               e.title            = "PG name is required";
  if (!data.location.trim())            e.location         = "Location is required";
  if (!data.description.trim())         e.description      = "Description is required";
  if (!data.price||Number(data.price)<=0) e.price          = "Enter a valid rent amount";
  if (!data.genderPreference)           e.genderPreference = "Select a gender preference";
  return e;
}

export default function AddListing() {
  const [data, setData]     = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [touch, setTouch]   = useState({});
  const [status, setStatus] = useState(null);
  const navigate            = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((d) => ({ ...d, [name]:value }));
    if (touch[name]) setErrors((v) => ({ ...v, [name]:validate({ ...data, [name]:value })[name] }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouch((t) => ({ ...t, [name]:true }));
    setErrors((v) => ({ ...v, [name]:validate(data)[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(data);
    if (Object.keys(errs).length) {
      setErrors(errs);
      setTouch({ title:true, location:true, description:true, price:true, genderPreference:true });
      return;
    }
    setStatus("loading");
    try {
      await createPg(data);
      setStatus("success");
      setTimeout(() => navigate("/home/listings"), 2000);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Something went wrong.";
      setStatus({ error: typeof msg === "string" ? msg : "Submission failed." });
    }
  };

  const inp = (name) => ({
    width:"100%", height:40, padding:"0 12px 0 36px",
    border:`1.5px solid ${errors[name]&&touch[name] ? "#fca5a5" : C.gray200}`,
    borderRadius:9, fontSize:13, fontFamily:FONT, color:C.gray900,
    background: errors[name]&&touch[name] ? "#fff5f5" : C.gray50,
    outline:"none", appearance:"none",
  });

  const disabled = status === "loading" || status === "success";

  return (
    <>
      <style>{`
        @keyframes pgSpin { to { transform:rotate(360deg); } }
        @keyframes pgFadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        .pg-input:focus { border-color:${C.blue500}!important; box-shadow:0 0 0 3px rgba(29,106,245,.1)!important; background:#fff!important; outline:none; }
        .pg-input::placeholder { color:#c2c6d0; font-size:12.5px; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance:none; }
      `}</style>

      <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 56px)", overflow:"hidden", padding:"18px 24px", background:C.gray50, fontFamily:FONT, animation:"pgFadeUp .3s ease both" }}>

        {/* Title bar */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"#fff", border:`1px solid ${C.gray200}`, borderRadius:13, padding:"12px 20px", marginBottom:16, flexShrink:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:40, height:40, borderRadius:11, background:`linear-gradient(135deg,${C.blue600},${C.blue500})`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none"><path d="M2 8l6-5 6 5v6h-4v-3H6v3H2V8z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/></svg>
            </div>
            <div>
              <h1 style={{ fontSize:15, fontWeight:800, color:C.gray900 }}>Add New PG Listing</h1>
              <p style={{ fontSize:11.5, color:C.gray400, marginTop:2 }}>All fields marked <span style={{ color:"#e24b4a" }}>*</span> are required</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate("/home/listings")}
            style={{ display:"flex", alignItems:"center", gap:6, height:34, padding:"0 14px", borderRadius:8, border:`1.5px solid ${C.gray200}`, background:"transparent", color:C.gray600, fontSize:12, fontWeight:600, fontFamily:FONT, cursor:"pointer" }}>
            ← Back
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate style={{ display:"flex", flexDirection:"column", gap:14, flex:1, minHeight:0 }}>
          <div style={{ display:"flex", gap:16, flex:1, minHeight:0 }}>

            {/* Card 1 — Basic info */}
            <div style={{ flex:"1.35", background:"#fff", border:`1px solid ${C.gray200}`, borderRadius:13, overflow:"hidden", display:"flex", flexDirection:"column", minHeight:0 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 20px", borderBottom:`1px solid ${C.gray200}`, background:"#eff6ff", flexShrink:0 }}>
                <div style={{ width:32, height:32, borderRadius:9, background:"#dbeafe", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="2.5" stroke={C.blue600} strokeWidth="1.4"/><path d="M5 6h6M5 9h4" stroke={C.blue600} strokeWidth="1.3" strokeLinecap="round"/></svg>
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:C.gray900 }}>Basic Information</div>
                  <div style={{ fontSize:11, color:C.gray400, marginTop:2 }}>PG name, location and description</div>
                </div>
              </div>
              <div style={{ padding:"18px 20px", flex:1, overflowY:"auto" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                  <FormField label="PG Name" required error={touch.title&&errors.title}>
                    <Wrap><IcoPos><HomeIco/></IcoPos><input className="pg-input" name="title" value={data.title} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Green View PG" style={inp("title")}/></Wrap>
                  </FormField>
                  <FormField label="Location" required error={touch.location&&errors.location}>
                    <Wrap><IcoPos><PinIco/></IcoPos><input className="pg-input" name="location" value={data.location} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. Koramangala, Bangalore" style={inp("location")}/></Wrap>
                  </FormField>
                </div>
                <FormField label="Description" required error={touch.description&&errors.description}>
                  <Wrap><IcoPos style={{ top:12 }}><TextIco/></IcoPos>
                    <textarea className="pg-input" name="description" value={data.description} onChange={handleChange} onBlur={handleBlur}
                      placeholder="Describe amenities, house rules, metro distance…"
                      style={{ ...inp("description"), height:96, paddingTop:10, resize:"none", lineHeight:1.6 }}/>
                  </Wrap>
                </FormField>
              </div>
            </div>

            {/* Card 2 — Pricing */}
            <div style={{ flex:"0.85", background:"#fff", border:`1px solid ${C.gray200}`, borderRadius:13, overflow:"hidden", display:"flex", flexDirection:"column", minHeight:0 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 20px", borderBottom:`1px solid ${C.gray200}`, background:"#f0fdf4", flexShrink:0 }}>
                <div style={{ width:32, height:32, borderRadius:9, background:"#dcfce7", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#15803d" strokeWidth="1.4"/><path d="M8 4.5v7" stroke="#15803d" strokeWidth="1.2" strokeLinecap="round"/></svg>
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:700, color:C.gray900 }}>Pricing & Preferences</div>
                  <div style={{ fontSize:11, color:C.gray400, marginTop:2 }}>Monthly rent and gender preference</div>
                </div>
              </div>
              <div style={{ padding:"18px 20px", flex:1, overflowY:"auto" }}>
                <FormField label="Monthly Rent (₹)" required error={touch.price&&errors.price}>
                  <Wrap>
                    <span style={{ position:"absolute", left:0, top:0, bottom:0, width:38, display:"flex", alignItems:"center", justifyContent:"center", borderRight:`1.5px solid ${C.gray200}`, fontSize:14, fontWeight:800, color:C.blue600, background:"#eff6ff", pointerEvents:"none", zIndex:1, borderRadius:"9px 0 0 9px" }}>₹</span>
                    <input className="pg-input" type="number" name="price" value={data.price} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 8500" style={{ ...inp("price"), paddingLeft:48 }}/>
                  </Wrap>
                  <span style={{ fontSize:11, color:C.gray400 }}>Enter amount in Indian Rupees</span>
                </FormField>

                <FormField label="Gender Preference" required error={touch.genderPreference&&errors.genderPreference}>
                  <Wrap>
                    <IcoPos><PersonIco/></IcoPos>
                    <select className="pg-input" name="genderPreference" value={data.genderPreference} onChange={handleChange} onBlur={handleBlur} style={{ ...inp("genderPreference"), cursor:"pointer" }}>
                      {GENDER_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Wrap>
                </FormField>

                {status === "success" && (
                  <div style={{ display:"flex", alignItems:"center", gap:8, padding:"11px 13px", borderRadius:10, background:"#f0fdf4", border:"1.5px solid #86efac", fontSize:12.5, color:"#14532d", fontWeight:500, marginBottom:12 }}>
                    ✓ Listing submitted! Redirecting…
                  </div>
                )}
                {status?.error && (
                  <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 13px", borderRadius:10, background:"#fff1f2", border:"1.5px solid #fca5a5", fontSize:12.5, color:"#dc2626", fontWeight:500, marginBottom:12 }}>
                    ⚠ {status.error}
                  </div>
                )}

                <div style={{ display:"flex", alignItems:"flex-start", gap:8, background:"#eff6ff", border:`1px solid ${C.blue100}`, borderRadius:10, padding:"10px 13px", fontSize:11.5, color:"#1e40af", lineHeight:1.6 }}>
                  ℹ Listing goes live after our team review — usually within 24 hours.
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"11px 18px", background:"#fff", border:`1px solid ${C.gray200}`, borderRadius:11, flexShrink:0 }}>
            <span style={{ fontSize:12, color:C.gray400 }}><span style={{ color:"#e24b4a", fontWeight:700, fontSize:14 }}>*</span> Required fields</span>
            <div style={{ display:"flex", gap:10 }}>
              <button type="button" onClick={() => { setData(INITIAL); setErrors({}); setTouch({}); setStatus(null); }}
                style={{ height:38, padding:"0 18px", borderRadius:9, border:`1.5px solid ${C.gray200}`, background:"transparent", fontSize:13, fontWeight:600, color:C.gray600, cursor:"pointer", fontFamily:FONT }}>
                Discard
              </button>
              <button type="submit" disabled={disabled}
                style={{ display:"flex", alignItems:"center", gap:8, height:38, padding:"0 22px", borderRadius:9, border:"none", background:disabled?"#93b8fc":`linear-gradient(135deg,${C.blue600},${C.blue500})`, fontSize:13, fontWeight:700, color:"#fff", fontFamily:FONT, cursor:disabled?"not-allowed":"pointer" }}>
                {status==="loading" ? <Spinner/> : "📤"}
                {status==="loading" ? "Submitting…" : "Submit Listing"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

/* ── tiny sub-components ── */
const Wrap    = ({ children }) => <div style={{ position:"relative" }}>{children}</div>;
const IcoPos  = ({ children, style={} }) => <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#9ca3af", display:"flex", alignItems:"center", pointerEvents:"none", zIndex:1, ...style }}>{children}</span>;
const FormField = ({ label, required, error, children }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:16 }}>
    <label style={{ fontSize:12, fontWeight:600, color:"#4b5563" }}>{label}{required&&<span style={{ color:"#e24b4a", marginLeft:1 }}>*</span>}</label>
    {children}
    {error && <span style={{ fontSize:11, color:"#dc2626", fontWeight:500 }}>⚠ {error}</span>}
  </div>
);
const HomeIco  = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M2 8l6-5 6 5v6h-4v-3H6v3H2V8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
const PinIco   = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 2a4 4 0 014 4c0 3-4 8-4 8S4 9 4 6a4 4 0 014-4z" stroke="currentColor" strokeWidth="1.4"/></svg>;
const TextIco  = () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 4h10M3 7h10M3 10h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
const PersonIco= () => <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.4"/><path d="M2 14c0-3 2.7-5 6-5s6 2 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
