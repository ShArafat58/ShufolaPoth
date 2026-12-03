import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useAdminOverview } from "../../hooks/useAdminOverview";
import type { AdminOverview } from "../../types";
import Button from "../ui/Button";
import GlassCard from "../ui/GlassCard";
import Loader from "../ui/Loader";

/** Loads the shared admin overview and shows loading / error states; renders children when ready. */
export default function AdminData({ children }: { children: (data: AdminOverview) => ReactNode }) {
  const { t } = useTranslation();
  const { data, error, retry } = useAdminOverview();
  if (error && !data)
    return (
      <GlassCard className="bg-white/85 text-center">
        <p role="alert" className="mb-4 text-risk-high">{error}</p>
        <Button onClick={retry}>{t("common.retry")}</Button>
      </GlassCard>
    );
  if (!data)
    return (
      <div className="flex justify-center py-16">
        <GlassCard className="bg-white/75"><Loader size="lg" label={t("common.loading")} /></GlassCard>
      </div>
    );
  return <>{children(data)}</>;
}
