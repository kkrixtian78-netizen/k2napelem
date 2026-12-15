import { YIELD_KWH_PER_KWP, roofFactor } from './model';

export type YieldSurface = {
  azimuth: number;
  pitch: number;
  kwp: number;
};

export type YieldResult = {
  source: 'pvgis' | 'becsles';
  yearlyKwh: number;
  kwhPerKwp: number;
};

const specificCache = new Map<string, number>();

/** Google: 0 észak, 180 dél. PVGIS: 0 dél, −90 kelet, 90 nyugat. */
export function pvgisAspect(azimuthDegrees: number) {
  let aspect = (((azimuthDegrees % 360) + 360) % 360) - 180;
  if (aspect > 180) aspect -= 360;
  return Math.round(aspect);
}

function roundYield(value: number) {
  return Math.round(value);
}

export function estimatedYield(surfaces: YieldSurface[]): YieldResult {
  let yearly = 0;
  let kwp = 0;
  for (const surface of surfaces) {
    if (surface.kwp <= 0) continue;
    yearly += surface.kwp * YIELD_KWH_PER_KWP * roofFactor(surface.azimuth, surface.pitch);
    kwp += surface.kwp;
  }
  return {
    source: 'becsles',
    yearlyKwh: roundYield(yearly),
    kwhPerKwp: kwp > 0 ? roundYield(yearly / kwp) : 0,
  };
}

async function specificYield(lat: number, lng: number, pitch: number, azimuth: number) {
  const tilt = Math.min(90, Math.max(0, Math.round(pitch)));
  const aspect = pvgisAspect(azimuth);
  const key = `${lat.toFixed(3)}|${lng.toFixed(3)}|${tilt}|${aspect}`;
  const cached = specificCache.get(key);
  if (cached) return cached;
  const url = new URL('https://re.jrc.ec.europa.eu/api/v5_2/PVcalc');
  url.searchParams.set('lat', lat.toFixed(5));
  url.searchParams.set('lon', lng.toFixed(5));
  url.searchParams.set('peakpower', '1');
  url.searchParams.set('loss', '14');
  url.searchParams.set('angle', String(tilt));
  url.searchParams.set('aspect', String(aspect));
  url.searchParams.set('outputformat', 'json');
  url.searchParams.set('pvtechchoice', 'crystSi');
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) return null;
  const body = await response.json();
  const yearly = Number(body?.outputs?.totals?.fixed?.E_y);
  if (!Number.isFinite(yearly) || yearly <= 0) return null;
  specificCache.set(key, yearly);
  return yearly;
}

/** Felületenként egy PVGIS hívás, 1 kWp-re, aztán a lerakott teljesítménnyel szorozva. */
export async function pvgisYield(lat: number, lng: number, surfaces: YieldSurface[]): Promise<YieldResult> {
  const active = surfaces.filter((surface) => surface.kwp > 0);
  if (!active.length) return { source: 'becsles', yearlyKwh: 0, kwhPerKwp: 0 };
  let yearly = 0;
  let kwp = 0;
  try {
    for (const surface of active) {
      const specific = await specificYield(lat, lng, surface.pitch, surface.azimuth);
      if (specific == null) return estimatedYield(active);
      yearly += specific * surface.kwp;
      kwp += surface.kwp;
    }
  } catch {
    return estimatedYield(active);
  }
  return {
    source: 'pvgis',
    yearlyKwh: roundYield(yearly),
    kwhPerKwp: kwp > 0 ? roundYield(yearly / kwp) : 0,
  };
}
