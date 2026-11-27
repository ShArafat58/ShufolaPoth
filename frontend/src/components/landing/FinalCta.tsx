import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import GlassCard from "../ui/GlassCard";
import Reveal from "../ui/Reveal";
import MagneticButton from "./MagneticButton";

export default function FinalCta() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <section className="px-4 pb-24 text-white">
      <Reveal className="mx-auto max-w-3xl">
        <GlassCard tone="dark" className="flex flex-col items-center gap-6 bg-leaf-900/45 p-10 text-center">
          <h2 className="text-3xl md:text-5xl">{t("landing.cta.title")}</h2>
          <p className="text-lg text-white/85">{t("landing.cta.sub")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <MagneticButton onActivate={() => navigate("/farmer")} className="rounded-xl bg-gold-500 px-6 py-3 text-lg font-bold text-leaf-900">
              👨‍🌾 {t("landing.farmer.title")}
            </MagneticButton>
            <MagneticButton onActivate={() => navigate("/officer")} className="rounded-xl bg-white px-6 py-3 text-lg font-bold text-leaf-800">
              👨‍💼 {t("landing.officer.title")}
            </MagneticButton>
          </div>
          <Link to="/time-machine" className="font-semibold text-gold-300 underline underline-offset-4 hover:text-white">
            ⏳ {t("landing.cta.time")}
          </Link>
        </GlassCard>
      </Reveal>
    </section>
  );
}