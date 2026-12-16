/** A tetőfelület körvonala a magassági raszterből.
 * A buildingInsights csak tengelyre igazított téglalapot ad. Itt minden pixelt ahhoz a tető-
 * síkhoz rendelünk, amelynek a magassága, a dőlése és az iránya illeszkedik, majd a folt
 * külső élét egyszerűsítjük. A sík a Google középpontja, dőlése, iránya és a középponti
 * magassága: a lejtés irányában a magasság méterenként tan(dőlés) métert csökken.
 */

export type Meters = { east: number; north: number };

export type RoofPlane = {
  east: number;
  north: number;
  height: number;
  pitchDegrees: number;
  azimuthDegrees: number;
  minEast: number;
  maxEast: number;
  minNorth: number;
  maxNorth: number;
  groundAreaM2: number;
};

/** A (0, 0) pixel közepe az origó. A lépés lehet ferde, ha a raszter nem északra áll. */
export type RoofRaster = {
  width: number;
  height: number;
  dsm: ArrayLike<number>;
  mask: ArrayLike<number>;
  originEast: number;
  originNorth: number;
  stepColEast: number;
  stepColNorth: number;
  stepRowEast: number;
  stepRowNorth: number;
};

type Tolerance = { height: number; slope: number; aspect: number };

type Prepared = RoofPlane & { sin: number; cos: number; tan: number; flat: boolean };

const STRICT: Tolerance = { height: 0.5, slope: 18, aspect: 34 };
const LOOSE: Tolerance = { height: 0.85, slope: 28, aspect: 55 };
const PAD_M = 0.8;

function rad(degrees: number) {
  return (degrees * Math.PI) / 180;
}

function hypot(east: number, north: number) {
  return Math.hypot(east, north);
}

function angleDiff(left: number, right: number) {
  const turn = Math.abs(left - right) % 360;
  return turn > 180 ? 360 - turn : turn;
}

function pixelSize(raster: RoofRaster) {
  const col = hypot(raster.stepColEast, raster.stepColNorth);
  const row = hypot(raster.stepRowEast, raster.stepRowNorth);
  return (col + row) / 2 || 0.1;
}

function at(raster: RoofRaster, col: number, row: number): Meters {
  return {
    east: raster.originEast + col * raster.stepColEast + row * raster.stepRowEast,
    north: raster.originNorth + col * raster.stepColNorth + row * raster.stepRowNorth,
  };
}

function validHeight(value: number) {
  return Number.isFinite(value) && value > -500;
}

function prepare(plane: RoofPlane): Prepared {
  const azimuth = rad(plane.azimuthDegrees);
  const pitch = Math.min(89, Math.max(0, plane.pitchDegrees));
  return {
    ...plane,
    pitchDegrees: pitch,
    sin: Math.sin(azimuth),
    cos: Math.cos(azimuth),
    tan: Math.tan(rad(pitch)),
    flat: pitch < 6,
  };
}

function planeHeight(plane: Prepared, east: number, north: number) {
  const along = (east - plane.east) * plane.sin + (north - plane.north) * plane.cos;
  return plane.height - along * plane.tan;
}

function signedArea(ring: Meters[]) {
  let sum = 0;
  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index];
    const next = ring[(index + 1) % ring.length];
    sum += current.east * next.north - next.east * current.north;
  }
  return sum / 2;
}

function pointInRing(point: Meters, ring: Meters[]) {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const current = ring[index];
    const before = ring[previous];
    const crosses = current.north > point.north !== before.north > point.north;
    if (!crosses) continue;
    const east = ((before.east - current.east) * (point.north - current.north)) / (before.north - current.north) + current.east;
    if (point.east < east) inside = !inside;
  }
  return inside;
}

function distanceToRing(point: Meters, ring: Meters[]) {
  let best = Infinity;
  for (let index = 0; index < ring.length; index += 1) {
    const start = ring[index];
    const end = ring[(index + 1) % ring.length];
    const dx = end.east - start.east;
    const dy = end.north - start.north;
    const length = dx * dx + dy * dy;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((point.east - start.east) * dx + (point.north - start.north) * dy) / length));
    best = Math.min(best, hypot(point.east - (start.east + t * dx), point.north - (start.north + t * dy)));
  }
  return best;
}

function lineDistance(point: Meters, start: Meters, end: Meters) {
  const dx = end.east - start.east;
  const dy = end.north - start.north;
  const length = Math.hypot(dx, dy);
  if (length < 1e-9) return hypot(point.east - start.east, point.north - start.north);
  return Math.abs(dx * (start.north - point.north) - dy * (start.east - point.east)) / length;
}

function douglas(points: Meters[], epsilon: number): Meters[] {
  if (points.length <= 2) return points.slice();
  let max = 0;
  let index = 0;
  const start = points[0];
  const end = points[points.length - 1];
  for (let cursor = 1; cursor < points.length - 1; cursor += 1) {
    const distance = lineDistance(points[cursor], start, end);
    if (distance > max) {
      max = distance;
      index = cursor;
    }
  }
  if (max > epsilon) {
    const left = douglas(points.slice(0, index + 1), epsilon);
    const right = douglas(points.slice(index), epsilon);
    return left.slice(0, -1).concat(right);
  }
  return [start, end];
}

function simplifyRing(points: Meters[], epsilon: number) {
  const ring: Meters[] = [];
  for (const point of points) {
    const last = ring[ring.length - 1];
    if (!last || hypot(point.east - last.east, point.north - last.north) > 0.01) ring.push(point);
  }
  if (ring.length > 2) {
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (hypot(first.east - last.east, first.north - last.north) < 0.05) ring.pop();
  }
  if (ring.length <= 4) return ring;
  let far = 1;
  let best = -1;
  for (let index = 1; index < ring.length; index += 1) {
    const distance = hypot(ring[index].east - ring[0].east, ring[index].north - ring[0].north);
    if (distance > best) {
      best = distance;
      far = index;
    }
  }
  const firstChain = douglas(ring.slice(0, far + 1), epsilon);
  const secondChain = douglas(ring.slice(far).concat(ring[0]), epsilon);
  return firstChain.slice(0, -1).concat(secondChain.slice(0, -1));
}

function orientations(start: Meters, end: Meters, point: Meters) {
  const value = (end.east - start.east) * (point.north - start.north) - (end.north - start.north) * (point.east - start.east);
  if (Math.abs(value) < 1e-8) return 0;
  return value > 0 ? 1 : -1;
}

function edgesCross(a: Meters, b: Meters, c: Meters, d: Meters) {
  const left = orientations(a, b, c);
  const right = orientations(a, b, d);
  const otherLeft = orientations(c, d, a);
  const otherRight = orientations(c, d, b);
  return left !== right && otherLeft !== otherRight && left !== 0 && right !== 0 && otherLeft !== 0 && otherRight !== 0;
}

function selfIntersects(ring: Meters[]) {
  const count = ring.length;
  if (count < 4) return false;
  for (let left = 0; left < count; left += 1) {
    const a = ring[left];
    const b = ring[(left + 1) % count];
    for (let right = left + 1; right < count; right += 1) {
      const gap = Math.min(Math.abs(left - right), count - Math.abs(left - right));
      if (gap <= 1) continue;
      if (edgesCross(a, b, ring[right], ring[(right + 1) % count])) return true;
    }
  }
  return false;
}

function expandRing(ring: Meters[], distance: number) {
  if (distance <= 0 || ring.length < 3) return ring;
  const sign = signedArea(ring) >= 0 ? 1 : -1;
  const next: Meters[] = [];
  for (let index = 0; index < ring.length; index += 1) {
    const prev = ring[(index - 1 + ring.length) % ring.length];
    const current = ring[index];
    const following = ring[(index + 1) % ring.length];
    const outward = (start: Meters, end: Meters) => {
      const dx = end.east - start.east;
      const dy = end.north - start.north;
      const length = Math.hypot(dx, dy) || 1;
      return { east: (sign * dy) / length, north: (-sign * dx) / length };
    };
    const left = outward(prev, current);
    const right = outward(current, following);
    let east = left.east + right.east;
    let north = left.north + right.north;
    const length = Math.hypot(east, north);
    if (length < 1e-6) {
      east = left.east;
      north = left.north;
    } else {
      east /= length;
      north /= length;
    }
    const dot = left.east * east + left.north * north;
    const scale = dot > 0.35 ? Math.min(1.8, 1 / dot) : 1;
    next.push({ east: current.east + east * distance * scale, north: current.north + north * distance * scale });
  }
  return next;
}

function slopeAt(raster: RoofRaster, col: number, row: number, dsm: ArrayLike<number>, mask: ArrayLike<number>) {
  const width = raster.width;
  const here = row * width + col;
  const sample = (nextCol: number, nextRow: number) => {
    if (nextCol < 0 || nextRow < 0 || nextCol >= width || nextRow >= raster.height) return null;
    const index = nextRow * width + nextCol;
    if (mask[index] <= 0 || !validHeight(dsm[index])) return null;
    return dsm[index];
  };
  const right = sample(col + 1, row);
  const left = sample(col - 1, row);
  const down = sample(col, row + 1);
  const up = sample(col, row - 1);
  const center = dsm[here];
  let dzdCol: number | null = null;
  let dzdRow: number | null = null;
  if (right != null && left != null) dzdCol = (right - left) / 2;
  else if (right != null) dzdCol = right - center;
  else if (left != null) dzdCol = center - left;
  if (down != null && up != null) dzdRow = (down - up) / 2;
  else if (down != null) dzdRow = down - center;
  else if (up != null) dzdRow = center - up;
  if (dzdCol == null || dzdRow == null) return null;
  const a = raster.stepColEast;
  const b = raster.stepRowEast;
  const c = raster.stepColNorth;
  const d = raster.stepRowNorth;
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-9) return null;
  const dzdEast = (dzdCol * d - dzdRow * c) / det;
  const dzdNorth = (-dzdCol * b + dzdRow * a) / det;
  const rise = Math.hypot(dzdEast, dzdNorth);
  const slope = (Math.atan(rise) * 180) / Math.PI;
  const aspect = (Math.atan2(-dzdEast, -dzdNorth) * 180) / Math.PI;
  return { slope, aspect: aspect < 0 ? aspect + 360 : aspect };
}

function labelPixels(raster: RoofRaster, planes: Prepared[], tolerance: Tolerance, allowed: boolean[] | null, labels: Int16Array) {
  const { width, height, dsm, mask } = raster;
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const index = row * width + col;
      if (labels[index] >= 0 || mask[index] <= 0 || !validHeight(dsm[index])) continue;
      const point = at(raster, col, row);
      const grade = slopeAt(raster, col, row, dsm, mask);
      let best = -1;
      let bestScore = Infinity;
      for (let planeIndex = 0; planeIndex < planes.length; planeIndex += 1) {
        if (allowed && !allowed[planeIndex]) continue;
        const plane = planes[planeIndex];
        if (
          point.east < plane.minEast - PAD_M ||
          point.east > plane.maxEast + PAD_M ||
          point.north < plane.minNorth - PAD_M ||
          point.north > plane.maxNorth + PAD_M
        ) {
          continue;
        }
        const error = Math.abs(dsm[index] - planeHeight(plane, point.east, point.north));
        if (error > tolerance.height) continue;
        let penalty = 0;
        if (grade && !plane.flat) {
          const slopeGap = Math.abs(grade.slope - plane.pitchDegrees);
          if (slopeGap > tolerance.slope) continue;
          penalty += slopeGap * 0.012;
          if (plane.pitchDegrees >= 10 && grade.slope >= 8) {
            const turn = angleDiff(grade.aspect, plane.azimuthDegrees);
            if (turn > tolerance.aspect) continue;
            penalty += turn * 0.006;
          }
        }
        const score = error + penalty;
        if (score < bestScore) {
          best = planeIndex;
          bestScore = score;
        }
      }
      if (best >= 0) labels[index] = best;
    }
  }
}

function seedIndex(raster: RoofRaster, labels: Int16Array, planeIndex: number, plane: Prepared) {
  const { width, height } = raster;
  const size = pixelSize(raster);
  const reach = Math.max(1, Math.ceil(2.5 / size));
  let best = -1;
  let bestDistance = Infinity;
  const centerCol = Math.round(
    ((plane.east - raster.originEast) * raster.stepRowNorth - (plane.north - raster.originNorth) * raster.stepRowEast) /
      (raster.stepColEast * raster.stepRowNorth - raster.stepRowEast * raster.stepColNorth || 1),
  );
  const centerRow = Math.round(
    ((plane.north - raster.originNorth) * raster.stepColEast - (plane.east - raster.originEast) * raster.stepColNorth) /
      (raster.stepColEast * raster.stepRowNorth - raster.stepRowEast * raster.stepColNorth || 1),
  );
  for (let row = centerRow - reach; row <= centerRow + reach; row += 1) {
    if (row < 0 || row >= height) continue;
    for (let col = centerCol - reach; col <= centerCol + reach; col += 1) {
      if (col < 0 || col >= width) continue;
      const index = row * width + col;
      if (labels[index] !== planeIndex) continue;
      const point = at(raster, col, row);
      const distance = hypot(point.east - plane.east, point.north - plane.north);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    }
  }
  return best;
}

function componentGrid(raster: RoofRaster, labels: Int16Array, planeIndex: number, seed: number) {
  const { width, height } = raster;
  const seen = new Uint8Array(labels.length);
  const stack = [seed];
  seen[seed] = 1;
  let minCol = seed % width;
  let maxCol = minCol;
  let minRow = Math.floor(seed / width);
  let maxRow = minRow;
  const pixels: number[] = [];
  while (stack.length) {
    const current = stack.pop() as number;
    pixels.push(current);
    const col = current % width;
    const row = Math.floor(current / width);
    if (col < minCol) minCol = col;
    if (col > maxCol) maxCol = col;
    if (row < minRow) minRow = row;
    if (row > maxRow) maxRow = row;
    const neighbors = [
      col > 0 ? current - 1 : -1,
      col + 1 < width ? current + 1 : -1,
      row > 0 ? current - width : -1,
      row + 1 < height ? current + width : -1,
    ];
    for (const next of neighbors) {
      if (next < 0 || seen[next] || labels[next] !== planeIndex) continue;
      seen[next] = 1;
      stack.push(next);
    }
  }
  const margin = 1;
  const cropWidth = maxCol - minCol + 1 + margin * 2;
  const cropHeight = maxRow - minRow + 1 + margin * 2;
  const grid = new Uint8Array(cropWidth * cropHeight);
  for (const index of pixels) {
    const col = (index % width) - minCol + margin;
    const row = Math.floor(index / width) - minRow + margin;
    grid[row * cropWidth + col] = 1;
  }
  return { grid, width: cropWidth, height: cropHeight, col0: minCol - margin, row0: minRow - margin, count: pixels.length };
}

function denoise(grid: Uint8Array, width: number, height: number) {
  const next = grid.slice();
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const index = row * width + col;
      if (!grid[index]) continue;
      let same = 0;
      if (col > 0 && grid[index - 1]) same += 1;
      if (col + 1 < width && grid[index + 1]) same += 1;
      if (row > 0 && grid[index - width]) same += 1;
      if (row + 1 < height && grid[index + width]) same += 1;
      if (same < 2) next[index] = 0;
    }
  }
  return next;
}

function closeGrid(grid: Uint8Array, width: number, height: number) {
  const grown = new Uint8Array(grid.length);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      let on = 0;
      for (let dy = -1; dy <= 1 && !on; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nextCol = col + dx;
          const nextRow = row + dy;
          if (nextCol < 0 || nextRow < 0 || nextCol >= width || nextRow >= height) continue;
          if (grid[nextRow * width + nextCol]) {
            on = 1;
            break;
          }
        }
      }
      grown[row * width + col] = on;
    }
  }
  const shrunk = new Uint8Array(grid.length);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (!grown[row * width + col]) continue;
      let intact = 1;
      for (let dy = -1; dy <= 1 && intact; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const nextCol = col + dx;
          const nextRow = row + dy;
          if (nextCol < 0 || nextRow < 0 || nextCol >= width || nextRow >= height || !grown[nextRow * width + nextCol]) {
            intact = 0;
            break;
          }
        }
      }
      shrunk[row * width + col] = intact;
    }
  }
  return shrunk;
}

function trace(grid: Uint8Array, width: number, height: number) {
  const neighbors = [
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
  ];
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && grid[y * width + x] === 1;
  let sx = -1;
  let sy = -1;
  for (let row = 0; row < height && sx < 0; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (!inside(col, row)) continue;
      sx = col;
      sy = row;
      break;
    }
  }
  if (sx < 0) return [];
  const points: Array<[number, number]> = [];
  let x = sx;
  let y = sy;
  let back = 0;
  const guard = width * height;
  for (let step = 0; step < guard; step += 1) {
    points.push([x, y]);
    let found = false;
    for (let turn = 0; turn < 8; turn += 1) {
      const direction = (back + 1 + turn) % 8;
      const nextX = x + neighbors[direction][0];
      const nextY = y + neighbors[direction][1];
      if (!inside(nextX, nextY)) continue;
      x = nextX;
      y = nextY;
      back = (direction + 4) % 8;
      found = true;
      break;
    }
    if (!found || (x === sx && y === sy)) break;
  }
  return points;
}

function accepts(ring: Meters[], plane: Prepared) {
  if (ring.length < 3 || selfIntersects(ring)) return false;
  const area = Math.abs(signedArea(ring));
  if (area < 4) return false;
  const center = { east: plane.east, north: plane.north };
  if (!pointInRing(center, ring) && distanceToRing(center, ring) > 1.25) return false;
  if (plane.groundAreaM2 >= 4) {
    const ratio = area / plane.groundAreaM2;
    if (ratio < 0.45 || ratio > 1.6) return false;
  }
  return true;
}

function ringFor(raster: RoofRaster, labels: Int16Array, planeIndex: number, plane: Prepared) {
  const seed = seedIndex(raster, labels, planeIndex, plane);
  if (seed < 0) return null;
  const crop = componentGrid(raster, labels, planeIndex, seed);
  if (crop.count < 12) return null;
  const cleaned = closeGrid(denoise(crop.grid, crop.width, crop.height), crop.width, crop.height);
  const contour = trace(cleaned, crop.width, crop.height);
  if (contour.length < 4) return null;
  const meters = contour.map(([col, row]) => at(raster, col + crop.col0, row + crop.row0));
  const size = pixelSize(raster);
  let epsilon = Math.max(0.28, size * 1.15);
  let ring = simplifyRing(meters, epsilon);
  while ((ring.length > 24 || selfIntersects(ring)) && epsilon < 1.6) {
    epsilon *= 1.25;
    ring = simplifyRing(meters, epsilon);
  }
  const expanded = expandRing(ring, size / 2);
  const chosen = accepts(expanded, plane) ? expanded : ring;
  return accepts(chosen, plane) ? chosen : null;
}

export function facetRings(raster: RoofRaster, planes: RoofPlane[]): Array<Meters[] | null> {
  const count = raster.width * raster.height;
  if (!planes.length || raster.width < 2 || raster.height < 2 || raster.dsm.length < count || raster.mask.length < count || count > 2_500_000) {
    return planes.map(() => null);
  }
  const prepared = planes.map(prepare);
  const labels = new Int16Array(count);
  labels.fill(-1);
  labelPixels(raster, prepared, STRICT, null, labels);
  const rings = prepared.map((plane, index) => ringFor(raster, labels, index, plane));
  const failed = rings.map((ring) => !ring);
  if (failed.some(Boolean)) {
    labelPixels(raster, prepared, LOOSE, failed, labels);
    failed.forEach((miss, index) => {
      if (miss) rings[index] = ringFor(raster, labels, index, prepared[index]);
    });
  }
  return rings;
}
