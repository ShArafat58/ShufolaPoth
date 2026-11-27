import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import bn from "./locales/bn.json";
import en from "./locales/en.json";
export type Lang = "bn" | "en";
function readSavedLang(): Lang {
  try {
    return localStorage.getItem("lang") === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}
const initial = readSavedLang();
i18n.use(initReactI18next).init({
  resources: { bn: { translation: bn }, en: { translation: en } },
  lng: initial,
  fallbackLng: "bn",
  interpolation: { escapeValue: false },
});
document.documentElement.lang = initial;
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem("lang", lng);
  } catch {
    /* storage not available */
  }
});
export default i18n;