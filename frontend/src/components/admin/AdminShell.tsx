import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LanguageSwitcher from "../layout/LanguageSwitcher";
import ResponsiveBackground from "../layout/ResponsiveBackground";
import LogoBadge from "../ui/LogoBadge";
import { adminTabs } from "./adminTabs";

function Shield({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" fill="#D4A017" stroke="#F2D27A" strokeWidth="2" />
      <path d="M8.5 12l2.5 2.5 4.5-5" stroke="#0F2E1D" strokeWidth="2.4" />
    </svg>
  );
}

/**
 * Shell for every admin page: top bar, a sidebar menu on large screens,
 * a scrolling tab row on phones, and a page title taken from the menu.
 */
export default function AdminShell({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const tabs = adminTabs(t);
  const current = tabs.find((tab) => tab.to === pathname) ?? tabs[0];
  const mobileNav = useRef<HTMLElement>(null);

  // Keep the active tab visible in the phone tab row.
  useEffect(() => {
    mobileNav.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  function logout() {
    signOut();
    navigate("/", { replace: true });
  }

  const pill = (id: string) =>
    reduce ? (
      <span className="absolute inset-0 rounded-xl bg-white shadow" />
    ) : (
      <motion.span layoutId={id} className="absolute inset-0 rounded-xl bg-white shadow" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
    );

  return (
    <>
      <ResponsiveBackground image="admin" overlay="none" />

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/20 bg-leaf-900/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2">
          <Link to="/" className="flex min-w-0 items-center gap-2 text-white" aria-label={t("nav.home")}>
            <LogoBadge size="sm" />
            <span className="hidden font-display text-xl min-[400px]:inline">{t("app.name")}</span>
            <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-gold-500/20 px-2 py-0.5 text-xs font-bold text-gold-300 ring-1 ring-gold-300/40">
              <Shield className="h-4 w-4" /> {t("admin.badge")}
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={logout}
              className="min-h-[40px] rounded-full border border-white/40 px-3 text-sm font-semibold text-white transition hover:bg-white/15 sm:px-4"
            >
              {t("dash.logout")}
            </button>
          </div>
        </div>

        {/* Phone and tablet: tab row */}
        <nav ref={mobileNav} aria-label={t("admin.navLabel")} className="flex gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overflow-x-auto px-3 pb-2 lg:hidden">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end
              className={({ isActive }) =>
                `relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition ${isActive ? "text-leaf-900" : "text-white/90 hover:bg-white/15"}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && pill("admin-tab-mobile")}
                  <span className="relative" aria-hidden="true">{tab.icon}</span>
                  <span className="relative">{tab.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6">
        {/* Large screens: sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 flex flex-col gap-4 rounded-3xl border border-white/20 bg-leaf-900/70 p-4 text-white shadow-glass backdrop-blur-md">
            <div className="rounded-2xl bg-gradient-to-br from-leaf-700 to-leaf-900 p-4 ring-1 ring-white/10">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf-900 ring-2 ring-gold-500/60">
                  <Shield />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{user?.full_name}</p>
                  <p className="text-xs text-white/70">{t("admin.role")} · {t("admin.country")}</p>
                </div>
              </div>
              {user?.is_demo && <p className="mt-3 rounded-lg bg-gold-500/20 px-2 py-1 text-xs font-semibold text-gold-300">🧪 {t("admin.demoNote")}</p>}
            </div>

            <nav aria-label={t("admin.navLabel")} className="flex flex-col gap-1">
              {tabs.map((tab, i) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold transition ${isActive ? "text-leaf-900" : "text-white/90 hover:bg-white/10"}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && pill("admin-tab-side")}
                      <span className="relative text-lg" aria-hidden="true">{tab.icon}</span>
                      <span className="relative flex-1">{tab.label}</span>
                      <span className={`relative text-xs ${isActive ? "text-leaf-600" : "text-white/40"}`} aria-hidden="true">{i + 1}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <Link to="/guide" className="rounded-xl border border-white/20 px-3 py-2 text-center text-sm font-semibold text-white/85 transition hover:bg-white/10">
              📖 {t("nav.guide")}
            </Link>
          </div>
        </aside>

        {/* Page */}
        <main className="flex min-w-0 flex-col gap-6">
          <motion.div
            key={pathname}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-white/40 bg-white/80 p-5 shadow-glass backdrop-blur-md">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-leaf-700">📍 {t("admin.country")}</p>
                <h1 className="mt-1 text-3xl text-leaf-900 md:text-4xl">
                  <span aria-hidden="true">{current.icon}</span> {current.label}
                </h1>
                <p className="mt-1 max-w-3xl text-slate-700">{current.hint}</p>
              </div>
              {actions}
            </div>
            {children}
          </motion.div>
        </main>
      </div>
    </>
  );
}
