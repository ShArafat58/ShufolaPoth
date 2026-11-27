import { useTranslation } from "react-i18next";
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const next = i18n.language === "bn" ? "en" : "bn";
  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(next)}
      aria-label={t("lang.label")}
      className="rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"
    >
      {t("lang.switch")}
    </button>
  );
}