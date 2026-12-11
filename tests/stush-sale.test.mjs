import test from 'node:test';
import assert from 'node:assert/strict';
import { cartTotals, salePrice, STUSH_SALE } from '../src/lib/stush-sale.js';

test('25% sale price', () => {
  assert.equal(salePrice('99.00'), 74.25);
  assert.equal(salePrice('122'), 91.5);
});

test('bag never promises more than checkout gives', () => {
  const t = cartTotals([{ price: '99', quantity: 1 }, { price: '122', quantity: 1 }]);
  assert.equal(t.original, 221);
  assert.equal(t.sale, 55.25);
  if (STUSH_SALE.bogoExact) assert.equal(t.total, 128.62);
  else { assert.equal(t.bogo, 0); assert.equal(t.total, 165.75); assert.equal(t.bogoAtCheckout, true); }
});

test('single item gets 25% only', () => {
  const t = cartTotals([{ price: '80', quantity: 1 }]);
  assert.equal(t.total, 60);
  assert.ok(!t.bogoAtCheckout);
});
