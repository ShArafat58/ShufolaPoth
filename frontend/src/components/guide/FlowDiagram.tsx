import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";

type Lane = "farmer" | "app" | "officer" | "admin";
type NodeKey = "plan" | "survey" | "demand" | "sum" | "meter" | "result" | "alert" | "send" | "follow" | "map";

/** Lane colours: farmer green, app dark, officer gold, admin deep green (same as the role cards). */
const LANE: Record<Lane, { band: string; card: string; tag: string }> = {
  farmer: { band: "bg-leaf-100/70", card: "border-leaf-500 bg-white", tag: "bg-leaf-600 text-white" },
  app: { band: "bg-slate-100/80", card: "border-slate-700 bg-slate-800 text-white", tag: "bg-slate-800 text-white" },
  officer: { band: "bg-gold-100/80", card: "border-gold-500 bg-white", tag: "bg-gold-500 text-leaf-900" },
  admin: { band: "bg-leaf-200/50", card: "border-leaf-900 bg-white", tag: "bg-leaf-900 text-white" },
};

// Desktop diagram works in a 1000 × 600 box. Each lane is 150 high.
const W = 1000;
const H = 600;
const NODE_W = 160;
const NODE_H = 96;
const LANES: Lane[] = ["farmer", "app", "officer", "admin"];
const laneY = (l: Lane) => LANES.indexOf(l) * 150 + 75;

const NODES: { key: NodeKey; lane: Lane; x: number }[] = [
  { key: "plan", lane: "farmer", x: 190 },
  { key: "survey", lane: "officer", x: 190 },
  { key: "demand", lane: "admin", x: 190 },
  { key: "sum", lane: "app", x: 370 },
  { key: "meter", lane: "app", x: 550 },
  { key: "result", lane: "farmer", x: 550 },
  { key: "alert", lane: "officer", x: 730 },
  { key: "map", lane: "admin", x: 730 },
  { key: "send", lane: "officer", x: 905 },
  { key: "follow", lane: "farmer", x: 905 },
];

/** Arrow paths in the 1000 × 600 box. They run only through empty space between cards. */
const ARROWS = [
  "M270 75 H340 V171", // plan → sum
  "M270 375 H360 V279", // survey → sum
  "M270 525 H390 V279", // demand → sum
  "M450 225 H464", // sum → meter
  "M550 177 V129", // meter → result
  "M630 225 H730 V321", // meter → alert
  "M590 273 V525 H644", // meter → map
  "M810 375 H819", // alert → send
  "M905 327 V129", // send → follow
];
const LOOP = "M905 27 V10 H410 V171"; // follow → sum (plan changes, meter updates)

function Card({ k, lane, compact = false }: { k: NodeKey; lane: Lane; compact?: boolean }) {
  const { t } = useTranslation();
  const dark = lane === "app";
  return (
    <div className={`flex h-full flex-col justify-center rounded-2xl border-2 px-3 py-2 text-center shadow-md ${LANE[lane].card}`}>
      <p className={`font-bold leading-tight ${compact ? "text-base" : "text-[1.75cqw]"} ${dark ? "text-white" : "text-leaf-900"}`}>
        {t(`guide.diagram.nodes.${k}.t`)}
      </p>
      <p className={`mt-1 leading-snug ${compact ? "text-sm" : "text-[1.35cqw]"} ${dark ? "text-white/85" : "text-slate-600"}`}>
        {t(`guide.diagram.nodes.${k}.s`)}
      </p>
    </div>
  );
}

/** Small down arrow for the phone layout. */
function Down() {
  return (
    <svg viewBox="0 0 24 32" className="mx-auto my-1 h-7 w-5 text-leaf-700" aria-hidden="true">
      <path d="M12 2 V26 M5 19 L12 27 L19 19" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Tagged({ k, lane }: { k: NodeKey; lane: Lane }) {
  const { t } = useTranslation();
  return (
    <div className="relative pt-3">
      <span className={`absolute left-3 top-0 z-10 rounded-full px-2.5 py-0.5 text-xs font-bold shadow ${LANE[lane].tag}`}>
        {t(`guide.diagram.lanes.${lane}`)}
      </span>
      <Card k={k} lane={lane} compact />
    </div>
  );
}

/** "How it all flows" as a picture: swim lanes with arrows on large screens, a top-to-bottom chart on phones. */
export default function FlowDiagram() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const draw = (i: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.6, delay: 0.3 + i * 0.15, ease: "easeInOut" as const },
        };

  return (
    <figure className="mx-auto mt-10 max-w-5xl" aria-label={t("guide.diagram.caption")}>
      {/* Large screens: swim-lane diagram */}
      <div className="hidden overflow-hidden rounded-3xl bg-white/90 p-3 shadow-xl lg:block">
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}`, containerType: "inline-size" }}>
          {LANES.map((l, i) => (
            <div key={l} className={`absolute inset-x-0 ${LANE[l].band} ${i ? "border-t border-white" : ""}`} style={{ top: `${(i * 150 * 100) / H}%`, height: `${(150 * 100) / H}%` }}>
              <span className={`absolute left-[0.8%] top-1/2 w-[8.4%] -translate-y-1/2 rounded-xl px-1 py-2 text-center text-[1.45cqw] font-bold leading-tight shadow ${LANE[l].tag}`}>
                {t(`guide.diagram.lanes.${l}`)}
              </span>
            </div>
          ))}

          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <marker id="fd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#1F5F3B" />
              </marker>
              <marker id="fd-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="#D4A017" />
              </marker>
            </defs>
            {ARROWS.map((d, i) => (
              <motion.path key={d} d={d} fill="none" stroke="#1F5F3B" strokeWidth={2.5} strokeLinejoin="round" markerEnd="url(#fd-arrow)" {...draw(i)} />
            ))}
            <motion.path d={LOOP} fill="none" stroke="#D4A017" strokeWidth={2.5} strokeDasharray="7 6" strokeLinejoin="round" markerEnd="url(#fd-loop)" {...draw(ARROWS.length)} />
          </svg>

          <span className="absolute rounded-full bg-gold-100 px-2 py-0.5 text-[1.1cqw] font-semibold text-gold-700 shadow-sm" style={{ left: "53%", top: "0%" }}>
            ↺ {t("guide.diagram.loop")}
          </span>

          {NODES.map((n, i) => (
            <motion.div
              key={n.key}
              className="absolute"
              style={{
                left: `${((n.x - NODE_W / 2) * 100) / W}%`,
                top: `${((laneY(n.lane) - NODE_H / 2) * 100) / H}%`,
                width: `${(NODE_W * 100) / W}%`,
                height: `${(NODE_H * 100) / H}%`,
              }}
              initial={reduce ? false : { opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
            >
              <Card k={n.key} lane={n.lane} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Phones and tablets: top-to-bottom chart */}
      <div className="rounded-3xl bg-white/90 p-4 shadow-xl lg:hidden">
        <p className="mb-2 text-center text-sm font-bold text-leaf-800">{t("guide.diagram.inputs")}</p>
        <div className="grid gap-3 rounded-2xl border-2 border-dashed border-leaf-300 p-3 sm:grid-cols-3">
          <Tagged k="plan" lane="farmer" />
          <Tagged k="survey" lane="officer" />
          <Tagged k="demand" lane="admin" />
        </div>
        {(["sum", "meter"] as NodeKey[]).map((k) => (
          <Fragment key={k}>
            <Down />
            <Tagged k={k} lane="app" />
          </Fragment>
        ))}
        <Down />
        <div className="grid gap-3 sm:grid-cols-3">
          <Tagged k="result" lane="farmer" />
          <Tagged k="alert" lane="officer" />
          <Tagged k="map" lane="admin" />
        </div>
        <Down />
        <Tagged k="send" lane="officer" />
        <Down />
        <Tagged k="follow" lane="farmer" />
        <p className="mt-4 rounded-full bg-gold-100 px-3 py-1.5 text-center text-sm font-semibold text-gold-700">↺ {t("guide.diagram.loop")}</p>
      </div>

      <figcaption className="mt-3 text-center text-sm text-slate-700">{t("guide.diagram.caption")}</figcaption>
    </figure>
  );
}
