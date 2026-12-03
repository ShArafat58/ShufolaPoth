import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getAdminOverview } from "../services/admin";
import type { AdminOverview } from "../types";
import { apiErrorMessage } from "../utils/apiError";

// One copy of the overview is kept while the admin moves between pages,
// so the map, crops and summary pages open at once without a new loading screen.
let cache: { data: AdminOverview; at: number } | null = null;
const FRESH_MS = 60_000;

/** National overview for the admin pages, shared between pages and refreshed after one minute. */
export function useAdminOverview() {
  const { t } = useTranslation();
  const [data, setData] = useState<AdminOverview | null>(cache?.data ?? null);
  const [error, setError] = useState("");

  const load = useCallback(
    (force = false) => {
      if (!force && cache && Date.now() - cache.at < FRESH_MS) {
        setData(cache.data);
        return;
      }
      setError("");
      getAdminOverview()
        .then((d) => {
          cache = { data: d, at: Date.now() };
          setData(d);
        })
        .catch((e) => setError(apiErrorMessage(e, t)));
    },
    [t]
  );

  useEffect(() => load(), [load]);
  return { data, error, retry: () => load(true) };
}

/** Clear the shared copy, for example after the admin saves new demand numbers. */
export function clearAdminOverview() {
  cache = null;
}
