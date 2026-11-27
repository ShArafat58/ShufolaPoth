import { useTranslation } from "react-i18next";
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
          <p className="rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-base font-bold text-leaf-900 shadow">🧪 {t("landing.footer.demo")}</p>
        </div>
      </div>
    </footer>
  );
}
