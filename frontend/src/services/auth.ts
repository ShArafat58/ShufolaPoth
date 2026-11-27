import type { Role, Session, SessionUser } from "../types";
import { api } from "./api";

const ACCESS = "access_token";
const REFRESH = "refresh_token";

export const tokens = {
  access: () => localStorage.getItem(ACCESS),
  refresh: () => localStorage.getItem(REFRESH),
  save(session: { access: string; refresh?: string }) {
    localStorage.setItem(ACCESS, session.access);
    if (session.refresh) localStorage.setItem(REFRESH, session.refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
};

export type RegisterInput = { full_name: string; username: string; password: string; upazila_id: number };

export async function login(username: string, password: string): Promise<Session> {
  return (await api.post<Session>("/auth/login/", { username, password })).data;
}

export async function register(input: RegisterInput): Promise<Session> {
  return (await api.post<Session>("/auth/register/", input)).data;
}

export async function demoLogin(role: Role): Promise<Session> {
  return (await api.post<Session>("/auth/demo-login/", { role })).data;
}

export async function getMe(): Promise<SessionUser> {
  return (await api.get<SessionUser>("/auth/me/")).data;
}
