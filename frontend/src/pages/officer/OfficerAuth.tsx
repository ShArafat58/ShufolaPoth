import axios from "axios";
import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate } from "react-router-dom";
import LocationSelect, { EMPTY_LOCATION, type Location } from "../../components/forms/LocationSelect";
import AppHeader from "../../components/layout/AppHeader";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import Button from "../../components/ui/Button";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import { useAuth } from "../../context/AuthContext";
import { demoLogin, login, register } from "../../services/auth";
import type { Session } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";

type Mode = "login" | "register";
type Errors = Partial<Record<"full_name" | "username" | "password" | "confirm" | "upazila" | "form", string>>;

/** Officer sign-in and sign-up on one glass card, plus a one-click demo sign-in for judges. */
export default function OfficerAuth() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signIn } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [busy, setBusy] = useState<"form" | "demo" | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [location, setLocation] = useState<Location>(EMPTY_LOCATION);

  if (user?.role === "officer") return <Navigate to="/officer" replace />;

  function done(session: Session) {
    signIn(session);
    navigate("/officer", { replace: true });
  }

  function serverErrors(error: unknown): Errors {
    if (axios.isAxiosError(error) && error.response) {
      const data = error.response.data as Record<string, unknown>;
      if (error.response.status === 401) return { form: t("auth.err.badCredentials") };
      if (error.response.status === 429) return { form: t("auth.err.tooMany") };
      const first = (k: string) => (Array.isArray(data?.[k]) ? String((data[k] as unknown[])[0]) : "");
      const out: Errors = {};
      if (first("username") === "username_taken") out.username = t("auth.err.usernameTaken");
      else if (first("username")) out.username = t("auth.err.usernameFormat");
      if (first("password")) out.password = t("auth.err.passwordWeak");
      if (first("upazila_id")) out.upazila = t("auth.err.upazila");
      if (Object.keys(out).length) return out;
    }
    return { form: apiErrorMessage(error, t) };
  }

  function validate(): Errors {
    const e: Errors = {};
    if (mode === "register" && fullName.trim().length < 3) e.full_name = t("auth.err.fullName");
    if (!/^[A-Za-z0-9_.]{4,30}$/.test(username.trim())) e.username = t("auth.err.usernameFormat");
    if (password.length < 8) e.password = t("auth.err.passwordShort");
    if (mode === "register") {
      if (confirm !== password) e.confirm = t("auth.err.confirm");
      if (!location.upazilaId) e.upazila = t("auth.err.upazila");
    }
    return e;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy("form");
    try {
      done(
        mode === "login"
          ? await login(username.trim(), password)
          : await register({ full_name: fullName.trim(), username: username.trim(), password, upazila_id: location.upazilaId! })
      );
    } catch (error) {
      setErrors(serverErrors(error));
    } finally {
      setBusy(null);
    }
  }

  async function demo() {
    setBusy("demo");
    setErrors({});
    try {
      done(await demoLogin("officer"));
    } catch (error) {
      setErrors(serverErrors(error));
    } finally {
      setBusy(null);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setErrors({});
  }

  return (
    <>
      <ResponsiveBackground image="officerLogin" overlay="none" />
      <AppHeader back="/" />
      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-xl flex-col justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <GlassCard className="bg-white/55">
            <h1 className="text-3xl text-leaf-900 md:text-4xl">{t("auth.title")}</h1>
            <p className="mt-1 text-slate-700">{t("auth.subtitle")}</p>

            <div role="tablist" aria-label={t("auth.title")} className="mt-6 grid grid-cols-2 rounded-full bg-white/60 p-1">
              {(["login", "register"] as Mode[]).map((m) => (
                <button
                  key={m}
                  role="tab"
                  type="button"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`relative rounded-full py-2 text-sm font-bold transition ${mode === m ? "text-white" : "text-leaf-800"}`}
                >
                  {mode === m && (
                    <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-leaf-700" transition={{ type: "spring", bounce: 0.2, duration: 0.4 }} />
                  )}
                  <span className="relative">{t(`auth.${m}`)}</span>
                </button>
              ))}
            </div>

            <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
              <AnimatePresence initial={false}>
                {mode === "register" && (
                  <motion.div
                    key="name"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <Input required label={t("auth.fullName")} value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.full_name} autoComplete="name" />
                  </motion.div>
                )}
              </AnimatePresence>
              <Input
                required
                label={t("auth.username")}
                hint={mode === "register" ? t("auth.usernameHint") : undefined}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                error={errors.username}
                autoComplete="username"
                autoCapitalize="none"
              />
              <Input
                required
                type="password"
                label={t("auth.password")}
                hint={mode === "register" ? t("auth.passwordHint") : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              {mode === "register" && (
                <>
                  <Input required type="password" label={t("auth.confirm")} value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} autoComplete="new-password" />
                  <div>
                    <p className="mb-2 text-sm font-bold text-slate-900">{t("auth.workArea")}</p>
                    <LocationSelect value={location} onChange={setLocation} error={errors.upazila} />
                  </div>
                </>
              )}
              {errors.form && <p role="alert" className="rounded-xl bg-white/90 p-3 text-sm font-semibold text-risk-high">{errors.form}</p>}
              <Button type="submit" size="lg" fullWidth loading={busy === "form"} disabled={busy !== null}>
                {t(mode === "login" ? "auth.loginBtn" : "auth.registerBtn")}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-600">
              <span className="h-px flex-1 bg-slate-400/50" />
              {t("auth.or")}
              <span className="h-px flex-1 bg-slate-400/50" />
            </div>
            <Button variant="gold" size="lg" fullWidth loading={busy === "demo"} disabled={busy !== null} onClick={demo}>
              🧪 {t("auth.demoBtn")}
            </Button>
            <p className="mt-2 text-center text-xs text-slate-700">{t("auth.demoNote")}</p>
          </GlassCard>
        </motion.div>
      </main>
    </>
  );
}
