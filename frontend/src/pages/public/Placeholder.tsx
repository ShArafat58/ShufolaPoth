import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import type { BackgroundKey } from "../../config/backgrounds";
import GlassCard from "../../components/ui/GlassCard";
import LogoBadge from "../../components/ui/LogoBadge";

/** Temporary page for routes that are built in later steps. */
export default function Placeholder({ image }: { image: BackgroundKey }) {
  const { t } = useTranslation();
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <ResponsiveBackground image={image} overlay="dark" />
      <GlassCard tone="dark" className="flex flex-col items-center gap-4 text-center">
        <LogoBadge size="md" />
        <h1 className="text-3xl">{t("placeholder.title")}</h1>
        <Link to="/" className="rounded-xl bg-gold-500 px-5 py-2 font-semibold text-leaf-900">
          {t("placeholder.back")}
        </Link>
      </GlassCard>
    </main>
  );
}