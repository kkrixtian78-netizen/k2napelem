import assert from 'node:assert/strict';
import test from 'node:test';
import { datasheetSize, modelToken, moduleMillimeters, sizeNearModel } from './panel-size.ts';

test('catalog module names resolve to the manufacturer sheet size', () => {
  assert.deepEqual(datasheetSize('ASTRONERGY CHSM66RN(DG)/F-BH Bifacial 620W napelem'), {
    watts: 620,
    lengthMm: 2382,
    widthMm: 1134,
  });
  assert.deepEqual(datasheetSize('DAHSolar DHN 48Z16/DG (BW) N-type 460W'), {
    watts: 460,
    lengthMm: 1762,
    widthMm: 1134,
  });
  assert.equal(datasheetSize('saját panel név nélkül'), null);
});

test('the model token is the code with the most digits, not the wattage', () => {
  assert.equal(modelToken('CanadianSolar HiKu6 CS6R-420MS BF 420W'), 'CS6R-420MS');
});

test('a datasheet line yields millimeters and a foreign size is ignored', () => {
  assert.deepEqual(moduleMillimeters('Outer dimensions (L x W x H) 1961 x 1134 x 30 mm'), {
    lengthMm: 1961,
    widthMm: 1134,
  });
  assert.equal(moduleMillimeters('Dimensions: 1110 × 450 × 25 mm'), null);
});

test('a web snippet counts only when the model and the size are in the same block', () => {
  const page = ['Query CHSM54RN', 'Other module\nDimensions: 1722 x 1134 mm', 'CHSM54RN(DG)/F-BH\nOuter dimensions 1961 x 1134 x 30 mm'].join('\n\n');
  assert.deepEqual(sizeNearModel(page, 'CHSM54RN'), { lengthMm: 1961, widthMm: 1134 });
  assert.equal(sizeNearModel('CHSM54RN is listed. Another line has 1722 x 1134 and 1961 x 1134.', 'CHSM54RN'), null);
});
