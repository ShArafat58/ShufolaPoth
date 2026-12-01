import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import LogoBadge from "../ui/LogoBadge";
import LanguageSwitcher from "./LanguageSwitcher";

/** Top bar for public pages. Turns into a glass bar after the user scrolls. */
export default function Navbar({ solid = false }: { solid?: boolean }) {
  const { t } = useTranslation();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`fixed inset-x-0 top-0 z-30 transition-all duration-300 ${
        scrolled || solid ? "border-b border-white/15 bg-leaf-900/70 py-2 backdrop-blur-md" : "py-4"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link to="/" className="flex items-center gap-2 text-white" aria-label={t("nav.home")}>
          <LogoBadge size="sm" />
          <span className="hidden font-display text-xl min-[350px]:inline sm:text-2xl">{t("app.name")}</span>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/guide"
            aria-label={t("nav.guide")}
            title={t("nav.guide")}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-2.5 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:px-4"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
              <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
            </svg>
            <span className="hidden sm:inline">{t("nav.guide")}</span>
          </Link>
          <LanguageSwitcher />
          <Link
            to="/admin/login"
            className="min-h-[40px] shrink-0 rounded-full bg-white px-3 py-2 sm:px-4 text-sm font-semibold text-leaf-800 shadow-sm transition hover:bg-gold-300"
          >
            {t("nav.admin")}
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}
