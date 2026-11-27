import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import LogoBadge from "../ui/LogoBadge";
import LanguageSwitcher from "./LanguageSwitcher";

/** Glass top bar for inner pages. */
export default function AppHeader({ actions }: { actions?: ReactNode }) {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-30 border-b border-white/20 bg-leaf-900/40 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
        <Link to="/" className="flex items-center gap-2 text-white" aria-label={t("nav.home")}>
          <LogoBadge size="sm" />
          <span className="font-display text-xl">{t("app.name")}</span>
        </Link>
        <div className="flex items-center gap-2">
          {actions}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}