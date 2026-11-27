import axios from "axios";
import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import Button from "../../components/ui/Button";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import { useAuth } from "../../context/AuthContext";
import { demoLogin, login } from "../../services/auth";
import type { Session } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";

/** Admin sign-in (no sign-up: admins are created by the system). One-click demo admin for judges. */
export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);
  const [error, setError] = useState("");

  if (user?.role === "admin") return <Navigate to="/admin" replace />;

  function done(session: Session) {
    if (session.user.role !== "admin") {
      setError(t("adminLogin.notAdmin"));
      return;
    }
    signIn(session);
    navigate("/admin", { replace: true });
  }

  function fail(e: unknown) {
    if (axios.isAxiosError(e) && e.response?.status === 401) setError(t("auth.err.badCredentials"));
    else if (axios.isAxiosError(e) && e.response?.status === 429) setError(t("auth.err.tooMany"));
    else setError(apiErrorMessage(e, t));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError(t("adminLogin.fill"));
      return;
    }
    setBusy("form");
    setError("");
    try {
      done(await login(username.trim(), password));
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }

  async function demo() {
    setBusy("demo");
    setError("");
    try {
      done(await demoLogin("admin"));
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <ResponsiveBackground image="admin" overlay="none" />
      <AppHeader back="/" />
      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md flex-col justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <GlassCard className="bg-white/60">
            <h1 className="text-3xl text-leaf-900">🛡️ {t("adminLogin.title")}</h1>
            <p className="mt-1 text-slate-700">{t("adminLogin.subtitle")}</p>
            <div className="mt-5 rounded-2xl border-2 border-dashed border-gold-300 bg-gold-100/80 p-4">
              <p className="font-bold text-leaf-900">🧪 {t("adminLogin.judgeTitle")}</p>
              <p className="mt-1 text-sm text-slate-700">{t("adminLogin.judgeDesc")}</p>
              <Button variant="gold" size="lg" fullWidth className="mt-3" loading={busy === "demo"} disabled={busy !== null} onClick={demo}>
                {t("adminLogin.demoBtn")}
              </Button>
            </div>
            <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
              <Input required label={t("auth.username")} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" />
              <Input required type="password" label={t("auth.password")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              {error && <p role="alert" className="rounded-xl bg-white/90 p-3 text-sm font-semibold text-risk-high">{error}</p>}
              <Button type="submit" size="lg" fullWidth loading={busy === "form"} disabled={busy !== null}>{t("auth.loginBtn")}</Button>
            </form>
          </GlassCard>
        </motion.div>
      </main>
    </>
  );
}
