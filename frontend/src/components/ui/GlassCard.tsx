import type { HTMLAttributes } from "react";

type GlassCardProps = HTMLAttributes<HTMLDivElement> & {
  /** light = frosted white glass, dark text (default). dark = smoky glass, white text. */
  tone?: "light" | "dark";
};

/** Frosted "glass" box: the background photo stays visible through it, only blurred. */
export default function GlassCard({ tone = "light", className = "", children, ...rest }: GlassCardProps) {
  const toneClass =
    tone === "light"
      ? "bg-white/10 text-slate-900 border-white/40"
      : "bg-leaf-900/15 text-white border-white/25";
  return (
    <div
      className={`rounded-2xl border p-6 shadow-glass backdrop-blur-[3px] backdrop-saturate-125 animate-fade-in ${toneClass} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}