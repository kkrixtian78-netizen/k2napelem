import type { APIRoute } from 'astro';
import { planFromInsights, sampleHouse, type HousePlan } from '../../../lib/tervezo/model';
import { preciseOutlines } from '../../../lib/tervezo/roof-dsm';

export const prerender = false;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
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
  const hit = body.results?.[0];
  const location = hit?.geometry?.location;
  if (body.status !== 'OK' || typeof location?.lat !== 'number' || typeof location?.lng !== 'number') {
    return null;
  }
  return { lat: location.lat as number, lng: location.lng as number, address: String(hit.formatted_address || address) };
}

async function insightsAt(lat: number, lng: number, key: string, quality: string) {
  const url = new URL('https://solar.googleapis.com/v1/buildingInsights:findClosest');
  url.searchParams.set('location.latitude', String(lat));
  url.searchParams.set('location.longitude', String(lng));
  url.searchParams.set('requiredQuality', quality);
  url.searchParams.set('key', key);
  const response = await fetch(url);
  if (response.status === 404) return { missing: true as const };
  if (!response.ok) return { missing: false as const, failed: true as const };
  return { missing: false as const, failed: false as const, body: await response.json() };
}

function openOnMap(lat: number, lng: number, address: string): HousePlan {
  return {
    source: 'google',
    address,
    imageryDate: '',
    imageryQuality: '',
    center: { lat, lng },
    segments: [],
    googlePanels: 0,
    panelWatts: 450,
    panelWidthM: 1.134,
    panelHeightM: 1.916,
    panels: 0,
    kwp: 0,
    yearlyKwh: 0,
    note: 'A Google nem mért tetőt ehhez a házhoz. A műholdképen a paneleket kézzel lehet lerakni.',
  };
}

async function insights(lat: number, lng: number, key: string) {
  for (const quality of ['HIGH', 'MEDIUM', 'LOW']) {
    const house = await insightsAt(lat, lng, key, quality);
    if (!house.missing && !house.failed) return house;
    if (house.failed) return house;
  }
  return { missing: true as const };
}

export const POST: APIRoute = async ({ request }) => {
  let payload: { address?: string; lat?: number; lng?: number; sample?: boolean } = {};
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'A kérés nem olvasható.' }, 400);
  }

  if (payload.sample) {
    return json(sampleHouse());
  }

  const key = serverKey();
  if (!key) {
    return json({ error: 'A szerverkulcs nincs a helyi .env fájlban. A mintaház addig is megnyitható.' }, 503);
  }

  let lat = Number(payload.lat);
  let lng = Number(payload.lng);
  let address = (payload.address || '').trim();
  const hasPoint = Number.isFinite(lat) && Number.isFinite(lng);
  if (!hasPoint) {
    if (address.length < 3) return json({ error: 'Írj be egy magyar címet, vagy kattints a térképre.' }, 400);
    try {
      const found = await geocode(address, key);
      if (!found) return json({ error: 'Ezt a címet nem találom Magyarországon.' }, 404);
      lat = found.lat;
      lng = found.lng;
      address = found.address;
    } catch {
      return json({ error: 'A címkeresés most nem válaszol.' }, 502);
    }
  }

  try {
    const label = address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    const house = await insights(lat, lng, key);
    if (house.missing) return json(openOnMap(lat, lng, label));
    if (house.failed || !house.body) return json({ error: 'A tetőadat most nem jött meg.' }, 502);
    let outlines = null;
    try {
      outlines = await preciseOutlines(house.body, key);
    } catch {
      outlines = null;
    }
    const plan: HousePlan = planFromInsights(house.body, 'google', label, outlines);
    if (hasPoint) plan.center = { lat, lng };
    if (!plan.segments.length) return json(openOnMap(plan.center.lat, plan.center.lng, label));
    return json(plan);
  } catch {
    return json({ error: 'A tetőadat most nem jött meg.' }, 502);
  }
};
