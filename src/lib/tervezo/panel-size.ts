export type PanelMillimeters = {
  watts?: number;
  lengthMm: number;
  widthMm: number;
};

/**
 * Gyártói adatlapok, 2025–2026.
 * Astronergy CHSM66RN: 2382×1134. CHSM54RN: 1961×1134. CHSM48RN: 1762×1134.
 * DAH Solar DHN-48Z16: 1762×1134. Canadian Solar CS6R-420MS: 1722×1134.
 */
const DATASHEETS: Array<{ test: RegExp } & PanelMillimeters> = [
  { test: /CHSM66RN/i, watts: 620, lengthMm: 2382, widthMm: 1134 },
  { test: /CHSM54RN/i, watts: 515, lengthMm: 1961, widthMm: 1134 },
  { test: /CHSM48RN/i, watts: 455, lengthMm: 1762, widthMm: 1134 },
  { test: /DHN[-\s]?48Z16/i, watts: 460, lengthMm: 1762, widthMm: 1134 },
  { test: /CS6R-?420/i, watts: 420, lengthMm: 1722, widthMm: 1134 },
];

export function datasheetSize(name: string): PanelMillimeters | null {
  const hit = DATASHEETS.find((row) => row.test.test(name));
  if (!hit) return null;
  return { watts: hit.watts, lengthMm: hit.lengthMm, widthMm: hit.widthMm };
}

export function modelToken(name: string): string | null {
  const matches = [...name.matchAll(/[A-Z]{2,}[- ]?\d+[A-Z0-9-]*/gi)].map((match) => match[0].replace(/\s+/g, ''));
  if (!matches.length) return null;
  return matches.sort((left, right) => digitCount(right) - digitCount(left) || right.length - left.length)[0] ?? null;
}

function digitCount(value: string) {
  return value.replace(/\D/g, '').length;
}

function modulePairs(text: string) {
  const pairs: Array<{ lengthMm: number; widthMm: number }> = [];
  for (const match of text.matchAll(/(\d{3,4})\s*[x×*]\s*(\d{3,4})(?:\s*[x×*]\s*\d{2,3})?/gi)) {
    const lengthMm = Math.max(Number(match[1]), Number(match[2]));
    const widthMm = Math.min(Number(match[1]), Number(match[2]));
    if (lengthMm >= 1600 && lengthMm <= 2500 && widthMm >= 990 && widthMm <= 1400 && lengthMm - widthMm >= 300) {
      pairs.push({ lengthMm, widthMm });
    }
  }
  return pairs;
}

/** Egy adatlap-szövegből a modul hosszát és szélességét veszi, milliméterben. */
export function moduleMillimeters(text: string): { lengthMm: number; widthMm: number } | null {
  return modulePairs(text)[0] ?? null;
}

export function sizeNearModel(text: string, token: string): { lengthMm: number; widthMm: number } | null {
  const needle = token.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (needle.length < 5) return null;
  const hits: Array<{ lengthMm: number; widthMm: number }> = [];
  for (const block of text.split(/\n\s*\n/)) {
    const compact = block.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!compact.includes(needle)) continue;
    const sizes = [...new Map(modulePairs(block).map((size) => [`${size.lengthMm}x${size.widthMm}`, size])).values()];
    if (sizes.length === 1 && sizes[0]) hits.push(sizes[0]);
  }
  if (!hits.length) return null;
  const counts = new Map<string, number>();
  for (const hit of hits) {
    const key = `${hit.lengthMm}x${hit.widthMm}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((left, right) => right[1] - left[1]);
  const best = ranked[0];
  if (!best || (counts.size > 1 && best[1] < 2)) return null;
  const [lengthMm, widthMm] = best[0].split('x').map(Number);
  return { lengthMm: lengthMm ?? 0, widthMm: widthMm ?? 0 };
}

function wattsFromName(name: string) {
  const match = name.match(/(\d{3,4})\s*W\b/i);
  const watts = match ? Number(match[1]) : 0;
  return watts >= 200 && watts <= 800 ? watts : undefined;
}

/** A modellszám alapján adatlapot keres, és csak akkor fogad méretet, ha az a modell mellett áll. */
export async function lookupPanelSize(name: string): Promise<PanelMillimeters | null> {
  const known = datasheetSize(name);
  if (known) return known;
  const token = modelToken(name);
  if (!token) return null;
  const url = `https://r.jina.ai/https://www.enfsolar.com/pv/panel?keywords=${encodeURIComponent(token)}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { accept: 'text/plain' } });
    if (!response.ok) return null;
    const size = sizeNearModel(await response.text(), token);
    if (!size) return null;
    return { ...size, watts: wattsFromName(name) };
  } catch {
    return null;
  }
}
