import type { TFunction } from "i18next";
import type { DashboardTab } from "../layout/DashboardLayout";

export function officerTabs(t: TFunction): DashboardTab[] {
  return [
    { to: "/officer", label: t("officer.tabs.dashboard"), icon: "📊" },
    { to: "/officer/farmers", label: t("officer.tabs.farmers"), icon: "👨‍🌾" },
  ];
}
