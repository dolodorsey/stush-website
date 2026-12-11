// STUSH Winter Sale (2026-12-11). Live in Shopify as two automatic discounts on
// the STUSH collection, so checkout applies them with no code:
//   1. "STUSH Winter Sale — 25% off everything"
//   2. "STUSH Winter — Buy one, get one 50% off (stacks with 25%)" (62.5% on the
//      "get" item = 25% then 50%)
// Shopify will not give the "buy" item of a buy-one-get-one a second discount,
// so checkout picks whichever is better per cart. Until the founder picks the
// exact-stacking setup, bogoExact stays false: the bag promises the 25% only
// and says buy-one-get-one is calculated at checkout (never overpromise).
// Turn the sale off here AND in Shopify admin together.

export const STUSH_SALE = {
  active: true,
  name: 'Winter Sale',
  percentOff: 25,
  bogoPercentOff: 50,
  headline: '25% off everything',
  bogoLine: 'Buy one, get one 50% off',
  bogoExact: false,
};

const round2 = value => Math.round(value * 100) / 100;

export function salePrice(price) {
  const number = parseFloat(price);
  if (!Number.isFinite(number)) return null;
  if (!STUSH_SALE.active) return number;
  return round2(number * (1 - STUSH_SALE.percentOff / 100));
}

// Estimate what Shopify will charge. Every unit gets 25% off; units are paired
// most-expensive-first and the cheaper unit in each pair gets 50% off its sale
// price (Shopify gives the "get one" discount to the lower-priced item).
export function cartTotals(lines = []) {
  const units = [];
  for (const line of lines) {
    const price = parseFloat(line.price);
    if (!Number.isFinite(price)) continue;
    for (let i = 0; i < (line.quantity || 0); i += 1) units.push(price);
  }
  units.sort((a, b) => b - a);
  const original = round2(units.reduce((sum, value) => sum + value, 0));
  if (!STUSH_SALE.active) return { original, sale: 0, bogo: 0, total: original, units: units.length, freeUnits: 0 };
  const sale = round2(original * STUSH_SALE.percentOff / 100);
  let bogo = 0;
  let paired = 0;
  for (let i = 1; i < units.length; i += 2) {
    bogo += units[i] * (1 - STUSH_SALE.percentOff / 100) * (STUSH_SALE.bogoPercentOff / 100);
    paired += 1;
  }
  bogo = round2(bogo);
  if (!STUSH_SALE.bogoExact) {
    return { original, sale, bogo: 0, bogoAtCheckout: paired > 0, total: round2(original - sale), units: units.length, pairedUnits: paired };
  }
  return { original, sale, bogo, total: round2(original - sale - bogo), units: units.length, pairedUnits: paired };
}

export function money(value) {
  const number = parseFloat(value);
  if (!Number.isFinite(number)) return '';
  return Number.isInteger(round2(number)) ? `$${number.toFixed(0)}` : `$${number.toFixed(2)}`;
}
