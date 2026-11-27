import type { AdminOfficer, AdminOverview, DemandItem } from "../types";
import { api } from "./api";

export async function getAdminOverview(): Promise<AdminOverview> {
  return (await api.get<AdminOverview>("/manage/overview/")).data;
}

export async function getAdminOfficers(): Promise<AdminOfficer[]> {
  return (await api.get<{ results: AdminOfficer[] }>("/manage/officers/")).data.results;
}

export async function getDemand(upazila: number): Promise<{ season: string; items: DemandItem[] }> {
  return (await api.get<{ season: string; items: DemandItem[] }>("/manage/demand/", { params: { upazila } })).data;
}

export async function saveDemand(upazila: number, items: { crop_code: string; demand_tonnes: number | null }[], source: string) {
  return (await api.post<{ saved: number }>("/manage/demand/", { upazila, items, source })).data;
}
