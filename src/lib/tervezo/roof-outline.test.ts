import assert from 'node:assert/strict';
import test from 'node:test';
import { facetRings, type Meters, type RoofPlane, type RoofRaster } from './roof-outline.ts';

const TAN30 = Math.tan((30 * Math.PI) / 180);

function northUp(width: number, height: number, originEast: number, originNorth: number, step: number, dsm: number[], mask: number[]): RoofRaster {
  return {
    width,
    height,
    dsm,
    mask,
    originEast,
    originNorth,
    stepColEast: step,
    stepColNorth: 0,
    stepRowEast: 0,
    stepRowNorth: -step,
  };
}

function plane(partial: RoofPlane): RoofPlane {
  return partial;
}

function area(ring: Meters[]) {
  let sum = 0;
  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index];
    const next = ring[(index + 1) % ring.length];
    sum += current.east * next.north - next.east * current.north;
  }
  return Math.abs(sum) / 2;
}

function inside(point: Meters, ring: Meters[]) {
  let hit = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const current = ring[index];
    const before = ring[previous];
    const crosses = current.north > point.north !== before.north > point.north;
    if (!crosses) continue;
    const east = ((before.east - current.east) * (point.north - current.north)) / (before.north - current.north) + current.east;
    if (point.east < east) hit = !hit;
  }
  return hit;
}

function near(point: Meters, target: Meters, limit: number) {
  return Math.hypot(point.east - target.east, point.north - target.north) <= limit;
}

test('a flat roof follows the mask instead of a padded frame', () => {
  const width = 20;
  const height = 12;
  const step = 0.5;
  const dsm = Array.from({ length: width * height }, () => 120);
  const mask = dsm.map(() => 1);
  const rings = facetRings(
    northUp(width, height, 0, 0, step, dsm, mask),
    [
      plane({
        east: 4.75,
        north: -2.75,
        height: 120,
        pitchDegrees: 0,
        azimuthDegrees: 180,
        minEast: 0,
        maxEast: 9.5,
        minNorth: -5.5,
        maxNorth: 0,
        groundAreaM2: 60,
      }),
    ],
  );
  const ring = rings[0];
  assert.ok(ring);
  assert.ok(ring.length >= 4 && ring.length <= 8);
  assert.ok(Math.abs(area(ring) - 60) < 4);
  for (const corner of [
    { east: -0.25, north: 0.25 },
    { east: 9.75, north: 0.25 },
    { east: 9.75, north: -5.75 },
    { east: -0.25, north: -5.75 },
  ]) {
    assert.ok(ring.some((point) => near(point, corner, 0.35)), `${corner.east},${corner.north}`);
  }
});

test('a gable splits into the two real slopes, not one shared box', () => {
  const width = 20;
  const height = 12;
  const step = 0.5;
  const ridge = -2.75;
  const dsm = new Array<number>(width * height);
  const mask = new Array<number>(width * height).fill(1);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const north = -row * step;
      const along = Math.abs(north - ridge);
      dsm[row * width + col] = 10 - along * TAN30;
    }
  }
  const heightAt = 10 - 1.5 * TAN30;
  const rings = facetRings(northUp(width, height, 0, 0, step, dsm, mask), [
    plane({
      east: 4.75,
      north: -4.25,
      height: heightAt,
      pitchDegrees: 30,
      azimuthDegrees: 180,
      minEast: 0,
      maxEast: 9.5,
      minNorth: -5.5,
      maxNorth: -3,
      groundAreaM2: 30,
    }),
    plane({
      east: 4.75,
      north: -1.25,
      height: heightAt,
      pitchDegrees: 30,
      azimuthDegrees: 0,
      minEast: 0,
      maxEast: 9.5,
      minNorth: -2.5,
      maxNorth: 0,
      groundAreaM2: 30,
    }),
  ]);
  const south = rings[0];
  const north = rings[1];
  assert.ok(south && north);
  assert.ok(Math.abs(area(south) - 30) < 5);
  assert.ok(Math.abs(area(north) - 30) < 5);
  assert.equal(inside({ east: 4.75, north: -4.25 }, south), true);
  assert.equal(inside({ east: 4.75, north: -1.25 }, south), false);
  assert.equal(inside({ east: 4.75, north: -1.25 }, north), true);
  assert.equal(inside({ east: 4.75, north: -4.25 }, north), false);
  assert.ok(south.length <= 8);
});

test('a rotated gable stays on the real half, which is much smaller than its bounding box', () => {
  const step = 0.25;
  const span = 56;
  const originEast = -7;
  const originNorth = 7;
  const theta = (35 * Math.PI) / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const dsm = new Array<number>(span * span);
  const mask = new Array<number>(span * span).fill(0);
  const toWorld = (u: number, w: number) => ({ east: u * cos - w * sin, north: u * sin + w * cos });
  for (let row = 0; row < span; row += 1) {
    for (let col = 0; col < span; col += 1) {
      const east = originEast + col * step;
      const north = originNorth - row * step;
      const u = east * cos + north * sin;
      const w = -east * sin + north * cos;
      const index = row * span + col;
      if (Math.abs(u) <= 5 && Math.abs(w) <= 3) {
        mask[index] = 1;
        dsm[index] = 12 - Math.abs(w) * TAN30;
      } else {
        dsm[index] = 0;
      }
    }
  }
  const southCenter = toWorld(0, -1.5);
  const northCenter = toWorld(0, 1.5);
  const box = (points: Meters[]) => ({
    minEast: Math.min(...points.map((point) => point.east)),
    maxEast: Math.max(...points.map((point) => point.east)),
    minNorth: Math.min(...points.map((point) => point.north)),
    maxNorth: Math.max(...points.map((point) => point.north)),
  });
  const southCorners = [toWorld(-5, 0), toWorld(5, 0), toWorld(5, -3), toWorld(-5, -3)];
  const northCorners = [toWorld(-5, 0), toWorld(5, 0), toWorld(5, 3), toWorld(-5, 3)];
  const southBox = box(southCorners);
  const northBox = box(northCorners);
  const rings = facetRings(northUp(span, span, originEast, originNorth, step, dsm, mask), [
    plane({
      ...southCenter,
      height: 12 - 1.5 * TAN30,
      pitchDegrees: 30,
      azimuthDegrees: 145,
      ...southBox,
      groundAreaM2: 30,
    }),
    plane({
      ...northCenter,
      height: 12 - 1.5 * TAN30,
      pitchDegrees: 30,
      azimuthDegrees: 325,
      ...northBox,
      groundAreaM2: 30,
    }),
  ]);
  const south = rings[0];
  assert.ok(south);
  const polygon = area(south);
  const frame = (southBox.maxEast - southBox.minEast) * (southBox.maxNorth - southBox.minNorth);
  assert.ok(frame > polygon * 1.8, `frame ${frame} should dwarf the facet ${polygon}`);
  assert.ok(Math.abs(polygon - 30) < 6, `area ${polygon}`);
  assert.equal(inside(southCenter, south), true);
  assert.equal(inside(northCenter, south), false);
  for (const corner of southCorners) assert.ok(south.some((point) => near(point, corner, 0.6)));
});

test('a hip roof keeps each slope inside its own outline', () => {
  const step = 0.25;
  const width = 64;
  const height = 48;
  const originEast = -8;
  const originNorth = 6;
  const dsm = new Array<number>(width * height).fill(0);
  const mask = new Array<number>(width * height).fill(0);
  const stats = [0, 1, 2, 3].map(() => ({ east: 0, north: 0, count: 0, minEast: Infinity, maxEast: -Infinity, minNorth: Infinity, maxNorth: -Infinity }));
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const east = originEast + col * step;
      const north = originNorth - row * step;
      if (Math.abs(east) > 6 || Math.abs(north) > 4) continue;
      const heights = [(north + 4) * TAN30, (4 - north) * TAN30, (6 - east) * TAN30, (east + 6) * TAN30];
      let owner = 0;
      for (let index = 1; index < heights.length; index += 1) if (heights[index] < heights[owner]) owner = index;
      const index = row * width + col;
      mask[index] = 1;
      dsm[index] = heights[owner];
      const bin = stats[owner];
      bin.east += east;
      bin.north += north;
      bin.count += 1;
      bin.minEast = Math.min(bin.minEast, east);
      bin.maxEast = Math.max(bin.maxEast, east);
      bin.minNorth = Math.min(bin.minNorth, north);
      bin.maxNorth = Math.max(bin.maxNorth, north);
    }
  }
  const azimuths = [180, 0, 90, 270];
  const expected = [32, 32, 16, 16];
  const planes = stats.map((bin, index) => {
    const east = bin.east / bin.count;
    const north = bin.north / bin.count;
    const height = Math.min((north + 4) * TAN30, (4 - north) * TAN30, (6 - east) * TAN30, (east + 6) * TAN30);
    return plane({
      east,
      north,
      height,
      pitchDegrees: 30,
      azimuthDegrees: azimuths[index],
      minEast: bin.minEast,
      maxEast: bin.maxEast,
      minNorth: bin.minNorth,
      maxNorth: bin.maxNorth,
      groundAreaM2: expected[index],
    });
  });
  const rings = facetRings(northUp(width, height, originEast, originNorth, step, dsm, mask), planes);
  rings.forEach((ring, index) => {
    assert.ok(ring, `facet ${index}`);
    assert.ok(Math.abs(area(ring) - expected[index]) < 5, `facet ${index} area ${ring ? area(ring) : 0}`);
    assert.equal(inside({ east: planes[index].east, north: planes[index].north }, ring), true);
    assert.ok(ring.length <= 8);
  });
  assert.equal(inside({ east: planes[1].east, north: planes[1].north }, rings[0] as Meters[]), false);
  assert.equal(inside({ east: planes[0].east, north: planes[0].north }, rings[2] as Meters[]), false);
});

test('a chimney hole does not eat the outer edge', () => {
  const width = 16;
  const height = 10;
  const step = 0.5;
  const dsm = Array.from({ length: width * height }, () => 40);
  const mask = dsm.map(() => 1);
  for (let row = 4; row <= 6; row += 1) {
    for (let col = 7; col <= 9; col += 1) dsm[row * width + col] = 42.4;
  }
  const rings = facetRings(
    northUp(width, height, 0, 0, step, dsm, mask),
    [
      plane({
        east: 3.75,
        north: -2.25,
        height: 40,
        pitchDegrees: 1,
        azimuthDegrees: 180,
        minEast: 0,
        maxEast: 7.5,
        minNorth: -4.5,
        maxNorth: 0,
        groundAreaM2: 40,
      }),
    ],
  );
  const ring = rings[0];
  assert.ok(ring);
  assert.ok(Math.abs(area(ring) - 40) < 5);
  assert.equal(inside({ east: 3.75, north: -2.25 }, ring), true);
});
