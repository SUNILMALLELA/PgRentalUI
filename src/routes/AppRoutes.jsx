import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute  from "./PrivateRoute";
import RoleRoute     from "./RoleRoute";
import MainLayout    from "../layouts/MainLayout";
import LoginPage     from "../features/auth/pages/LoginPage";
import RegisterPage  from "../features/auth/pages/RegisterPage";
import UserDashboard from "../features/dashboard/pages/UserDashboard";
import BrowsePgs     from "../features/pgs/pages/BrowsePgs";
import ViewPg        from "../features/pgs/pages/ViewPg";
import AddListing    from "../features/pgs/pages/AddListing";
import EditPg        from "../features/pgs/pages/EditPg";
import GetListing    from "../features/pgs/pages/GetListing";
import MyBookings    from "../features/bookings/pages/MyBookings";
import OwnerBookings from "../features/bookings/pages/OwnerBookings";
import ProfilePage from "../features/profile/pages/ProfilePage";

const Placeholder = ({ title }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"calc(100vh - 56px)", flexDirection:"column", gap:12, color:"#94a3b8", fontFamily:"system-ui" }}>
    <svg width="40" height="40" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M5 8h6M5 5h4M5 11h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
    <span style={{ fontSize:16, fontWeight:600, color:"#64748b" }}>{title}</span>
    <span style={{ fontSize:13 }}>Coming soon</span>
  </div>
);

export default function AppRoutes() {
  return (
    <Routes>
      {/* ── Public auth pages ───────────────────────────────── */}
      <Route path="/"      element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage    />} />

      {/* ── Protected app shell (requires login) ────────────── */}
      <Route
        path="/home"
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        {/* ── USER-only pages ─────────────────────────────────
            Owners who visit these see <AccessDenied requiredRole="USER" />
        ──────────────────────────────────────────────────── */}
        <Route path="dashboard" element={
          <RoleRoute role="USER"><UserDashboard /></RoleRoute>
        }/>
        <Route path="browse" element={
          <RoleRoute role="USER"><BrowsePgs /></RoleRoute>
        }/>
        <Route path="view/:id" element={
          <RoleRoute role="USER"><ViewPg /></RoleRoute>
        }/>
        <Route path="bookings" element={
          <RoleRoute role="USER"><MyBookings /></RoleRoute>
        }/>
        <Route path="profile" element={
          <RoleRoute role="USER"><ProfilePage /></RoleRoute>
        }/>

        {/* ── OWNER-only pages ─────────────────────────────────
            Users who visit these see <AccessDenied requiredRole="OWNER" />
        ──────────────────────────────────────────────────── */}
        <Route path="listings" element={
          <RoleRoute role="OWNER"><GetListing /></RoleRoute>
        }/>
        <Route path="listings/new" element={
          <RoleRoute role="OWNER"><AddListing /></RoleRoute>
        }/>
        <Route path="edit/:id" element={
          <RoleRoute role="OWNER"><EditPg /></RoleRoute>
        }/>
        <Route path="requests" element={
          <RoleRoute role="OWNER"><OwnerBookings /></RoleRoute>
        }/>

        {/* ── Shared placeholder pages (any logged-in user) ─── */}
        <Route path="saved"    element={<Placeholder title="Saved PGs"     />} />
        <Route path="messages" element={<Placeholder title="Messages"      />} />
        <Route path="reviews"  element={<Placeholder title="Reviews"       />} />
        <Route path="settings" element={<Placeholder title="Settings"      />} />
        <Route path="help"     element={<Placeholder title="Help & Support"/>} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
