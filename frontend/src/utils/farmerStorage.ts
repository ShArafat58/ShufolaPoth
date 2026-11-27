/** Remembers the farmer on this phone (no login, no phone number). */
const KEY = "shufolapoth_farmer_id";

export function getSavedFarmerId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveFarmerId(id: string): void {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* storage not available: the farmer just sees the form again next time */
  }
}

export function clearFarmerId(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}