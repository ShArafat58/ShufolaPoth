import type { TFunction } from "i18next";
import type { DashboardTab } from "../layout/DashboardLayout";

export function officerTabs(t: TFunction): DashboardTab[] {
  return [
    { to: "/officer", label: t("officer.tabs.dashboard"), icon: "📊" },
    { to: "/officer/survey", label: t("officer.tabs.survey"), icon: "🎙️" },
    { to: "/officer/advice", label: t("officer.tabs.advice"), icon: "📨" },
    { to: "/officer/farmers", label: t("officer.tabs.farmers"), icon: "👨‍🌾" },
  ];
}
