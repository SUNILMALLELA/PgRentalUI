import { useAuth } from "../context/AuthContext";
import AccessDenied from "../components/AccessDenied";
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
