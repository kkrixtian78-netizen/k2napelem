import { fromArrayBuffer, type GeoTIFFImage } from 'geotiff';
import { toProj4 } from 'geotiff-geokeys-to-proj4';
import proj4 from 'proj4';
import type { LngLat } from './layout';
import { facetRings, type Meters, type RoofPlane, type RoofRaster } from './roof-outline';

type LatLng = { latitude?: number; longitude?: number };

type RawSegment = {
  pitchDegrees?: number;
  azimuthDegrees?: number;
  planeHeightAtCenterMeters?: number;
  stats?: { areaMeters2?: number; groundAreaMeters2?: number };
  center?: LatLng;
  boundingBox?: { sw?: LatLng; ne?: LatLng };
};

export type SolarInsights = {
  imageryQuality?: string;
  center?: LatLng;
  solarPotential?: { roofSegmentStats?: RawSegment[] };
};

type Grid = {
  width: number;
  height: number;
  values: Float32Array;
  originEast: number;
  originNorth: number;
  stepColEast: number;
  stepColNorth: number;
  stepRowEast: number;
  stepRowNorth: number;
  toLngLat: (east: number, north: number) => LngLat;
  toMeters: (point: LngLat) => Meters;
};

function finitePoint(value: LatLng | undefined): LngLat | null {
  if (typeof value?.latitude !== 'number' || typeof value?.longitude !== 'number') return null;
  if (!Number.isFinite(value.latitude) || !Number.isFinite(value.longitude)) return null;
  return { lat: value.latitude, lng: value.longitude };
}

function distanceM(left: LngLat, right: LngLat) {
  const north = (left.lat - right.lat) * 111320;
  const east = (left.lng - right.lng) * 111320 * Math.cos((left.lat * Math.PI) / 180);
  return Math.hypot(east, north);
}

function buildingCenter(raw: SolarInsights): LngLat | null {
  return finitePoint(raw.center) || finitePoint(raw.solarPotential?.roofSegmentStats?.[0]?.center);
}

function radiusMeters(raw: SolarInsights, center: LngLat) {
  let radius = 18;
  for (const segment of raw.solarPotential?.roofSegmentStats || []) {
    for (const corner of [finitePoint(segment.boundingBox?.sw), finitePoint(segment.boundingBox?.ne), finitePoint(segment.center)]) {
      if (!corner) continue;
      radius = Math.max(radius, distanceM(center, corner));
    }
  }
  return Math.min(80, Math.max(20, Math.ceil(radius + 8)));
}

async function layerUrls(center: LngLat, radius: number, pixel: number, quality: string, key: string) {
  const url = new URL('https://solar.googleapis.com/v1/dataLayers:get');
  url.searchParams.set('location.latitude', center.lat.toFixed(6));
  url.searchParams.set('location.longitude', center.lng.toFixed(6));
  url.searchParams.set('radiusMeters', String(radius));
  url.searchParams.set('view', 'IMAGERY_LAYERS');
  url.searchParams.set('requiredQuality', quality);
  url.searchParams.set('pixelSizeMeters', String(pixel));
  url.searchParams.set('key', key);
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) return null;
  const body = (await response.json()) as { dsmUrl?: string; maskUrl?: string };
  if (!body.dsmUrl || !body.maskUrl) return null;
  return { dsmUrl: body.dsmUrl, maskUrl: body.maskUrl };
}

async function download(url: string, key: string) {
  const joiner = url.includes('?') ? '&' : '?';
  const response = await fetch(`${url}${joiner}key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error('tiff');
  return response.arrayBuffer();
}

function affine(image: GeoTIFFImage) {
  const transform = image.fileDirectory.getValue('ModelTransformation');
  const tie = image.fileDirectory.getValue('ModelTiepoint');
  const width = image.getWidth();
  const height = image.getHeight();
  const area = image.pixelIsArea() ? 0.5 : 0;
  if (Array.isArray(transform) && transform.length >= 8) {
    const [a, b, , d, e, f, , h] = transform as number[];
    return {
      originEast: d + a * area + b * area,
      originNorth: h + e * area + f * area,
      stepColEast: a,
      stepColNorth: e,
      stepRowEast: b,
      stepRowNorth: f,
      width,
      height,
    };
  }
  const origin = image.getOrigin();
  const resolution = image.getResolution();
  const tieCol = Array.isArray(tie) ? Number(tie[0]) || 0 : 0;
  const tieRow = Array.isArray(tie) ? Number(tie[1]) || 0 : 0;
  const stepColEast = resolution[0];
  const stepRowNorth = resolution[1];
  const cornerEast = origin[0] - tieCol * stepColEast;
  const cornerNorth = origin[1] - tieRow * stepRowNorth;
  return {
    originEast: cornerEast + area * stepColEast,
    originNorth: cornerNorth + area * stepRowNorth,
    stepColEast,
    stepColNorth: 0,
    stepRowEast: 0,
    stepRowNorth,
    width,
    height,
  };
}

function unpack(values: ArrayLike<number>, width: number, height: number) {
  const count = width * height;
  const out = new Float32Array(count);
  if (values.length === count) {
    for (let index = 0; index < count; index += 1) out[index] = values[index];
    return out;
  }
  if (values.length * 8 >= count) {
    for (let index = 0; index < count; index += 1) {
      const byte = values[index >> 3];
      const bit = 7 - (index & 7);
      out[index] = (byte >> bit) & 1;
    }
    return out;
  }
  throw new Error('raster');
}

async function readGrid(buffer: ArrayBuffer, nodataFallback: number): Promise<Grid> {
  const tiff = await fromArrayBuffer(buffer);
  const image = await tiff.getImage();
  const rasters = await image.readRasters();
  const band = rasters[0];
  if (!band) throw new Error('raster');
  const geometry = affine(image);
  const values = unpack(band, geometry.width, geometry.height);
  const nodata = image.getGDALNoData();
  if (nodata != null) {
    for (let index = 0; index < values.length; index += 1) {
      if (values[index] === nodata || values[index] <= nodataFallback) values[index] = Number.NaN;
    }
  } else {
    for (let index = 0; index < values.length; index += 1) {
      if (values[index] <= nodataFallback) values[index] = Number.NaN;
    }
  }
  const geo = toProj4(image.getGeoKeys() || {});
  if (!geo.proj4) throw new Error('crs');
  const scaleX = geo.isGCS ? 1 : geo.conversionParameters?.x || 1;
  const scaleY = geo.isGCS ? 1 : geo.conversionParameters?.y || 1;
  const crs = {
    originEast: geometry.originEast * scaleX,
    originNorth: geometry.originNorth * scaleY,
    stepColEast: geometry.stepColEast * scaleX,
    stepColNorth: geometry.stepColNorth * scaleY,
    stepRowEast: geometry.stepRowEast * scaleX,
    stepRowNorth: geometry.stepRowNorth * scaleY,
  };
  if (geo.isGCS) {
    const forward = proj4(geo.proj4, 'WGS84');
    const origin = forward.forward([crs.originEast, crs.originNorth], true);
    const originLng = origin[0];
    const originLat = origin[1];
    const eastScale = 111320 * Math.cos((originLat * Math.PI) / 180);
    const toMeters = (lng: number, lat: number): Meters => ({ east: (lng - originLng) * eastScale, north: (lat - originLat) * 111320 });
    const corner = toMeters(originLng, originLat);
    const colEnd = forward.forward([crs.originEast + crs.stepColEast, crs.originNorth + crs.stepColNorth], true);
    const rowEnd = forward.forward([crs.originEast + crs.stepRowEast, crs.originNorth + crs.stepRowNorth], true);
    const col = toMeters(colEnd[0], colEnd[1]);
    const row = toMeters(rowEnd[0], rowEnd[1]);
    return {
      width: geometry.width,
      height: geometry.height,
      values,
      originEast: corner.east,
      originNorth: corner.north,
      stepColEast: col.east - corner.east,
      stepColNorth: col.north - corner.north,
      stepRowEast: row.east - corner.east,
      stepRowNorth: row.north - corner.north,
      toLngLat: (east, north) => ({ lng: originLng + east / eastScale, lat: originLat + north / 111320 }),
      toMeters: (point) => toMeters(point.lng, point.lat),
    };
  }
  const forward = proj4(geo.proj4, 'WGS84');
  return {
    width: geometry.width,
    height: geometry.height,
    values,
    originEast: crs.originEast,
    originNorth: crs.originNorth,
    stepColEast: crs.stepColEast,
    stepColNorth: crs.stepColNorth,
    stepRowEast: crs.stepRowEast,
    stepRowNorth: crs.stepRowNorth,
    toLngLat: (east, north) => {
      const [lng, lat] = forward.forward([east, north], true);
      return { lat, lng };
    },
    toMeters: (point) => {
      const [east, north] = forward.inverse([point.lng, point.lat], true);
      return { east, north };
    },
  };
}

function maskOnto(dsm: Grid, mask: Grid) {
  const out = new Uint8Array(dsm.width * dsm.height);
  const same =
    dsm.width === mask.width &&
    dsm.height === mask.height &&
    Math.abs(dsm.originEast - mask.originEast) < 0.05 &&
    Math.abs(dsm.originNorth - mask.originNorth) < 0.05 &&
    Math.abs(dsm.stepColEast - mask.stepColEast) < 0.01 &&
    Math.abs(dsm.stepColNorth - mask.stepColNorth) < 0.01 &&
    Math.abs(dsm.stepRowEast - mask.stepRowEast) < 0.01 &&
    Math.abs(dsm.stepRowNorth - mask.stepRowNorth) < 0.01;
  if (same) {
    for (let index = 0; index < out.length; index += 1) out[index] = mask.values[index] > 0 ? 1 : 0;
    return out;
  }
  const det = mask.stepColEast * mask.stepRowNorth - mask.stepRowEast * mask.stepColNorth;
  for (let row = 0; row < dsm.height; row += 1) {
    for (let col = 0; col < dsm.width; col += 1) {
      const east = dsm.originEast + col * dsm.stepColEast + row * dsm.stepRowEast;
      const north = dsm.originNorth + col * dsm.stepColNorth + row * dsm.stepRowNorth;
      const dEast = east - mask.originEast;
      const dNorth = north - mask.originNorth;
      const maskCol = Math.round((mask.stepRowNorth * dEast - mask.stepRowEast * dNorth) / det);
      const maskRow = Math.round((mask.stepColEast * dNorth - mask.stepColNorth * dEast) / det);
      if (maskCol < 0 || maskRow < 0 || maskCol >= mask.width || maskRow >= mask.height) continue;
      out[row * dsm.width + col] = mask.values[maskRow * mask.width + maskCol] > 0 ? 1 : 0;
    }
  }
  return out;
}

function sampleHeight(grid: Grid, point: Meters) {
  const det = grid.stepColEast * grid.stepRowNorth - grid.stepRowEast * grid.stepColNorth;
  if (Math.abs(det) < 1e-8) return null;
  const dEast = point.east - grid.originEast;
  const dNorth = point.north - grid.originNorth;
  const col = Math.round((grid.stepRowNorth * dEast - grid.stepRowEast * dNorth) / det);
  const row = Math.round((grid.stepColEast * dNorth - grid.stepColNorth * dEast) / det);
  const samples: number[] = [];
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      const nextCol = col + dx;
      const nextRow = row + dy;
      if (nextCol < 0 || nextRow < 0 || nextCol >= grid.width || nextRow >= grid.height) continue;
      const value = grid.values[nextRow * grid.width + nextCol];
      if (Number.isFinite(value) && value > -500) samples.push(value);
    }
  }
  if (!samples.length) return null;
  samples.sort((left, right) => left - right);
  return samples[Math.floor(samples.length / 2)];
}

function segmentPlane(segment: RawSegment, grid: Grid): RoofPlane | null {
  const center = finitePoint(segment.center);
  if (!center) return null;
  const meters = grid.toMeters(center);
  const sw = finitePoint(segment.boundingBox?.sw);
  const ne = finitePoint(segment.boundingBox?.ne);
  const corners = [sw, ne, sw && ne ? { lat: sw.lat, lng: ne.lng } : null, sw && ne ? { lat: ne.lat, lng: sw.lng } : null].filter(
    (point): point is LngLat => Boolean(point),
  );
  const projected = corners.length >= 3 ? corners.map((point) => grid.toMeters(point)) : [meters];
  let minEast = Math.min(...projected.map((point) => point.east));
  let maxEast = Math.max(...projected.map((point) => point.east));
  let minNorth = Math.min(...projected.map((point) => point.north));
  let maxNorth = Math.max(...projected.map((point) => point.north));
  if (maxEast - minEast < 0.5 || maxNorth - minNorth < 0.5) {
    const reach = Math.max(3, Math.sqrt(segment.stats?.groundAreaMeters2 || segment.stats?.areaMeters2 || 16));
    minEast = meters.east - reach;
    maxEast = meters.east + reach;
    minNorth = meters.north - reach;
    maxNorth = meters.north + reach;
  }
  const height = segment.planeHeightAtCenterMeters ?? sampleHeight(grid, meters);
  if (height == null || !Number.isFinite(height)) return null;
  const pitch = segment.pitchDegrees || 0;
  const ground = segment.stats?.groundAreaMeters2 || (segment.stats?.areaMeters2 || 0) * Math.cos((pitch * Math.PI) / 180);
  return {
    east: meters.east,
    north: meters.north,
    height,
    pitchDegrees: pitch,
    azimuthDegrees: segment.azimuthDegrees || 0,
    minEast,
    maxEast,
    minNorth,
    maxNorth,
    groundAreaM2: ground,
  };
}

async function outlinesAt(raw: SolarInsights, key: string) {
  const center = buildingCenter(raw);
  const segments = raw.solarPotential?.roofSegmentStats || [];
  if (!center || !segments.length) return null;
  const radius = radiusMeters(raw, center);
  const pixel = radius <= 50 ? 0.1 : 0.25;
  const qualities = [raw.imageryQuality, 'LOW'].filter((quality, index, all): quality is string => {
    return Boolean(quality) && all.indexOf(quality) === index;
  });
  let urls: { dsmUrl: string; maskUrl: string } | null = null;
  for (const quality of qualities.length ? qualities : ['LOW']) {
    urls = await layerUrls(center, radius, pixel, quality, key);
    if (urls) break;
  }
  if (!urls && pixel !== 0.25) urls = await layerUrls(center, radius, 0.25, 'LOW', key);
  if (!urls) return null;
  const [dsmBuffer, maskBuffer] = await Promise.all([download(urls.dsmUrl, key), download(urls.maskUrl, key)]);
  const dsm = await readGrid(dsmBuffer, -9998);
  const maskGrid = await readGrid(maskBuffer, -0.5);
  if (dsm.width * dsm.height > 2_500_000) return null;
  const raster: RoofRaster = {
    width: dsm.width,
    height: dsm.height,
    dsm: dsm.values,
    mask: maskOnto(dsm, maskGrid),
    originEast: dsm.originEast,
    originNorth: dsm.originNorth,
    stepColEast: dsm.stepColEast,
    stepColNorth: dsm.stepColNorth,
    stepRowEast: dsm.stepRowEast,
    stepRowNorth: dsm.stepRowNorth,
  };
  const planes = segments.map((segment) => segmentPlane(segment, dsm));
  const ready = planes.flatMap((plane, index) => (plane ? [{ plane, index }] : []));
  const rings = facetRings(
    raster,
    ready.map((item) => item.plane),
  );
  const outlines: Array<LngLat[] | null> = segments.map(() => null);
  ready.forEach((item, ringIndex) => {
    const ring = rings[ringIndex];
    if (!ring) return;
    outlines[item.index] = ring.map((point) => dsm.toLngLat(point.east, point.north));
  });
  return outlines.some((ring) => ring && ring.length >= 3) ? outlines : null;
}

/** Null, ha a magassági kép nem jön meg: akkor a tengelyre igazított keret marad. */
export async function preciseOutlines(raw: SolarInsights, apiKey: string): Promise<Array<LngLat[] | null> | null> {
  try {
    return await outlinesAt(raw, apiKey);
  } catch {
    return null;
  }
}
