import { useTranslation } from "react-i18next";
import CountUp from "../ui/CountUp";
import GlassCard from "../ui/GlassCard";
import Reveal from "../ui/Reveal";

const STATS = [
  {
    key: "potato",
    to: 11500000,
    prefix: "",
    url: "https://www.thedailystar.net/business/news/potato-farmers-left-lurch-prices-crash-4011241",
  },
  { key: "onion", to: 25, prefix: "20–", url: "https://www.tbsnews.net/node/1388981" },
  {
    key: "tomato",
    to: 2,
    prefix: "",
    url: "https://www.freshplaza.com/north-america/article/9504901/oversupply-of-tomatoes-causes-price-drop-and-losses-for-bangladesh-producers/",
  },
] as const;

export default function ProblemStats() {
  const { t, i18n } = useTranslation();
  const onionPrefix = i18n.language === "bn" ? "২০–" : "20–";

  return (
    <section id="problem" className="scroll-mt-20 px-4 py-24 text-white">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">{t("landing.problem.kicker")}</p>
          <h2 className="mb-4 text-4xl md:text-5xl">{t("landing.problem.title")}</h2>
          <p className="text-lg text-white/85">{t("landing.problem.lead")}</p>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3">
          {STATS.map((stat, i) => (
            <Reveal key={stat.key} delay={i * 0.12}>
              <GlassCard tone="dark" className="flex h-full flex-col gap-3 bg-leaf-900/40">
                <p className="text-sm font-semibold text-white/80">{t(`landing.problem.${stat.key}.label`)}</p>
                <CountUp
                  to={stat.to}
                  prefix={stat.key === "onion" ? onionPrefix : stat.prefix}
                  className="font-display text-4xl text-gold-300 md:text-5xl"
                />
                <p className="text-white/90">{t(`landing.problem.${stat.key}.vs`)}</p>
                <a
                  href={stat.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto text-sm text-leaf-200 underline decoration-dotted underline-offset-4 hover:text-white"
                >
                  {t("landing.footer.sources")}: {t(`landing.problem.${stat.key}.source`)} ↗
                </a>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}