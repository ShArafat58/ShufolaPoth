import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { BackgroundKey } from "../../config/backgrounds";
import { nameOf } from "../../utils/i18nName";
import LogoBadge from "../ui/LogoBadge";
import LanguageSwitcher from "./LanguageSwitcher";
import ResponsiveBackground from "./ResponsiveBackground";

export type DashboardTab = { to: string; label: string; icon: string };

/** Shell for signed-in pages: glass top bar with tabs, user chip and sign-out. */
export default function DashboardLayout({
  tabs,
  image,
  children,
}: {
  tabs: DashboardTab[];
  image: BackgroundKey;
  children: ReactNode;
}) {
  const { t, i18n } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const place = user?.upazila ? nameOf(user.upazila, i18n.language) : "";

  function logout() {
    signOut();
    navigate("/", { replace: true });
  }

  return (
    <>
      <ResponsiveBackground image={image} overlay="none" />
      <header className="sticky top-0 z-30 border-b border-white/20 bg-leaf-900/55 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <Link to="/" className="flex items-center gap-2 text-white" aria-label={t("nav.home")}>
            <LogoBadge size="sm" />
            <span className="font-display text-xl">{t("app.name")}</span>
          </Link>
          <nav aria-label={t("dash.nav")} className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-white text-leaf-900 shadow" : "text-white/90 hover:bg-white/15"
                  }`
                }
              >
                <span aria-hidden="true">{tab.icon}</span> {tab.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden max-w-[14rem] truncate rounded-full bg-white/15 px-3 py-2 text-sm text-white md:inline">
                👤 {user.full_name}
                {place && <span className="text-white/70"> · {place}</span>}
              </span>
            )}
            <LanguageSwitcher />
            <button
              type="button"
              onClick={logout}
              className="min-h-[40px] rounded-full border border-white/40 px-4 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              {t("dash.logout")}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8">{children}</main>
    </>
  );
}
