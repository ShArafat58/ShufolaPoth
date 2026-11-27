import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/layout/LanguageSwitcher";
import { getHealth } from "../../services/api";
type Status = "loading" | "ok" | "error";
/** Temporary landing page for setup testing. Replaced in step S9. */
export default function Landing() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>("loading");
  useEffect(() => {
    getHealth()
      .then(() => setStatus("ok"))
      .catch(() => setStatus("error"));
  }, []);
  const badge =
    status === "ok" ? "bg-risk-low" : status === "error" ? "bg-risk-high" : "bg-white/20";
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-leaf-900 to-leaf-700 p-6 text-center text-white">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <img src="/logo.svg" alt="" className="h-20 w-20" />
      <h1 className="text-5xl md:text-7xl">{t("app.name")}</h1>
      <p className="text-xl text-gold-300 md:text-2xl">{t("app.tagline")}</p>
      <span role="status" className={`rounded-full px-4 py-2 text-sm ${badge}`}>
        {t(`status.${status}`)}
      </span>
    </main>
  );
}