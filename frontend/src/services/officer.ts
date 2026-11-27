import type { OfficerDashboardData, OfficerFarmersData } from "../types";
import { api } from "./api";

export async function getOfficerDashboard(): Promise<OfficerDashboardData> {
  return (await api.get<OfficerDashboardData>("/officer/dashboard/")).data;
}

export async function getOfficerFarmers(params: { q?: string; crop?: string; risk?: string }): Promise<OfficerFarmersData> {
  return (await api.get<OfficerFarmersData>("/officer/farmers/", { params })).data;
}
