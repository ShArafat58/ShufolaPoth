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

type RetryConfig = InternalAxiosRequestConfig & { _retried?: boolean };
let refreshing: Promise<string | null> | null = null;

/** Get a new access token with the refresh token. One call at a time; null if the session ended. */
function refreshAccess(): Promise<string | null> {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return Promise.resolve(null);
  refreshing ??= axios
    .post<{ access: string }>(`${API_BASE_URL}/auth/refresh/`, { refresh })
    .then((r) => {
      localStorage.setItem("access_token", r.data.access);
      return r.data.access;
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.response.use(
  (response) => {
    if (!response.config.silent) apiActivity.end();
    return response;
  },
  async (error) => {
    if (!error?.config?.silent) apiActivity.end();
    const config = error?.config as RetryConfig | undefined;
    const isAuthCall = config?.url?.startsWith("/auth/");
    if (error?.response?.status === 401 && config && !config._retried && !isAuthCall) {
      config._retried = true;
      const access = await refreshAccess();
      if (access) {
        config.headers.Authorization = `Bearer ${access}`;
        return api(config);
      }
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.dispatchEvent(new Event("auth:expired"));
    }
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
