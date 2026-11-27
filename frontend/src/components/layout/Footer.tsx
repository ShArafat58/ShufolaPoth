import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import LogoBadge from "../ui/LogoBadge";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-white/15 bg-leaf-900/70 px-4 py-10 text-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3">
          <LogoBadge size="sm" />
          <div>
            <p className="font-display text-xl text-white">{t("app.name")}</p>
            <p className="text-sm">{t("app.tagline")}</p>
          </div>
        </div>
        <div className="max-w-md text-sm">
          <p>{t("landing.footer.made")}</p>
          <p className="mt-1 text-white/70">{t("landing.footer.demo")}</p>
          <Link to="/guide" className="mt-2 inline-block font-semibold text-gold-300 underline underline-offset-2">📖 {t("nav.guide")}</Link>
        </div>
      </div>
    </footer>
  );
}
