import type { TFunction } from "i18next";

export type AdminTab = { to: string; key: string; label: string; hint: string; icon: string };

/** The admin pages, in sidebar order. */
export function adminTabs(t: TFunction): AdminTab[] {
  return [
    { to: "/admin", key: "summary", icon: "📊" },
    { to: "/admin/map", key: "map", icon: "🗺️" },
    { to: "/admin/crops", key: "crops", icon: "🌾" },
    { to: "/admin/officers", key: "officers", icon: "👨‍💼" },
    { to: "/admin/demand", key: "demand", icon: "📏" },
  ].map((tab) => ({ ...tab, label: t(`admin.nav.${tab.key}.label`), hint: t(`admin.nav.${tab.key}.hint`) }));
}
