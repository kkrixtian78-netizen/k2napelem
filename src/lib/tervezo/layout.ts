export type LngLat = { lat: number; lng: number };

export type LayoutCell = {
  i: number;
  j: number;
  lat: number;
  lng: number;
  corners: LngLat[];
};

const GAP_M = 0.02;
const MAX_CELLS = 400;

function rad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function metersPerDegLng(lat: number) {
  return 111320 * Math.cos(rad(lat));
}

export function centroid(outline: LngLat[]): LngLat {
  const count = outline.length || 1;
  return {
    lat: outline.reduce((sum, point) => sum + point.lat, 0) / count,
    lng: outline.reduce((sum, point) => sum + point.lng, 0) / count,
  };
}

function toEnu(point: LngLat, origin: LngLat) {
  return {
    east: (point.lng - origin.lng) * metersPerDegLng(origin.lat),
    north: (point.lat - origin.lat) * 111320,
  };
}

/** x a párkány mentén, y a lejtőn felfelé, méterben. */
export function toLocal(point: LngLat, origin: LngLat, azimuthDeg: number) {
  const east = (point.lng - origin.lng) * metersPerDegLng(origin.lat);
  const north = (point.lat - origin.lat) * 111320;
  const eave = rad(azimuthDeg + 90);
  const up = rad(azimuthDeg + 180);
  return {
    x: east * Math.sin(eave) + north * Math.cos(eave),
    y: east * Math.sin(up) + north * Math.cos(up),
  };
}

export function fromLocal(x: number, y: number, origin: LngLat, azimuthDeg: number): LngLat {
  const eave = rad(azimuthDeg + 90);
  const up = rad(azimuthDeg + 180);
  const east = x * Math.sin(eave) + y * Math.sin(up);
  const north = x * Math.cos(eave) + y * Math.cos(up);
  return {
    lat: origin.lat + north / 111320,
    lng: origin.lng + east / metersPerDegLng(origin.lat),
  };
}

export function outlineFromBounds(sw: LngLat, ne: LngLat): LngLat[] {
  return [
    { lat: sw.lat, lng: sw.lng },
    { lat: sw.lat, lng: ne.lng },
    { lat: ne.lat, lng: ne.lng },
    { lat: ne.lat, lng: sw.lng },
  ];
}

/** Álló téglalap: a hosszabb oldal a párkány, a rövidebb a lejtő vízszintes vetülete. */
export function rectangleForArea(center: LngLat, azimuthDeg: number, groundAreaM2: number): LngLat[] {
  const area = Math.max(groundAreaM2, 4);
  const across = Math.sqrt(area * 1.6);
  const along = area / across;
  const origin = center;
  const corners = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  return corners.map(([sx, sy]) => fromLocal(sx * across, sy * along, origin, azimuthDeg));
}

/** Napelemes kábelpótlék: hajlítás, két vég bekötése, és a térképen nem látszó függőleges szakasz. */
export const CABLE_ALLOWANCE = {
  slack: 1.1,
  endsM: 1,
  verticalDcM: 4,
  verticalAcM: 2,
  pairOffsetM: 0.18,
};

/** A DC vége az inverter. Az új rajz hozzáfűzi, a meglévő út utolsó pontját odateszi. */
export function anchorPathEnd(points: LngLat[], end: LngLat | null, mode: 'append' | 'move'): LngLat[] | null {
  const path = points
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng))
    .map((point) => ({ lat: point.lat, lng: point.lng }));
  if (!end) return path.length >= 2 ? path : null;
  if (mode === 'append' || path.length < 2) path.push({ lat: end.lat, lng: end.lng });
  else path[path.length - 1] = { lat: end.lat, lng: end.lng };
  return path.length >= 2 ? path : null;
}

/** Térképi hossz + függőleges szakasz + bekötés, majd 10% hajlítás. */
export function installedCableM(horizontalM: number, verticalM: number) {
  if (horizontalM <= 0) return 0;
  return Math.round((horizontalM + verticalM + CABLE_ALLOWANCE.endsM) * CABLE_ALLOWANCE.slack * 10) / 10;
}

/** A nyomvonal mellé tett párhuzamos szál, méterben. A DC+ és a DC− így egy úton marad. */
export function offsetPath(points: LngLat[], meters: number): LngLat[] {
  if (points.length < 2 || meters === 0) return points.map((point) => ({ lat: point.lat, lng: point.lng }));
  return points.map((point, index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const east = (after.lng - before.lng) * metersPerDegLng(point.lat);
    const north = (after.lat - before.lat) * 111320;
    const length = Math.hypot(east, north) || 1;
    const sideEast = (-north / length) * meters;
    const sideNorth = (east / length) * meters;
    return {
      lat: point.lat + sideNorth / 111320,
      lng: point.lng + sideEast / metersPerDegLng(point.lat),
    };
  });
}

export function pathLengthM(points: LngLat[]) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const origin = points[index - 1];
    const next = points[index];
    const east = (next.lng - origin.lng) * metersPerDegLng(origin.lat);
    const north = (next.lat - origin.lat) * 111320;
    total += Math.hypot(east, north);
  }
  return Math.round(total * 10) / 10;
}

export function polygonAreaM2(outline: LngLat[]) {
  if (outline.length < 3) return 0;
  const origin = centroid(outline);
  const points = outline.map((point) => toEnu(point, origin));
  let sum = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    sum += current.east * next.north - next.east * current.north;
  }
  return Math.round((Math.abs(sum) / 2) * 10) / 10;
}

function pointInPolygon(point: LngLat, outline: LngLat[]) {
  let inside = false;
  for (let index = 0, previous = outline.length - 1; index < outline.length; previous = index, index += 1) {
    const current = outline[index];
    const before = outline[previous];
    const crosses = current.lat > point.lat !== before.lat > point.lat;
    if (!crosses) continue;
    const x = ((before.lng - current.lng) * (point.lat - current.lat)) / (before.lat - current.lat) + current.lng;
    if (point.lng < x) inside = !inside;
  }
  return inside;
}

function distanceToOutlineM(point: LngLat, outline: LngLat[]) {
  const origin = centroid(outline);
  const here = toEnu(point, origin);
  let best = Infinity;
  for (let index = 0; index < outline.length; index += 1) {
    const start = toEnu(outline[index], origin);
    const end = toEnu(outline[(index + 1) % outline.length], origin);
    const dx = end.east - start.east;
    const dy = end.north - start.north;
    const length = dx * dx + dy * dy;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((here.east - start.east) * dx + (here.north - start.north) * dy) / length));
    best = Math.min(best, Math.hypot(here.east - (start.east + t * dx), here.north - (start.north + t * dy)));
  }
  return best;
}

function fits(corners: LngLat[], outline: LngLat[], setbackM: number) {
  return corners.every((corner) => pointInPolygon(corner, outline) && distanceToOutlineM(corner, outline) + 0.01 >= setbackM);
}

export function fillFacet(input: {
  outline: LngLat[];
  azimuthDeg: number;
  pitchDeg: number;
  lengthM: number;
  widthM: number;
  portrait: boolean;
  setbackM: number;
}): LayoutCell[] {
  const outline = input.outline;
  if (outline.length < 3 || input.lengthM <= 0 || input.widthM <= 0) return [];
  const origin = centroid(outline);
  const across = input.portrait ? input.widthM : input.lengthM;
  const alongSlope = input.portrait ? input.lengthM : input.widthM;
  const along = Math.max(0.4, alongSlope * Math.cos(rad(Math.min(70, Math.max(0, input.pitchDeg)))));
  const local = outline.map((point) => toLocal(point, origin, input.azimuthDeg));
  const setback = Math.max(0, input.setbackM);
  const minX = Math.min(...local.map((point) => point.x)) + setback;
  const maxX = Math.max(...local.map((point) => point.x)) - setback;
  const minY = Math.min(...local.map((point) => point.y)) + setback;
  const maxY = Math.max(...local.map((point) => point.y)) - setback;
  const stepX = across + GAP_M;
  const stepY = along + GAP_M;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  if (spanX < across || spanY < along) return [];
  const cols = Math.floor((spanX - across) / stepX) + 1;
  const rows = Math.floor((spanY - along) / stepY) + 1;
  if (cols < 1 || rows < 1 || cols > 80 || rows > 80) return [];
  const usedX = cols * stepX - GAP_M;
  const usedY = rows * stepY - GAP_M;
  const x0 = minX + (spanX - usedX) / 2;
  const y0 = minY + (spanY - usedY) / 2;
  const cells: LayoutCell[] = [];
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const x = x0 + across / 2 + i * stepX;
      const y = y0 + along / 2 + j * stepY;
      const corners = [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ].map(([sx, sy]) => fromLocal(x + sx * across, y + sy * along, origin, input.azimuthDeg));
      if (!fits(corners, outline, setback)) continue;
      const center = fromLocal(x, y, origin, input.azimuthDeg);
      cells.push({ i, j, lat: center.lat, lng: center.lng, corners });
      if (cells.length >= MAX_CELLS) return cells;
    }
  }
  return cells;
}
