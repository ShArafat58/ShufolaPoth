import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
import CircularCarousel from "./CircularCarousel";

type GalleryItem = {
  title: string;
  subtitle: string;
  alt: string;
};

/** 3D rotating photo ring showcasing farmers in the field between Hero and ProblemStats. */
export default function FarmerGallery() {
  const { t, i18n } = useTranslation();
  const rawItems = t("landing.gallery.items", { returnObjects: true }) as GalleryItem[];

  const items = useMemo(
    () =>
      (Array.isArray(rawItems) ? rawItems : []).map((item, i) => ({
        ...item,
        src: `/images/gallery/${i + 1}.webp`,
      })),
    [rawItems],
  );

  return (
    <section className="overflow-x-clip px-4 py-16 text-white" aria-labelledby="gallery-title">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mb-8 text-center">
          <p className="mb-2 font-semibold uppercase tracking-widest text-gold-300">
            {t("landing.gallery.kicker")}
          </p>
          <h2 id="gallery-title" className="text-3xl md:text-5xl">
            {t("landing.gallery.title")}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-white/85">{t("landing.gallery.sub")}</p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative h-[420px] w-full text-white md:h-[520px]">
            <CircularCarousel
              key={i18n.language}
              items={items}
              preset="cylinder"
              intro="rise"
              cardWidth={220}
              aspectRatio={0.75}
              speed={12}
              captions
              cornerRadius={16}
              depthFade={0.45}
              fadeColor="#0b1a12"
              pauseOnHover
              className="text-white"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
