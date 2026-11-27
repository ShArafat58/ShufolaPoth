import { useTranslation } from "react-i18next";
import { usePendingSeconds } from "../../hooks/usePendingRequests";
import LogoBadge from "../ui/LogoBadge";

const SHOW_AFTER_SECONDS = 3;
const SECOND_MESSAGE_AFTER_SECONDS = 15;

/** Friendly screen shown only when the free server is slow to wake up. */
export default function StartupOverlay() {
  const { t } = useTranslation();
  const seconds = usePendingSeconds();
  if (seconds < SHOW_AFTER_SECONDS) return null;

  const message = seconds >= SECOND_MESSAGE_AFTER_SECONDS ? t("startup.stage2") : t("startup.stage1");

  return (
    <div
      role="alertdialog"
      aria-live="polite"
      aria-label={message}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-leaf-50/95 p-6 text-center backdrop-blur-sm animate-fade-in"
    >
      <LogoBadge size="lg" className="animate-breathe" />
      <p className="max-w-sm text-xl font-semibold text-leaf-800">{message}</p>
      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-leaf-100">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-leaf-500" />
      </div>
    </div>
  );
}