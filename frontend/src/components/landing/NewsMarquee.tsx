import { useTranslation } from "react-i18next";
import CropIcon from "../ui/CropIcon";
import Reveal from "../ui/Reveal";
import SourceLink from "../ui/SourceLink";

type News = { text: string; source: string; url: string; kind: "surplus" | "shortage"; crop: string };

/** Real, sourced facts side by side: crops grown far above need, and crops the country has to import. */
export default function NewsMarquee() {
  const { t } = useTranslation();
  const items = t("landing.news.items", { returnObjects: true }) as News[];
  const columns = [
    { kind: "surplus" as const, title: t("landing.news.surplusTitle"), head: "bg-risk-high/75", ring: "border-red-300/50" },
    { kind: "shortage" as const, title: t("landing.news.shortageTitle"), head: "bg-leaf-600/75", ring: "border-leaf-300/50" },
  ];
  return (
    <section className="px-4 py-16 text-white" aria-labelledby="news-title">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-8 text-center">
          <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">{t("landing.news.kicker")}</p>
          <h2 id="news-title" className="text-3xl md:text-5xl">{t("landing.news.title")}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-white/85">{t("landing.news.sub")}</p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-2">
          {columns.map((col, c) => (
            <Reveal key={col.kind} delay={c * 0.15}>
              <div className={`h-full overflow-hidden rounded-3xl border bg-white/10 text-white shadow-glass backdrop-blur-[3px] ${col.ring}`}>
                <h3 className={`${col.head} px-5 py-3 text-xl font-bold text-white backdrop-blur-[2px]`}>{col.title}</h3>
                <ul className="divide-y divide-white/15">
                  {items.filter((i) => i.kind === col.kind).map((n) => (
                    <li key={n.text} className="flex gap-3 px-5 py-4">
                      <CropIcon code={n.crop} size={40} />
                      <div className="flex min-w-0 flex-col gap-2">
                        <p className="font-semibold leading-snug text-white drop-shadow">{n.text}</p>
                        <SourceLink href={n.url} source={n.source} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
