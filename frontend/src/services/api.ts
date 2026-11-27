import axios from "axios";
export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";
/** Shared HTTP client. Long timeout because the free backend can wake up slowly. */
export const api = axios.create({ baseURL: API_BASE_URL, timeout: 60000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export async function getHealth(): Promise<{ status: string }> {
  const { data } = await api.get<{ status: string }>("/health/");
  return data;
}