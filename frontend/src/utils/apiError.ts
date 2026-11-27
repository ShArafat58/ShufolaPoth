import axios from "axios";
import type { TFunction } from "i18next";

/** Turn any API error into a short message for the user. */
export function apiErrorMessage(error: unknown, t: TFunction): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return t("errors.network");
    if (error.response.status === 404) return t("errors.notFound");
  }
  return t("errors.generic");
}