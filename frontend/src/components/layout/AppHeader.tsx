import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import LogoBadge from "../ui/LogoBadge";
import LanguageSwitcher from "./LanguageSwitcher";

/** Glass top bar for inner pages. `back` adds a "← Back" button (goes back, or to the given page). */
export default function AppHeader({ actions, back }: { actions?: ReactNode; back?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 border-b border-white/20 bg-leaf-900/40 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Link to="/" className="flex items-center gap-2 text-white" aria-label={t("nav.home")}>
            <LogoBadge size="sm" />
            <span className="hidden font-display text-xl sm:inline">{t("app.name")}</span>
          </Link>
          {back && (
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(back))}
              className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-full bg-white/90 px-3 text-sm font-bold text-leaf-800 shadow-sm transition hover:bg-white sm:px-4"
            >
              ← {t("dash.back")}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
