import type { TFunction } from "i18next";
import type { DashboardTab } from "../layout/DashboardLayout";

export function adminTabs(t: TFunction): DashboardTab[] {
  return [
    { to: "/admin", label: t("admin.tabs.dashboard"), icon: "📊" },
    { to: "/admin/officers", label: t("admin.tabs.officers"), icon: "👨‍💼" },
    { to: "/admin/demand", label: t("admin.tabs.demand"), icon: "📏" },
  ];
}
