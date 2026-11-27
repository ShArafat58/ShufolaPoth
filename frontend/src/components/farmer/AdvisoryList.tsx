import { motion } from "motion/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { answerAdvisory } from "../../services/farmers";
import type { Advisory } from "../../types";
import Button from "../ui/Button";

/** Messages from the agriculture officer, newest first; the farmer can say whether they will follow it. */
export default function AdvisoryList({ farmerId, items }: { farmerId: string; items: Advisory[] }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [status, setStatus] = useState<Record<number, Advisory["status"]>>(() => Object.fromEntries(items.map((a) => [a.id, a.status])));
  const [busy, setBusy] = useState<number | null>(null);

  async function answer(id: number, value: "accepted" | "declined") {
    setBusy(id);
    try {
      await answerAdvisory(farmerId, id, value);
      setStatus((s) => ({ ...s, [id]: value }));
    } finally {
      setBusy(null);
    }
  }

  const dateOf = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long" });

  return (
    <ul className="flex flex-col gap-3">
      {items.map((a, i) => (
        <motion.li
          key={a.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="rounded-2xl border border-leaf-100 bg-white/95 p-4 text-slate-800 shadow-sm"
        >
          <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-leaf-700 px-3 py-1 font-bold text-white">📩 {a.officer || t("advisory.officer")}</span>
            <span className="text-slate-500">{dateOf(a.created_at)}</span>
          </div>
          <p className="whitespace-pre-line leading-relaxed">{lang === "en" && a.message_en ? a.message_en : a.message_bn}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {status[a.id] === "sent" ? (
              <>
                <Button className="min-h-[40px] px-4 text-sm" loading={busy === a.id} onClick={() => answer(a.id, "accepted")}>
                  ✅ {t("advisory.accept")}
                </Button>
                <Button variant="secondary" className="min-h-[40px] px-4 text-sm" disabled={busy === a.id} onClick={() => answer(a.id, "declined")}>
                  🤔 {t("advisory.later")}
                </Button>
              </>
            ) : (
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${status[a.id] === "accepted" ? "bg-leaf-50 text-leaf-800" : "bg-slate-100 text-slate-700"}`}>
                {status[a.id] === "accepted" ? `✅ ${t("advisory.accepted")}` : `🤔 ${t("advisory.declined")}`}
              </span>
            )}
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
