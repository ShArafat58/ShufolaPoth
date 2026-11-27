/** Pick the Bangla or English name of an item for the current language. */
export function nameOf(item: { name_bn: string; name_en: string }, lang: string): string {
  return lang === "bn" ? item.name_bn : item.name_en;
}