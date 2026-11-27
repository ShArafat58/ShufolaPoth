import type { FarmerAdvice, FarmerPlanInput, FarmerSummary, SeasonCrops } from "../types";
import { api } from "./api";

export async function getSeasonCrops(): Promise<SeasonCrops> {
  return (await api.get<SeasonCrops>("/crops/")).data;
}

export async function createFarmerPlan(input: FarmerPlanInput): Promise<{ farmer_id: string }> {
  return (await api.post<{ farmer_id: string }>("/farmers/plans/", input)).data;
}

export async function getFarmerSummary(farmerId: string): Promise<FarmerSummary> {
  return (await api.get<FarmerSummary>(`/farmers/${farmerId}/`)).data;
}

export async function getFarmerAdvice(farmerId: string, lang: "bn" | "en"): Promise<FarmerAdvice> {
  return (await api.get<FarmerAdvice>(`/farmers/${farmerId}/advice/`, { params: { lang } })).data;
}

export async function answerAdvisory(farmerId: string, advisoryId: number, status: "accepted" | "declined") {
  return (await api.post<{ id: number; status: string }>(`/farmers/${farmerId}/advisories/${advisoryId}/`, { status })).data;
}
