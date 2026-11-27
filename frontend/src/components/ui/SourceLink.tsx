import { useTranslation } from "react-i18next";

/** A clearly visible link to the news or data source behind a number. */
export default function SourceLink({ href, source, className = "" }: { href: string; source: string; className?: string }) {
  const { t } = useTranslation();
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border border-gold-300 bg-gold-100 px-3 py-1 text-sm font-bold text-leaf-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-gold-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300 ${className}`}
    >
      <span aria-hidden="true">📰</span>
      {t("common.sourceLabel")}: <span className="underline underline-offset-2">{source}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
