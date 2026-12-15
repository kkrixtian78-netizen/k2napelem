import type { APIRoute } from 'astro';
import { pvgisYield, type YieldSurface } from '../../../lib/tervezo/pvgis';

export const prerender = false;

function numberIn(value: unknown, min: number, max: number) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

export const POST: APIRoute = async ({ request }) => {
  let payload: { lat?: unknown; lng?: unknown; surfaces?: unknown } = {};
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: 'A kérés nem olvasható.' }, { status: 400 });
  }

  const lat = numberIn(payload.lat, 35, 72);
  const lng = numberIn(payload.lng, -12, 45);
  const raw = Array.isArray(payload.surfaces) ? payload.surfaces.slice(0, 8) : [];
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
  if (lat == null || lng == null || !surfaces.length) {
    return Response.json({ error: 'Hiányzik a hely vagy a panel.' }, { status: 400 });
  }

  const yieldResult = await pvgisYield(lat, lng, surfaces);
  return Response.json(yieldResult);
};
