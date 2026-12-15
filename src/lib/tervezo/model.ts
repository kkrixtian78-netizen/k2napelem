import { outlineFromBounds, rectangleForArea, type LngLat } from './layout';

/** 450 W, kb. 2,17 m². A 1 243 kWh/kWp a PVGIS-SARAH2 értéke Budapest környékén, délen, 35°-on, 14% veszteséggel. */
export const MODULE_WATTS = 450;
export const MODULE_AREA_M2 = 2.17;
export const YIELD_KWH_PER_KWP = 1243;
/** Szegély, kémény és járda: a tetőfelületnek csak egy része rakható tele. */
export const USABLE_ROOF_FACTOR = 0.65;

export type RoofSegment = {
  index: number;
  pitchDegrees: number;
  azimuthDegrees: number;
  facing: string;
  areaM2: number;
  sunshineHours: number;
  panels: number;
  kwp: number;
  yearlyKwh: number;
  center: { lat: number; lng: number } | null;
  groundAreaM2: number;
  outline: LngLat[];
};

export type HousePlan = {
  source: 'google' | 'minta';
  address: string;
  imageryDate: string;
  imageryQuality: string;
  center: { lat: number; lng: number };
  segments: RoofSegment[];
  googlePanels: number;
  panelWatts: number;
  panelWidthM: number;
  panelHeightM: number;
  panels: number;
  kwp: number;
  yearlyKwh: number;
  note: string;
  /** dsm: a körvonal a magassági modellből van. reszben: csak egy részük. keret: a régi téglalap. */
  outlineSource?: 'dsm' | 'reszben' | 'keret';
};

type LatLng = { latitude?: number; longitude?: number };

type RawSegment = {
  pitchDegrees?: number;
  azimuthDegrees?: number;
  planeHeightAtCenterMeters?: number;
  stats?: { areaMeters2?: number; groundAreaMeters2?: number; sunshineQuantiles?: number[] };
  center?: LatLng;
  boundingBox?: { sw?: LatLng; ne?: LatLng };
};

type RawInsights = {
  imageryDate?: { year?: number; month?: number; day?: number } | string;
  imageryQuality?: string;
  center?: LatLng;
  solarPotential?: {
    maxArrayPanelsCount?: number;
    panelCapacityWatts?: number;
    panelHeightMeters?: number;
    panelWidthMeters?: number;
    maxSunshineHoursPerYear?: number;
    roofSegmentStats?: RawSegment[];
  };
};

export function facingLabel(azimuthDegrees: number) {
  const names = ['észak', 'északkelet', 'kelet', 'délkelet', 'dél', 'délnyugat', 'nyugat', 'északnyugat'];
  const turn = ((azimuthDegrees % 360) + 360) % 360;
  return names[Math.round(turn / 45) % 8];
}

const AZIMUTH_YIELD: Array<[number, number]> = [
  [0, 1],
  [20, 0.987],
  [45, 0.938],
  [90, 0.78],
  [135, 0.64],
  [180, 0.503],
];

const PITCH_YIELD: Array<[number, number]> = [
  [0, 0.834],
  [10, 0.908],
  [15, 0.938],
  [25, 0.98],
  [35, 1],
  [45, 0.997],
  [55, 0.97],
  [60, 0.948],
  [90, 0.72],
];

function curve(points: Array<[number, number]>, value: number) {
  if (value <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (value >= last[0]) return last[1];
  for (let index = 1; index < points.length; index += 1) {
    const [right, rightValue] = points[index];
    const [left, leftValue] = points[index - 1];
    if (value <= right) {
      const span = right - left;
      const t = span === 0 ? 0 : (value - left) / span;
      return leftValue + (rightValue - leftValue) * t;
    }
  }
  return last[1];
}

/** Dél, 35° = 1. Kelet és nyugat kb. 0,78, észak kb. 0,50. A PVGIS-SARAH2 budapesti arányai. */
export function roofFactor(azimuthDegrees: number, pitchDegrees: number) {
  const turn = ((azimuthDegrees % 360) + 360) % 360;
  const fromSouth = Math.min(Math.abs(turn - 180), 360 - Math.abs(turn - 180));
  const pitch = Math.min(90, Math.max(0, pitchDegrees));
  return curve(AZIMUTH_YIELD, fromSouth) * curve(PITCH_YIELD, pitch);
}

export function panelsForArea(areaM2: number) {
  if (areaM2 <= 0) return 0;
  return Math.floor((areaM2 * USABLE_ROOF_FACTOR) / MODULE_AREA_M2);
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function point(value: LatLng | undefined) {
  if (typeof value?.latitude !== 'number' || typeof value.longitude !== 'number') return null;
  return { lat: value.latitude, lng: value.longitude };
}

function imageryDate(value: RawInsights['imageryDate']) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  const year = value.year;
  const month = value.month;
  const day = value.day;
  if (!year || !month || !day) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function medianSunshine(quantiles: number[] | undefined) {
  if (!quantiles?.length) return 0;
  return quantiles[Math.floor(quantiles.length / 2)] || 0;
}

function usableRing(ring: LngLat[] | null | undefined) {
  if (!ring || ring.length < 3 || ring.length > 40) return null;
  if (!ring.every((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng) && Math.abs(item.lat) <= 90 && Math.abs(item.lng) <= 180)) return null;
  return ring;
}

export function planFromInsights(
  raw: RawInsights,
  source: HousePlan['source'],
  address: string,
  outlines?: Array<LngLat[] | null> | null,
): HousePlan {
  const potential = raw.solarPotential || {};
  let preciseCount = 0;
  const segments = (potential.roofSegmentStats || []).map((segment, index) => {
    const pitch = segment.pitchDegrees || 0;
    const azimuth = segment.azimuthDegrees || 0;
    const area = segment.stats?.areaMeters2 || 0;
    const ground = segment.stats?.groundAreaMeters2 || area * Math.cos((pitch * Math.PI) / 180);
    const sw = point(segment.boundingBox?.sw);
    const ne = point(segment.boundingBox?.ne);
    const box = sw && ne && Math.abs(ne.lat - sw.lat) > 1e-7 && Math.abs(ne.lng - sw.lng) > 1e-7 ? outlineFromBounds(sw, ne) : [];
    const centerPoint = point(segment.center);
    const fallback = box.length >= 3 ? box : centerPoint ? rectangleForArea(centerPoint, azimuth, Math.max(ground, 1)) : [];
    const precise = usableRing(outlines?.[index]);
    if (precise) preciseCount += 1;
    const outline = precise || fallback;
    const panels = panelsForArea(area);
    const kwp = (panels * MODULE_WATTS) / 1000;
    const yearlyKwh = Math.round(kwp * YIELD_KWH_PER_KWP * roofFactor(azimuth, pitch));
    return {
      index,
      pitchDegrees: round1(pitch),
      azimuthDegrees: round1(azimuth),
      facing: facingLabel(azimuth),
      areaM2: round1(area),
      sunshineHours: Math.round(medianSunshine(segment.stats?.sunshineQuantiles)),
      panels,
      kwp: round1(kwp),
      yearlyKwh,
      center: centerPoint,
      groundAreaM2: round1(ground),
      outline,
    };
  });
  segments.sort((left, right) => right.yearlyKwh - left.yearlyKwh);
  const panels = segments.reduce((sum, segment) => sum + segment.panels, 0);
  const kwp = round1(segments.reduce((sum, segment) => sum + segment.kwp, 0));
  const yearlyKwh = segments.reduce((sum, segment) => sum + segment.yearlyKwh, 0);
  const center = point(raw.center) || segments.find((segment) => segment.center)?.center || { lat: 47.647, lng: 19.148 };
  const outlineSource = preciseCount === 0 ? 'keret' : preciseCount === segments.length ? 'dsm' : 'reszben';
  return {
    source,
    address,
    imageryDate: imageryDate(raw.imageryDate),
    imageryQuality: raw.imageryQuality || '',
    center,
    segments,
    googlePanels: potential.maxArrayPanelsCount || 0,
    panelWatts: potential.panelCapacityWatts || MODULE_WATTS,
    panelWidthM: potential.panelWidthMeters || 0,
    panelHeightM: potential.panelHeightMeters || 0,
    panels,
    kwp,
    yearlyKwh,
    outlineSource,
    note:
      outlineSource === 'dsm'
        ? 'A tetőél a Google magassági modelljéből van, a tényleges szélére igazítva. A sarkok húzhatók, a panelek a kiválasztott katalógusmodul méretével kerülnek rá.'
        : outlineSource === 'reszben'
          ? 'A tetőél egy része a magassági modellből van, a többi a Google kerete. A sarkok húzhatók, a panelek a kiválasztott katalógusmodul méretével kerülnek rá.'
          : 'A tetőfelület a Google kerete. A sarkok húzhatók, a panelek a kiválasztott katalógusmodul méretével kerülnek rá.',
  };
}

export function sampleHouse(): HousePlan {
  return planFromInsights(
    {
      imageryDate: '2024-06-12',
      imageryQuality: 'HIGH',
      center: { latitude: 47.6472, longitude: 19.1478 },
      solarPotential: {
        maxArrayPanelsCount: 18,
        panelCapacityWatts: 400,
        panelHeightMeters: 1.879,
        panelWidthMeters: 1.045,
        maxSunshineHoursPerYear: 1650,
        roofSegmentStats: [
          {
            pitchDegrees: 35,
            azimuthDegrees: 178,
            stats: { areaMeters2: 48, groundAreaMeters2: 40, sunshineQuantiles: [900, 1400, 1550, 1600, 1640, 1660, 1680, 1700, 1720, 1740, 1800] },
            center: { latitude: 47.647182, longitude: 19.1478 },
            boundingBox: {
              sw: { latitude: 47.647164, longitude: 19.147733 },
              ne: { latitude: 47.6472, longitude: 19.147867 },
            },
          },
          {
            pitchDegrees: 35,
            azimuthDegrees: 358,
            stats: { areaMeters2: 46, groundAreaMeters2: 38, sunshineQuantiles: [200, 400, 500, 560, 600, 640, 680, 720, 760, 800, 900] },
            center: { latitude: 47.647218, longitude: 19.1478 },
            boundingBox: {
              sw: { latitude: 47.6472, longitude: 19.147733 },
              ne: { latitude: 47.647236, longitude: 19.147867 },
            },
          },
        ],
      },
    },
    'minta',
    'Mintaház, Pócsmegyer környéke',
  );
}
