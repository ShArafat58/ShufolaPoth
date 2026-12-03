import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import AdminShell from "../../components/admin/AdminShell";
import Button from "../../components/ui/Button";
import EmptyState from "../../components/ui/EmptyState";
import GlassCard from "../../components/ui/GlassCard";
import Loader from "../../components/ui/Loader";
import { getAdminOfficers } from "../../services/admin";
import type { AdminOfficer } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";

/** Every officer: area, farmers in their upazila, surveys and messages. */
export default function Officers() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduce = useReducedMotion();
  const n = (v: number | string) => localDigits(v, lang);
  const [rows, setRows] = useState<AdminOfficer[] | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setError("");
    getAdminOfficers().then(setRows).catch((e) => setError(apiErrorMessage(e, t)));
  }, [reload, t]);

  const L = (bn: string, en: string) => (lang === "bn" ? bn : en);
  const dateOf = (iso: string) => new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short" });
  const status = (r: AdminOfficer) => (r.surveyed || r.messages ? "active" : r.farmers ? "watching" : "idle");
  const STATUS_CLASS = { active: "bg-leaf-50 text-leaf-800", watching: "bg-gold-100 text-gold-700", idle: "bg-slate-100 text-slate-600" };

  return (
    <AdminShell>
      <GlassCard className="bg-white/85">
        {error ? (
          <div className="text-center">
            <p role="alert" className="mb-4 text-risk-high">{error}</p>
            <Button onClick={() => setReload((r) => r + 1)}>{t("common.retry")}</Button>
          </div>
        ) : !rows ? (
          <div className="flex justify-center py-10"><Loader size="lg" label={t("common.loading")} /></div>
        ) : rows.length === 0 ? (
          <EmptyState title={t("admin.noOfficers")} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {rows.map((r, i) => (
              <motion.li
                key={r.username}
                className="rounded-2xl bg-white p-4 shadow-sm"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(i, 10) * 0.05 }}
                whileHover={reduce ? undefined : { y: -3 }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold text-leaf-900">{r.full_name}{r.is_demo && " 🧪"}</p>
                    <p className="truncate text-sm text-slate-600">@{r.username} · 📍 {L(r.upazila_bn, r.upazila_en)}, {L(r.district_bn, r.district_en)}</p>
                  </div>
                  <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${STATUS_CLASS[status(r)]}`}>{t(`admin.status.${status(r)}`)}</span>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { k: t("admin.col.farmers"), v: r.farmers },
                    { k: t("admin.col.surveyed"), v: r.surveyed },
                    { k: t("admin.col.messages"), v: r.messages },
                  ].map((s) => (
                    <div key={s.k} className="rounded-xl bg-leaf-50 p-2">
                      <dd className="text-xl font-bold text-leaf-900">{n(s.v)}</dd>
                      <dt className="text-xs text-slate-600">{s.k}</dt>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-slate-500">{t("admin.lastActive", { date: dateOf(r.last_active) })}</p>
              </motion.li>
            ))}
          </ul>
        )}
      </GlassCard>
    </AdminShell>
  );
}
