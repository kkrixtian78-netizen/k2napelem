import type { APIRoute } from 'astro';
import { estimatedYield, pvgisYield, type YieldSurface } from '../../../lib/tervezo/pvgis';

export const prerender = false;

function numberIn(value: unknown, min: number, max: number) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

function serverKey() {
  const env = import.meta.env as ImportMetaEnv & { GOOGLE_MAPS_SERVER_KEY?: string };
  return (env.GOOGLE_MAPS_SERVER_KEY || process.env.GOOGLE_MAPS_SERVER_KEY || '').trim();
}

async function geocode(address: string, key: string) {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('components', 'country:HU');
  url.searchParams.set('region', 'hu');
  url.searchParams.set('key', key);
  const response = await fetch(url);
  const body = await response.json();
  const location = body.results?.[0]?.geometry?.location;
  if (body.status !== 'OK' || typeof location?.lat !== 'number' || typeof location?.lng !== 'number') return null;
  return { lat: location.lat as number, lng: location.lng as number };
}

function readSurfaces(value: unknown) {
  const raw = Array.isArray(value) ? value.slice(0, 8) : [];
  const surfaces: YieldSurface[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const row = item as { azimuth?: unknown; pitch?: unknown; kwp?: unknown };
    const azimuth = numberIn(row.azimuth, 0, 360);
    const pitch = numberIn(row.pitch, 0, 90);
    const kwp = numberIn(row.kwp, 0, 500);
    if (azimuth == null || pitch == null || kwp == null || kwp <= 0) continue;
    surfaces.push({ azimuth, pitch, kwp });
  }
  return surfaces;
}

export const POST: APIRoute = async ({ request }) => {
  let payload: { lat?: unknown; lng?: unknown; surfaces?: unknown; address?: unknown; kwp?: unknown } = {};
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'A kérés nem olvasható.' }, { status: 400 });
  }

  let lat = numberIn(payload.lat, 35, 72);
  let lng = numberIn(payload.lng, -12, 45);
  let surfaces = readSurfaces(payload.surfaces);
  const kwp = numberIn(payload.kwp, 0, 500);
  const basis = surfaces.length ? 'tetok' : 'cim';
  if (!surfaces.length && kwp && kwp > 0) {
    surfaces = [{ azimuth: 180, pitch: 35, kwp }];
  }
  if (!surfaces.length) {
    return Response.json({ error: 'Hiányzik a panel.' }, { status: 400 });
  }

  if (lat == null || lng == null) {
    const address = String(payload.address || '').trim();
    const key = serverKey();
    if (address.length >= 5 && key) {
      const point = await geocode(address, key);
      if (point) {
        lat = point.lat;
        lng = point.lng;
      }
    }
  }

  if (lat == null || lng == null) {
    return Response.json({ ...estimatedYield(surfaces), basis });
  }

  const yieldResult = await pvgisYield(lat, lng, surfaces);
  return Response.json({ ...yieldResult, basis });
};
