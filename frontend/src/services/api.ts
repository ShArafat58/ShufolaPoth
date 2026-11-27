import axios, { type InternalAxiosRequestConfig } from "axios";
import { apiActivity } from "./apiActivity";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Silent requests never show the "server is starting" screen. */
    silent?: boolean;
  }
}

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";

/** Shared HTTP client. Long timeout because the free backend can wake up slowly. */
export const api = axios.create({ baseURL: API_BASE_URL, timeout: 90000 });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (!config.silent) apiActivity.start();
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (!response.config.silent) apiActivity.end();
    return response;
  },
  (error) => {
    if (!error?.config?.silent) apiActivity.end();
    return Promise.reject(error);
  }
);

export async function getHealth(options: { silent?: boolean } = {}): Promise<{ status: string }> {
  const { data } = await api.get<{ status: string }>("/health/", { silent: options.silent });
  return data;
}

/** Wake the free backend early, in the background, when the app opens. */
export function warmUpServer(): void {
  getHealth({ silent: true }).catch(() => undefined);
}