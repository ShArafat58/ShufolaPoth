import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../../components/layout/LanguageSwitcher";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import GlassCard from "../../components/ui/GlassCard";
import LogoBadge from "../../components/ui/LogoBadge";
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

  const badge = status === "ok" ? "bg-risk-low" : status === "error" ? "bg-risk-high" : "bg-white/20";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-6 text-center text-white">
      <ResponsiveBackground image="landing" overlay="dark" />
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <GlassCard tone="dark" className="flex max-w-lg flex-col items-center gap-5">
        <LogoBadge size="lg" />
        <h1 className="text-5xl md:text-7xl">{t("app.name")}</h1>
        <p className="text-xl text-gold-300 md:text-2xl">{t("app.tagline")}</p>
        <span role="status" className={`rounded-full px-4 py-2 text-sm ${badge}`}>
          {t(`status.${status}`)}
        </span>
      </GlassCard>
    </main>
  );
}