import { useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";

type News = { text: string; source: string; url: string; kind: "surplus" | "shortage" };

/** Two rows of real, sourced news facts sliding past: surplus on one row, shortage on the other. Pauses on hover. */
export default function NewsMarquee() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const items = t("landing.news.items", { returnObjects: true }) as News[];
  const rows = [items.filter((i) => i.kind === "surplus"), items.filter((i) => i.kind === "shortage")];

  return (
    <section className="py-16 text-white" aria-labelledby="news-title">
      <Reveal className="mb-8 px-4 text-center">
        <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">{t("landing.news.kicker")}</p>
        <h2 id="news-title" className="text-3xl md:text-5xl">{t("landing.news.title")}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-white/85">{t("landing.news.sub")}</p>
      </Reveal>
      <div className="flex flex-col gap-4">
        {rows.map((row, r) => (
          <div key={r} className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <ul
              className={`flex w-max gap-4 ${reduce ? "flex-wrap justify-center px-4" : r === 0 ? "animate-marquee group-hover:[animation-play-state:paused]" : "animate-marquee-reverse group-hover:[animation-play-state:paused]"}`}
            >
              {(reduce ? row : [...row, ...row]).map((n, i) => (
                <li key={`${n.url}-${i}`} aria-hidden={i >= row.length || undefined}>
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    tabIndex={i >= row.length ? -1 : undefined}
                    className={`flex max-w-[22rem] items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md transition hover:-translate-y-1 ${
                      n.kind === "surplus" ? "border-risk-high/50 bg-red-950/40 hover:bg-red-950/60" : "border-leaf-300/50 bg-leaf-900/50 hover:bg-leaf-900/70"
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">{n.kind === "surplus" ? "📉" : "📦"}</span>
                    <span>
                      <span className="block font-semibold leading-snug">{n.text}</span>
                      <span className="mt-1 inline-block rounded-full bg-gold-100 px-2 py-0.5 text-xs font-bold text-leaf-900">📰 {n.source} ↗</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 px-4 text-center text-sm text-white/80">{t("landing.news.legend")}</p>
    </section>
  );
}
