/**
 * Search normalisation (blueprint 10.8): Unicode NFC, lower-case, strip
 * punctuation and spaces so "Napa-500", "napa 500" and "নাপা" all match.
 * The original user text is never modified — only the comparison key.
 */
export function normalize(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-_.,/()]+/g, "");
}

export function matches(query: string, candidates: string[]): boolean {
  const q = normalize(query);
  if (!q) return true;
  return candidates.some((c) => normalize(c).includes(q) || q.includes(normalize(c)));
}
