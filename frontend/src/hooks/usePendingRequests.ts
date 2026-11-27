import { useEffect, useState } from "react";
import { apiActivity } from "../services/apiActivity";

/** Seconds the oldest unfinished API request has been waiting (0 when nothing is waiting). */
export function usePendingSeconds(): number {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(
    () =>
      apiActivity.subscribe((pending) => {
        setStartedAt((current) => (pending > 0 ? current ?? Date.now() : null));
      }),
    []
  );

  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  return startedAt === null ? 0 : Math.floor((now - startedAt) / 1000);
}