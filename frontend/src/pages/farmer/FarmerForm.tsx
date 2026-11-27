import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ChoiceTile from "../../components/forms/ChoiceTile";
import LocationSelect, { EMPTY_LOCATION, type Location } from "../../components/forms/LocationSelect";
import AppHeader from "../../components/layout/AppHeader";
import ResponsiveBackground from "../../components/layout/ResponsiveBackground";
import Button from "../../components/ui/Button";
import CropIcon from "../../components/ui/CropIcon";
import GlassCard from "../../components/ui/GlassCard";
import Input from "../../components/ui/Input";
import Loader from "../../components/ui/Loader";
import Select from "../../components/ui/Select";
import { createFarmerPlan, getSeasonCrops } from "../../services/farmers";
import type { LandType, SeasonCrops } from "../../types";
import { apiErrorMessage } from "../../utils/apiError";
import { localDigits } from "../../utils/banglaDigits";
import { getSavedFarmerId, saveFarmerId } from "../../utils/farmerStorage";
import { nameOf } from "../../utils/i18nName";

/** Demo upazila with seeded plans and demand (ids from nuhil/bangladesh-geocode). */
const DEMO_LOCATION: Location = { divisionId: 2, districtId: 14, upazilaId: 133 };

const LAND_TYPES: { value: LandType; icon: string }[] = [
  { value: "high", icon: "⛰️" },
  { value: "medium", icon: "🌾" },
  { value: "low", icon: "💧" },
];

type Errors = Partial<Record<"name" | "upazila" | "crop" | "area", string>>;

export default function FarmerForm() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const savedId = getSavedFarmerId();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [season, setSeason] = useState<SeasonCrops | null>(null);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [params] = useSearchParams();
  // A link shared by an officer can carry the upazila: /farmer?dv=2&d=14&u=133
  const [location, setLocation] = useState<Location>(() => {
    const id = (k: string) => (Number(params.get(k)) > 0 ? Number(params.get(k)) : null);
    return id("u") ? { divisionId: id("dv"), districtId: id("d"), upazilaId: id("u") } : EMPTY_LOCATION;
  });
  const upazilaId = location.upazilaId;
  const [cropCode, setCropCode] = useState("");
  const [area, setArea] = useState(1);
  const [landType, setLandType] = useState<LandType | "">("");
  const [irrigation, setIrrigation] = useState<boolean | null>(null);
  const [previousCrop, setPreviousCrop] = useState("");

  useEffect(() => {
    getSeasonCrops()
      .then(setSeason)
      .catch((error) => setLoadError(apiErrorMessage(error, t)));
  }, [t]);

  function validate(current: number): boolean {
    const next: Errors = {};
    if (current === 0) {
      if (name.trim().length < 2) next.name = t("farmerForm.need.name");
      if (!upazilaId) next.upazila = t("farmerForm.need.upazila");
    }
    if (current === 1) {
      if (!cropCode) next.crop = t("farmerForm.need.crop");
      if (!(area >= 0.1 && area <= 1000)) next.area = t("farmerForm.need.area");
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  /** Fills the demo scenario (Shibganj, Bogura - potato) so a visitor sees a full result in seconds. */
  function fillDemo() {
    setName((current) => current.trim() || t("farmerForm.demoName"));
    setLocation(DEMO_LOCATION);
    setCropCode("potato");
    setArea(5);
    setErrors({});
  }

  function go(to: number) {
    if (to > step && !validate(step)) return;
    setDirection(to > step ? 1 : -1);
    setStep(to);
    // Each step starts at the top (matters on phones, where the form is taller than the screen).
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    if (!validate(0) || !validate(1) || !upazilaId) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const { farmer_id } = await createFarmerPlan({
        name: name.trim(),
        village: village.trim(),
        upazila_id: upazilaId,
        crop_code: cropCode,
        area_bigha: area,
        land_type: landType,
        has_irrigation: irrigation,
        previous_crop_code: previousCrop || null,
      });
      saveFarmerId(farmer_id);
      navigate("/farmer/result");
    } catch (error) {
      setSubmitError(apiErrorMessage(error, t));
      setSubmitting(false);
    }
  }

  const stepTitles = t("farmerForm.steps", { returnObjects: true }) as string[];
  const n = (v: number | string) => localDigits(v, i18n.language);

  return (
    <>
      <ResponsiveBackground image="farmerLogin" overlay="dark" />
      <AppHeader back="/" />
      <main className="mx-auto flex min-h-[calc(100svh-60px)] max-w-3xl flex-col justify-center gap-4 px-4 py-8">
        {savedId && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <GlassCard tone="dark" className="flex flex-wrap items-center justify-between gap-3 p-4 text-white">
              <span>{t("farmerForm.saved")}</span>
              <Link to="/farmer/result" className="rounded-xl bg-gold-500 px-4 py-2 font-semibold text-leaf-900">
                {t("farmerForm.seeSaved")}
              </Link>
            </GlassCard>
          </motion.div>
        )}

        <GlassCard className="bg-white/20 p-5 md:p-8">
          <div className="mb-6 text-white">
            <h1 className="text-3xl drop-shadow md:text-4xl">{t("farmerForm.title")}</h1>
            <p className="mt-1 text-white/90 drop-shadow">{t("farmerForm.subtitle")}</p>
            <p className="mt-1 text-sm text-white/90 drop-shadow"><span className="text-risk-high">*</span> {t("farmerForm.requiredNote")}</p>
          </div>

          {/* progress */}
          <div className="mb-6">
            <div className="mb-2 flex justify-between text-sm font-semibold text-white drop-shadow">
              <span>{t("farmerForm.stepOf", { n: n(step + 1) })}</span>
              <span>{stepTitles[step]}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/30">
              <motion.div
                className="h-full rounded-full bg-gold-500"
                animate={{ width: `${((step + 1) / 3) * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
          </div>

          {loadError ? (
            <p role="alert" className="rounded-xl bg-white/90 p-4 text-risk-high">{loadError}</p>
          ) : !season ? (
            <div className="flex justify-center py-10 text-white"><Loader size="lg" label={t("common.loading")} /></div>
          ) : (
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -60 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col gap-5"
                >
                  {step === 0 && (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input required label={t("farmerForm.name")} placeholder={t("farmerForm.namePh")} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
                        <Input label={t("farmerForm.village")} placeholder={t("farmerForm.villagePh")} value={village} onChange={(e) => setVillage(e.target.value)} />
                      </div>
                      <LocationSelect value={location} onChange={setLocation} error={errors.upazila} />
                      <button
                        type="button"
                        onClick={fillDemo}
                        className="self-start rounded-full border border-gold-300 bg-gold-100/90 px-4 py-2 text-sm font-bold text-gold-700 shadow-sm transition hover:bg-gold-300 hover:text-leaf-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300"
                      >
                        ✨ {t("farmerForm.demoChip")}
                      </button>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <h2 className="text-2xl text-white drop-shadow">{t("farmerForm.cropQ")}<span className="ml-1 text-risk-high" aria-hidden="true">*</span></h2>
                        <span className="rounded-full bg-white/85 px-3 py-1 text-sm font-semibold text-leaf-800">
                          {t("farmerForm.seasonNow", { season: t(`season.${season.season}`) })}
                        </span>
                      </div>
                      <div role="radiogroup" aria-label={t("farmerForm.cropQ")} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {season.crops.map((crop) => (
                          <ChoiceTile key={crop.code} selected={cropCode === crop.code} onSelect={() => setCropCode(crop.code)} icon={<CropIcon code={crop.code} size={48} />} label={nameOf(crop, i18n.language)} />
                        ))}
                      </div>
                      {errors.crop && <p role="alert" className="rounded-lg bg-white/90 px-3 py-2 text-risk-high">{errors.crop}</p>}

                      <div className="flex flex-col gap-2">
                        <span className="font-bold text-white drop-shadow">{t("farmerForm.area")}<span className="ml-1 text-risk-high" aria-hidden="true">*</span></span>
                        <div className="flex items-center gap-3">
                          <Button variant="secondary" aria-label={t("farmerForm.less")} onClick={() => setArea((a) => Math.max(0.5, Math.round((a - 0.5) * 10) / 10))}>−</Button>
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0.1}
                            max={1000}
                            step={0.5}
                            value={area}
                            aria-label={t("farmerForm.area")}
                            onChange={(e) => setArea(Number(e.target.value))}
                            className="min-h-[52px] w-28 rounded-xl border border-white/70 bg-white/80 text-center text-2xl font-bold text-leaf-900"
                          />
                          <Button variant="secondary" aria-label={t("farmerForm.more")} onClick={() => setArea((a) => Math.min(1000, Math.round((a + 0.5) * 10) / 10))}>+</Button>
                          <span className="text-white drop-shadow">{t("farmerResult.bigha")}</span>
                        </div>
                        <span className="text-sm text-white/90 drop-shadow">{t("farmerForm.areaHint")}</span>
                        {errors.area && <p role="alert" className="rounded-lg bg-white/90 px-3 py-2 text-risk-high">{errors.area}</p>}
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <p className="rounded-xl bg-white/80 px-4 py-2 text-sm font-medium text-leaf-900">{t("farmerForm.optional")}</p>
                      <div>
                        <h2 className="mb-3 text-xl text-white drop-shadow">{t("farmerForm.landQ")}</h2>
                        <div role="radiogroup" className="grid grid-cols-3 gap-3">
                          {LAND_TYPES.map((l) => (
                            <ChoiceTile key={l.value} selected={landType === l.value} onSelect={() => setLandType(landType === l.value ? "" : l.value)} icon={l.icon} label={t(`farmerForm.land.${l.value}`)} hint={t(`farmerForm.landHint.${l.value}`)} />
                          ))}
                        </div>
                      </div>
                      <div>
                        <h2 className="mb-3 text-xl text-white drop-shadow">{t("farmerForm.irrigationQ")}</h2>
                        <div role="radiogroup" className="grid grid-cols-2 gap-3">
                          <ChoiceTile selected={irrigation === true} onSelect={() => setIrrigation(irrigation === true ? null : true)} icon="🚿" label={t("farmerForm.yes")} />
                          <ChoiceTile selected={irrigation === false} onSelect={() => setIrrigation(irrigation === false ? null : false)} icon="🚫" label={t("farmerForm.no")} />
                        </div>
                      </div>
                      <Select
                        label={t("farmerForm.prevQ")}
                        className="text-base"
                        value={previousCrop}
                        onChange={(e) => setPreviousCrop(e.target.value)}
                        placeholder={t("farmerForm.prevPh")}
                        options={season.all_crops.map((c) => ({ value: c.code, label: nameOf(c, i18n.language) }))}
                      />
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              {submitError && <p role="alert" className="mt-4 rounded-xl bg-white/90 p-3 text-risk-high">{submitError}</p>}

              <div className="mt-6 flex justify-between gap-3">
                {step > 0 ? (
                  <Button variant="secondary" onClick={() => go(step - 1)}>← {t("farmerForm.back")}</Button>
                ) : (
                  <span />
                )}
                {step < 2 ? (
                  <Button size="lg" variant="gold" onClick={() => go(step + 1)}>{t("farmerForm.next")} →</Button>
                ) : (
                  <Button size="lg" variant="gold" loading={submitting} onClick={submit}>
                    {submitting ? t("farmerForm.submitting") : t("farmerForm.submit")}
                  </Button>
                )}
              </div>
            </div>
          )}
        </GlassCard>
      </main>
    </>
  );
}
