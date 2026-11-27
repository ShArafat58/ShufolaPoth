import { useTranslation } from "react-i18next";

type LanguageSwitcherProps = { tone?: "light" | "dark" };

export default function LanguageSwitcher({ tone = "dark" }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const next = i18n.language === "bn" ? "en" : "bn";
  const toneClass =
    tone === "dark"
      ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
      : "border-leaf-200 bg-white text-leaf-800 hover:bg-leaf-50";

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(next)}
      aria-label={t("lang.label")}
      className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold backdrop-blur-md transition ${toneClass}`}
    >
      {t("lang.switch")}
    </button>
  );
}