import assert from 'node:assert/strict';
import test from 'node:test';
import { countCatalogIds } from './gear-count.ts';

test('repeated inverters and storages keep their own quantity', () => {
  assert.deepEqual(countCatalogIds(['a', 'b', 'a', '', 'bat-none', 'b']), [
    { id: 'a', quantity: 2 },
    { id: 'b', quantity: 2 },
  ]);
});
