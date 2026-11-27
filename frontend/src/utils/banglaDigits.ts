const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Convert 0-9 to Bangla digits: 123 -> ১২৩ */
export function toBnDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Format a number for the current language (Indian grouping: 1,15,00,000). */
export function formatNumber(value: number, lang: string): string {
  const text = value.toLocaleString("en-IN");
  return lang === "bn" ? toBnDigits(text) : text;
}

/** Bangla digits in Bangla mode, unchanged in English mode. */
export function localDigits(value: number | string, lang: string): string {
  return lang === "bn" ? toBnDigits(value) : String(value);
}