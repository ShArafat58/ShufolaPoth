import { useTranslation } from "react-i18next";
import type { Risk } from "../../types";

const COLOR: Record<Risk, string> = {
  low: "bg-risk-low",
  mid: "bg-risk-mid",
  high: "bg-risk-high",
  unknown: "bg-slate-400",
};

export default function RiskBadge({ risk }: { risk: Risk }) {
  const { t } = useTranslation();
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold text-white ${COLOR[risk]}`}>{t(`riskShort.${risk}`)}</span>;
}
