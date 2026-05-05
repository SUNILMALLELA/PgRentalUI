import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { loginUser } from "../services/authService";
import Spinner from "../../../components/Spinner";

const C = { blue600:"#1c4ed8", blue500:"#2563eb", blue50:"#eff6ff", gray900:"#111827", gray500:"#6b7280", gray400:"#9ca3af", gray200:"#e5e7eb", gray50:"#f9fafb", white:"#ffffff", red600:"#dc2626", red50:"#fef2f2" };
const FONT = "'Plus Jakarta Sans', sans-serif";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sora:wght@700&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body { font-family: ${FONT}; }
  @keyframes pgFadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
  @keyframes pgSpin   { to{transform:rotate(360deg)} }
  .pg-input { width:100%; height:42px; border:1.5px solid ${C.gray200}; border-radius:10px; padding:0 14px 0 38px; font-family:${FONT}; font-size:13.5px; color:${C.gray900}; background:${C.gray50}; outline:none; transition:border-color .15s, background .15s, box-shadow .15s; }
  .pg-input:focus { border-color:${C.blue500}; background:${C.white}; box-shadow:0 0 0 3px rgba(37,99,235,0.1); }
  .pg-btn { width:100%; height:44px; background:${C.blue600}; color:#fff; border:none; border-radius:10px; font-family:${FONT}; font-size:14px; font-weight:600; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; transition:background .15s, box-shadow .15s; box-shadow:0 2px 8px rgba(28,78,216,.25); }
  .pg-btn:hover:not(:disabled) { background:${C.blue500}; box-shadow:0 4px 14px rgba(28,78,216,.35); }
  .pg-btn:disabled { opacity:.7; cursor:not-allowed; }
  .auth-page { min-height:100vh; display:flex; align-items:center; justify-content:center; background:${C.gray50}; padding:20px; }
  .auth-card { display:flex; width:860px; max-width:100%; border-radius:18px; overflow:hidden; box-shadow:0 20px 60px rgba(0,0,0,.12); animation:pgFadeIn .3s ease; }
  .auth-left { flex:.9; background:linear-gradient(160deg,${C.blue600} 0%,#1e40af 60%,#1e3a8a 100%); padding:44px 40px; display:flex; flex-direction:column; position:relative; overflow:hidden; }
  .auth-left::before { content:''; position:absolute; top:-60px; right:-60px; width:220px; height:220px; background:rgba(255,255,255,.06); border-radius:50%; }
  .auth-right { flex:1.1; background:${C.white}; padding:44px 48px; display:flex; flex-direction:column; justify-content:center; }
  @media(max-width:640px) { .auth-left{display:none} .auth-right{padding:32px 28px} }
`;

export default function LoginPage() {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [errors, setErrors]   = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [status, setStatus]   = useState(null);
  const { login }             = useAuth();
  const navigate              = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email.trim())   e.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password)       e.password = "Password is required";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((v) => ({ ...v, [name]: undefined }));
    if (status?.error) setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStatus("loading");
    try {
      const res = await loginUser(form);
      login(res.data.token);
      navigate("/home");
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Invalid email or password.";
      setStatus({ error: typeof msg === "string" ? msg : "Login failed." });
    }
  };

  const inp = (name) => ({
    borderColor: errors[name] ? "#fca5a5" : C.gray200,
    background:  errors[name] ? "#fff5f5" : C.gray50,
  });

  const isLoading = status === "loading";

  return (
    <>
      <style>{CSS}</style>
      <div className="auth-page">
        <div className="auth-card">
          {/* Left panel */}
          <div className="auth-left">
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:40, position:"relative", zIndex:1 }}>
              <div style={{ width:34, height:34, borderRadius:9, background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8l6-5 6 5v6h-4v-3H6v3H2V8z" stroke="white" strokeWidth="1.6" strokeLinejoin="round"/></svg>
              </div>
              <span style={{ color:"#fff", fontWeight:700, fontSize:16, fontFamily:"'Sora',sans-serif" }}>PGRentals</span>
            </div>
            <div style={{ position:"relative", zIndex:1, flex:1 }}>
              <h2 style={{ color:"#fff", fontSize:26, fontWeight:700, lineHeight:1.25, marginBottom:12, fontFamily:"'Sora',sans-serif" }}>Welcome back</h2>
              <p style={{ color:"rgba(255,255,255,.7)", fontSize:13.5, lineHeight:1.6, marginBottom:32 }}>Sign in to manage your PG listings and bookings.</p>
              {["Manage your PG properties","Track bookings & payments","Connect with tenants"].map((f) => (
                <div key={f} style={{ display:"flex", alignItems:"center", gap:10, color:"rgba(255,255,255,.85)", fontSize:13.5, marginBottom:12 }}>
                  <span style={{ width:6, height:6, borderRadius:"50%", background:"rgba(255,255,255,.6)", flexShrink:0 }}/>
                  {f}
                </div>
              ))}
            </div>
            <p style={{ color:"rgba(255,255,255,.35)", fontSize:11, position:"relative", zIndex:1 }}>© 2025 PGRentals. All rights reserved.</p>
          </div>

          {/* Right panel */}
          <div className="auth-right">
            <div style={{ marginBottom:28 }}>
              <h1 style={{ fontSize:22, fontWeight:700, color:C.gray900, marginBottom:6, fontFamily:"'Sora',sans-serif" }}>Sign in</h1>
              <p style={{ fontSize:13, color:C.gray500 }}>Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} noValidate style={{ display:"flex", flexDirection:"column" }}>
              {/* Email */}
              <div style={{ marginBottom:16 }}>
                <label style={LS}>Email address</label>
                <div style={{ position:"relative" }}>
                  <Icon><MailIco/></Icon>
                  <input className="pg-input" type="email" name="email" value={form.email}
                    onChange={handleChange} placeholder="you@example.com" style={inp("email")}/>
                </div>
                {errors.email && <FieldErr>{errors.email}</FieldErr>}
              </div>

              {/* Password */}
              <div style={{ marginBottom:8 }}>
                <label style={LS}>Password</label>
                <div style={{ position:"relative" }}>
                  <Icon><LockIco/></Icon>
                  <input className="pg-input" type={showPwd ? "text" : "password"} name="password"
                    value={form.password} onChange={handleChange} placeholder="••••••••"
                    style={{ ...inp("password"), paddingRight:40 }}/>
                  <EyeBtn show={showPwd} toggle={() => setShowPwd((s) => !s)}/>
                </div>
                {errors.password && <FieldErr>{errors.password}</FieldErr>}
              </div>

              <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:22 }}>
                <span style={{ fontSize:12, color:C.blue500, fontWeight:500, cursor:"pointer" }}>Forgot password?</span>
              </div>

              {status?.error && (
                <div style={{ display:"flex", alignItems:"center", gap:8, padding:"10px 12px", borderRadius:8, border:"1px solid #fca5a5", background:C.red50, color:C.red600, fontSize:12.5, fontWeight:500, marginBottom:16 }}>
                  <ErrIco/> {status.error}
                </div>
              )}

              <button type="submit" disabled={isLoading} className="pg-btn">
                {isLoading ? <Spinner/> : <ArrowIco/>}
                {isLoading ? "Signing in..." : "Sign in"}
              </button>

              <p style={{ textAlign:"center", fontSize:13, color:C.gray500, marginTop:20 }}>
                Don't have an account?{" "}
                <span style={{ color:C.blue500, fontWeight:600, cursor:"pointer" }} onClick={() => navigate("/")}>Create one</span>
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── tiny helpers ── */
const LS = { display:"block", fontSize:12, fontWeight:600, color:"#374151", marginBottom:5 };
const Icon     = ({ children }) => <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#94a3b8", display:"flex", alignItems:"center", pointerEvents:"none", zIndex:1 }}>{children}</span>;
const FieldErr = ({ children }) => <div style={{ fontSize:11, color:"#dc2626", marginTop:4, display:"flex", alignItems:"center", gap:5 }}><ErrIco/>{children}</div>;
const EyeBtn   = ({ show, toggle }) => <button type="button" onClick={toggle} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:4, display:"flex", alignItems:"center" }}>{show ? <EyeOffIco/> : <EyeIco/>}</button>;

const MailIco  = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M1 5l7 5 7-5" stroke="currentColor" strokeWidth="1.4"/></svg>;
const LockIco  = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.4"/></svg>;
const ErrIco   = () => <svg width="11" height="11" viewBox="0 0 16 16" fill="none" style={{ flexShrink:0 }}><path d="M8 2L1.5 13h13L8 2z" stroke="#dc2626" strokeWidth="1.4" strokeLinejoin="round"/><path d="M8 6.5v3M8 11v.3" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round"/></svg>;
const EyeIco   = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/></svg>;
const EyeOffIco= () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M1 1l14 14M6.5 6.6A2 2 0 0010 9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M4.2 4.3C2.5 5.4 1 8 1 8s3 5 7 5c1.4 0 2.7-.5 3.8-1.2M7 3.1A7 7 0 0115 8s-.8 1.6-2.2 2.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const ArrowIco = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
