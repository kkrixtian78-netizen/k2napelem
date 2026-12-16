import assert from 'node:assert/strict';
import test from 'node:test';
import { anchorPathEnd } from './layout.ts';
import { readPlan } from './snapshot.ts';

const outline = [
  { lat: 47.5, lng: 19.05 },
  { lat: 47.5002, lng: 19.05 },
  { lat: 47.5002, lng: 19.0503 },
];

test('a new string keeps its start and takes the inverter as its end', () => {
  const start = { lat: 47.5, lng: 19.05 };
  const bend = { lat: 47.501, lng: 19.052 };
  const inverter = { lat: 47.502, lng: 19.06 };
  const drawn = anchorPathEnd([start, bend], inverter, 'append');
  assert.deepEqual(drawn, [start, bend, inverter]);
  const moved = anchorPathEnd(drawn || [], { lat: 47.503, lng: 19.07 }, 'move');
  assert.deepEqual(moved?.[0], start);
  assert.deepEqual(moved?.[1], bend);
  assert.deepEqual(moved?.[2], { lat: 47.503, lng: 19.07 });
});

test('saved strings stay separate from the older one-cable-per-roof field', () => {
  const first = [
    { lat: 47.5, lng: 19.05 },
    { lat: 47.501, lng: 19.06 },
  ];
  const second = [
    { lat: 47.51, lng: 19.04 },
    { lat: 47.511, lng: 19.05 },
    { lat: 47.512, lng: 19.06 },
  ];
  const plan = readPlan({
    surfaces: [{ facing: 'dél', pitch: 35, azimuth: 180, outline, panels: [], kwp: 1 }],
    dcStrings: [first, second],
  });
  assert.equal(plan?.dcStrings?.length, 2);
  assert.deepEqual(plan?.dcStrings?.[1], second);
});

test('several inverters and storages stay in the saved plan', () => {
  const plan = readPlan({
    surfaces: [{ facing: 'dél', pitch: 35, azimuth: 180, outline, panels: [], kwp: 1 }],
    inverterId: 'a',
    inverters: [
      { catalogId: 'a', lat: 47.5, lng: 19.05 },
      { catalogId: 'a', lat: 47.51, lng: 19.06 },
    ],
    storages: [{ catalogId: 'b', lat: 47.52, lng: 19.04 }],
    dcInverterIndex: [1],
    dcStrings: [[{ lat: 47.5, lng: 19.05 }, { lat: 47.51, lng: 19.06 }]],
  });
  assert.equal(plan?.inverters?.length, 2);
  assert.equal(plan?.storages?.[0]?.catalogId, 'b');
  assert.deepEqual(plan?.dcInverterIndex, [1]);
});

test('an older plan still restores each roof cable as a string', () => {
  const route = [
    { lat: 47.5, lng: 19.05 },
    { lat: 47.502, lng: 19.06 },
  ];
  const plan = readPlan({
    surfaces: [{ facing: 'dél', pitch: 35, azimuth: 180, outline, panels: [], dc: route, kwp: 1 }],
  });
  assert.deepEqual(plan?.dcStrings, [route]);
});
