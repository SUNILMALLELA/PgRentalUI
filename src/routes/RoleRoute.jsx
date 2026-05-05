import { useAuth } from "../context/AuthContext";
import AccessDenied from "../components/AccessDenied";

/**
 * RoleRoute — Role-based page guard.
 *
 * Usage:
 *   <RoleRoute role="USER">  <UserDashboard /> </RoleRoute>
 *   <RoleRoute role="OWNER"> <GetListing />    </RoleRoute>
 *
 * - If the logged-in user has the required role → render children normally.
 * - Otherwise → render <AccessDenied requiredRole={role} /> inside the layout.
 */
export default function RoleRoute({ role, children }) {
  const { user } = useAuth();

  const isOwner = user?.role?.includes("OWNER");
  const isUser  = !isOwner;

  const allowed =
    (role === "OWNER" && isOwner) ||
    (role === "USER"  && isUser);

  if (allowed) return children;

  return <AccessDenied requiredRole={role} />;
}
