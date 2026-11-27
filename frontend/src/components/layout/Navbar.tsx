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
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 text-white" aria-label={t("nav.home")}>
          <LogoBadge size="sm" />
          <span className="font-display text-2xl">{t("app.name")}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/guide"
            className="hidden min-h-[40px] items-center rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:inline-flex"
          >
            {t("nav.guide")}
          </Link>
          <LanguageSwitcher />
          <Link
            to="/admin/login"
            className="min-h-[40px] rounded-full bg-white px-4 py-2 text-sm font-semibold text-leaf-800 shadow-sm transition hover:bg-gold-300"
          >
            {t("nav.admin")}
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}
