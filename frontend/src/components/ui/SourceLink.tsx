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
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z" />
        <path d="M17 9h3v8a2 2 0 0 1-2 2" />
        <path d="M7 9h7M7 13h7M7 17h4" />
      </svg>
      {t("common.sourceLabel")}: <span className="underline underline-offset-2">{source}</span>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </a>
  );
}
