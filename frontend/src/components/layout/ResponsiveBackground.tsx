import { useEffect, useState } from "react";
import { BACKGROUNDS, MOBILE_QUERY, type BackgroundKey } from "../../config/backgrounds";

type ResponsiveBackgroundProps = {
  image: BackgroundKey;
  /** dark = darker photo for white text. none = photo exactly as it is (use glass cards on top). */
  overlay?: "dark" | "none";
};

const OVERLAY_DARK = "bg-gradient-to-b from-leaf-900/70 via-leaf-900/45 to-leaf-900/80";

/** One photo. It stays invisible until fully loaded, then fades in (no jump while loading). */
function Photo({ image }: { image: BackgroundKey }) {
  const [loaded, setLoaded] = useState(false);
  const set = BACKGROUNDS[image];
  return (
    <picture>
      <source media={MOBILE_QUERY} srcSet={set.mobile} />
      <img
        src={set.desktop}
        alt=""
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
        style={{ objectPosition: set.focus }}
      />
    </picture>
  );
}

let prefetched = false;
/** After the first page is ready, quietly download the other page photos so they open without delay. */
function prefetchAll() {
  if (prefetched || typeof window === "undefined") return;
  prefetched = true;
  const mobile = window.matchMedia(MOBILE_QUERY).matches;
  const run = () => Object.values(BACKGROUNDS).forEach((s) => { const img = new Image(); img.src = mobile ? s.mobile : s.desktop; });
  const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run);
  else setTimeout(run, 1500);
}

/**
 * Full-screen photo that stays still while the page scrolls.
 * Uses a fixed layer (works on iPhone, unlike background-attachment: fixed).
 */
export default function ResponsiveBackground({ image, overlay = "dark" }: ResponsiveBackgroundProps) {
  useEffect(() => {
    const t = setTimeout(prefetchAll, 1200);
    return () => clearTimeout(t);
  }, []);
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 bg-leaf-900">
      {/* key = new <img> for each photo, so the old photo is never moved to the new focus point */}
      <Photo key={image} image={image} />
      {overlay === "dark" && <div className={`absolute inset-0 ${OVERLAY_DARK}`} />}
    </div>
  );
}