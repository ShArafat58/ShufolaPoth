import type { GeoItem } from "../types";
import { api } from "./api";

export async function getDivisions(): Promise<GeoItem[]> {
  return (await api.get<GeoItem[]>("/geo/divisions/")).data;
}

export async function getDistricts(divisionId: number): Promise<GeoItem[]> {
  return (await api.get<GeoItem[]>("/geo/districts/", { params: { division: divisionId } })).data;
}

export async function getUpazilas(districtId: number): Promise<GeoItem[]> {
  return (await api.get<GeoItem[]>("/geo/upazilas/", { params: { district: districtId } })).data;
}