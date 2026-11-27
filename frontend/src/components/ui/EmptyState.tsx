import type { ReactNode } from "react";

type EmptyStateProps = { icon?: ReactNode; title: string; description?: string; action?: ReactNode };

export default function EmptyState({ icon = "🌱", title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/60 bg-white/10 px-6 backdrop-blur-[3px] py-10 text-center">
      <div className="text-4xl" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-xl text-leaf-800">{title}</h3>
      {description && <p className="max-w-sm text-slate-800">{description}</p>}
      {action}
    </div>
  );
}