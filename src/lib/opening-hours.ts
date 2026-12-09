/** Conservative daily schedule parser. Day-specific or ambiguous text stays unknown. */
export function dailyRanges(hours: string | null | undefined): [number, number][] | null {
  if (!hours) return null;
  const text = hours.toLowerCase().trim();
  if (/^(24\s*h\s*\/\s*24|24\s*h\s*sur\s*24|24\/7)$/.test(text)) return [[0, 1440]];
  const re = /(\d{1,2})\s*(?:h|:)\s*(\d{2})?\s*(?:-|–|à)\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?/g;
  const matches = [...text.matchAll(re)];
  if (!matches.length || text.replace(re, "").replace(/[\s,;/]/g, "")) return null;
  const ranges: [number, number][] = [];
  for (const m of matches) {
    const sh = Number(m[1]), sm = Number(m[2] ?? 0), eh = Number(m[3]), em = Number(m[4] ?? 0);
    if (sh > 23 || sm > 59 || eh > 24 || em > 59 || (eh === 24 && em !== 0)) return null;
    const start = sh * 60 + sm, end = eh * 60 + em;
    if (start === end) return null;
    ranges.push([start, end]);
  }
  return ranges;
}
export function dailyOpenNow(hours: string | null | undefined, at = new Date()): boolean | null {
  const ranges = dailyRanges(hours); if (!ranges) return null;
  const now = at.getUTCHours() * 60 + at.getUTCMinutes();
  return ranges.some(([start, end]) => end > start ? now >= start && now < end : now >= start || now < end);
}
