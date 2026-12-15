export type PlanPoint = { lat: number; lng: number };

export type PlanSurface = {
  facing: string;
  pitch: number;
  azimuth: number;
  outline: PlanPoint[];
  panels: PlanPoint[][];
  dc: PlanPoint[] | null;
  kwp: number;
};

export type PlanSnapshot = {
  address: string;
  moduleId: string;
  moduleName: string;
  portrait: boolean;
  setbackM: number;
  inverterId: string;
  storageId: string;
  panelCount: number;
  kwp: number;
  center: PlanPoint | null;
  surfaces: PlanSurface[];
  gear: {
    meter: PlanPoint | null;
    connection: PlanPoint | null;
    inverter: PlanPoint | null;
    storage: PlanPoint | null;
  };
  ac: PlanPoint[] | null;
  /** Minden sztring saját DC útja. Az első pont az indulás, az utolsó az inverter. */
  dcStrings?: PlanPoint[][];
  /** A dcStrings azonos sorszámú sztringje melyik inverterhez kötődik. */
  dcInverterIndex?: number[];
  inverters?: Array<PlanPoint & { catalogId: string }>;
  storages?: Array<PlanPoint & { catalogId: string }>;
};

function point(value: unknown): PlanPoint | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as { lat?: unknown; lng?: unknown };
  const lat = Number(row.lat);
  const lng = Number(row.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

function path(value: unknown, min: number, maxPoints: number): PlanPoint[] | null {
  if (!Array.isArray(value)) return null;
  const points: PlanPoint[] = [];
  for (const item of value.slice(0, maxPoints)) {
    const next = point(item);
    if (next) points.push(next);
  }
  if (points.length < min) return null;
  return points;
}

/** A böngészőből jövő tervet a mentés előtt erre a formára szűkíti. */
export function readPlan(value: unknown): PlanSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<PlanSnapshot>;
  if (!Array.isArray(raw.surfaces)) return null;
  const surfaces: PlanSurface[] = [];
  for (const item of raw.surfaces.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Partial<PlanSurface>;
    const outline = path(row.outline, 3, 40);
    if (!outline) continue;
    const panels: PlanPoint[][] = [];
    if (Array.isArray(row.panels)) {
      for (const corners of row.panels.slice(0, 200)) {
        const panel = path(corners, 3, 8);
        if (panel) panels.push(panel);
      }
    }
    const pitch = Number(row.pitch);
    const azimuth = Number(row.azimuth);
    const kwp = Number(row.kwp);
    surfaces.push({
      facing: String(row.facing || '').slice(0, 40),
      pitch: Number.isFinite(pitch) ? Math.min(90, Math.max(0, pitch)) : 30,
      azimuth: Number.isFinite(azimuth) ? ((azimuth % 360) + 360) % 360 : 180,
      outline,
      panels,
      dc: path(row.dc, 2, 40),
      kwp: Number.isFinite(kwp) && kwp > 0 ? Math.min(500, kwp) : 0,
    });
  }
  if (!surfaces.length) return null;
  const gearRaw = raw.gear && typeof raw.gear === 'object' ? raw.gear : {};
  const dcStrings = readDcStrings(raw, surfaces);
  const panelCount = surfaces.reduce((sum, surface) => sum + surface.panels.length, 0);
  const kwp = surfaces.reduce((sum, surface) => sum + surface.kwp, 0);
  return {
    address: String(raw.address || '').slice(0, 200),
    moduleId: String(raw.moduleId || '').slice(0, 80),
    moduleName: String(raw.moduleName || '').slice(0, 160),
    portrait: raw.portrait !== false,
    setbackM: Number.isFinite(Number(raw.setbackM)) ? Math.min(5, Math.max(0, Number(raw.setbackM))) : 0.3,
    inverterId: String(raw.inverterId || '').slice(0, 80),
    storageId: String(raw.storageId || '').slice(0, 80),
    panelCount,
    kwp: Math.round(kwp * 10) / 10,
    center: point(raw.center),
    surfaces,
    gear: {
      meter: point((gearRaw as PlanSnapshot['gear']).meter),
      connection: point((gearRaw as PlanSnapshot['gear']).connection),
      inverter: point((gearRaw as PlanSnapshot['gear']).inverter),
      storage: point((gearRaw as PlanSnapshot['gear']).storage),
    },
    ac: path(raw.ac, 2, 40),
    dcStrings,
    dcInverterIndex: indexList(raw.dcInverterIndex, dcStrings.length),
    inverters: gearUnits(raw.inverters),
    storages: gearUnits(raw.storages),
  };
}

function gearUnits(value: unknown) {
  if (!Array.isArray(value)) return [];
  const units: Array<PlanPoint & { catalogId: string }> = [];
  for (const item of value.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const row = item as { catalogId?: unknown };
    const at = point(row);
    const catalogId = String(row.catalogId || '').slice(0, 80);
    if (!at || !catalogId) continue;
    units.push({ catalogId, lat: at.lat, lng: at.lng });
  }
  return units;
}

function indexList(value: unknown, length: number) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, length).map((item) => {
    const index = Number(item);
    return Number.isInteger(index) && index >= 0 && index < 8 ? index : -1;
  });
}

function readDcStrings(raw: Partial<PlanSnapshot>, surfaces: PlanSurface[]) {
  const direct = raw.dcStrings;
  const source = Array.isArray(direct) && direct.length ? direct : surfaces.map((surface) => surface.dc);
  const strings: PlanPoint[][] = [];
  for (const item of source.slice(0, 12)) {
    const route = path(item, 2, 40);
    if (route) strings.push(route);
  }
  return strings;
}
