import type { MarketItem, AdviceHistoryItem, AdviceTarget, BalanceItem, OfficerDashboardData, OfficerFarmersData } from "../types";
import { api } from "./api";

export async function getOfficerDashboard(): Promise<OfficerDashboardData> {
  return (await api.get<OfficerDashboardData>("/officer/dashboard/")).data;
}

export async function getOfficerFarmers(params: { q?: string; crop?: string; risk?: string; village?: string }): Promise<OfficerFarmersData> {
  return (await api.get<OfficerFarmersData>("/officer/farmers/", { params })).data;
}

export type SurveyEntry = {
  name: string;
  village: string;
  crop_code: string;
  area_bigha: number | null;
  land_type: string;
  has_irrigation: boolean | null;
};

export async function transcribeAudio(audio: Blob): Promise<string> {
  const form = new FormData();
  const ext = audio.type.includes("mp4") ? "m4a" : "webm";
  form.append("audio", audio, `survey.${ext}`);
  return (await api.post<{ text: string }>("/officer/survey/transcribe/", form)).data.text;
}

export async function parseSurvey(text: string): Promise<{ entries: SurveyEntry[]; ai: boolean; ai_down: boolean }> {
  return (await api.post<{ entries: SurveyEntry[]; ai: boolean; ai_down: boolean }>("/officer/survey/parse/", { text })).data;
}

export async function saveSurvey(entries: SurveyEntry[], source: "voice" | "officer"): Promise<{ created: number }> {
  return (await api.post<{ created: number }>("/officer/survey/save/", { entries, source })).data;
}

export async function getBalancePlan(): Promise<BalanceItem[]> {
  return (await api.get<{ plan: BalanceItem[] }>("/officer/balance/")).data.plan;
}

export async function countRecipients(target: AdviceTarget): Promise<number> {
  return (await api.post<{ count: number }>("/officer/advice/recipients/", { target }, { silent: true })).data.count;
}

export async function draftAdvice(note: string, target: AdviceTarget): Promise<{ message_bn: string; message_en: string; ai: boolean }> {
  return (await api.post<{ message_bn: string; message_en: string; ai: boolean }>("/officer/advice/draft/", { note, target })).data;
}

export async function sendAdvice(input: {
  message_bn: string;
  message_en: string;
  target: AdviceTarget;
  from_crop?: string;
  to_crop?: string;
}): Promise<{ sent: number }> {
  return (await api.post<{ sent: number }>("/officer/advice/send/", input)).data;
}

export async function getAdviceHistory(): Promise<AdviceHistoryItem[]> {
  return (await api.get<{ results: AdviceHistoryItem[] }>("/officer/advice/")).data.results;
}

export async function getMarket(): Promise<MarketItem[]> {
  return (await api.get<{ items: MarketItem[] }>("/officer/market/")).data.items;
}

export async function sampleData(action: "add" | "remove"): Promise<{ added?: number; removed?: number }> {
  return (await api.post<{ added?: number; removed?: number }>("/officer/sample-data/", { action })).data;
}
