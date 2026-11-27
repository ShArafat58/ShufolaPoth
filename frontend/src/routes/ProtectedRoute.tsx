import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation } from "react-router-dom";
import Loader from "../components/ui/Loader";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../types";

/** Shows the page only to a signed-in user with the right role; otherwise goes to that role's login. */
export default function ProtectedRoute({ role, children }: { role: Role; children: ReactNode }) {
  const { user, checking } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const loginPath = role === "admin" ? "/admin/login" : "/officer/login";

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-leaf-900">
        <Loader size="lg" label={t("common.loading")} />
      </div>
    );
  }
  if (!user || user.role !== role) return <Navigate to={loginPath} replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
