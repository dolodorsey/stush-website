// 2026-12-11: five garment groups + one Women edit (was eight overlapping
// groups sorted by guessing at words in titles). Every piece lands in exactly
// one garment group, decided by its Shopify product type first.
export const STUSH_CATEGORIES = [
  { key: 'outerwear', label: 'Outerwear', eyebrow: 'Jackets · varsity · vests' },
  { key: 'hoodies', label: 'Hoodies & Crews', eyebrow: 'Hoodies · zips · crewnecks' },
  { key: 'jerseys', label: 'Jerseys & Polos', eyebrow: 'Jerseys · polos · sport' },
  { key: 'tops', label: 'Tees & Tanks', eyebrow: 'Tees · long sleeves · tanks' },
  { key: 'bottoms', label: 'Bottoms', eyebrow: 'Sweatpants · trousers · shorts' },
  { key: 'women', label: 'Women', eyebrow: 'Cropped · fitted · flared', edit: true },
];

// Old URLs (/collections/essentials, /shop#accessories) land on the full shop.
export const RETIRED_CATEGORY_KEYS = ['essentials', 'accessories'];

function haystack(product) {
  const tags = Array.isArray(product?.tags) ? product.tags.join(' ') : product?.tags || '';
  return `${product?.title || ''} ${product?.handle || ''} ${product?.product_type || ''} ${product?.productType || ''} ${product?.vendor || ''} ${tags}`.toLowerCase();
}

function typeOf(product) {
  return `${product?.product_type || product?.productType || ''}`.toLowerCase();
}

function titleOf(product) {
  return `${product?.title || ''} ${product?.handle || ''}`.toLowerCase();
}

export function isWomenProduct(product) {
  const text = haystack(product);
  return /\b(women|woman|womens|women's|women-s|female|audience:women|gender:women|line:women|collection:women)\b/.test(text)
    || /\b(crop|cropped|bodycon|flare|flared|fit:cropped)\b/.test(text);
}

export function isEssentialsProduct(product) {
  const text = haystack(product);
  return /\b(essential|essentials|line:essentials|collection:essentials|status:essential|status:core)\b/.test(text);
}

export function garmentKey(product) {
  const type = typeOf(product);
  const title = titleOf(product);
  if (/\b(jacket|vest|coat|blazer|outerwear|bomber|varsity|windbreaker|puffer)\b/.test(type)) return 'outerwear';
  if (/\b(hoodie|sweatshirt|crewneck|fleece)\b/.test(type)) return 'hoodies';
  if (/\b(jersey|polo)\b/.test(type) || /\bpolo\b/.test(title)) return 'jerseys';
  if (/\b(pant|pants|trouser|trousers|short|shorts|jogger|joggers|skirt|sweatpants?)\b/.test(type)) return 'bottoms';
  if (/\b(t-shirt|tee|tank|top|long sleeve)\b/.test(type)) return 'tops';
  if (/\b(cap|hat|beanie|bag|sock|socks|belt|accessory|accessories|scarf|wallet|jewelry)\b/.test(type)) return 'extras';
  // No usable type: fall back to the title.
  if (/\b(jacket|vest|coat|varsity|bomber)\b/.test(title)) return 'outerwear';
  if (/\b(hoodie|sweatshirt|crew|crewneck|fleece)\b/.test(title)) return 'hoodies';
  if (/\b(jersey|polo)\b/.test(title)) return 'jerseys';
  if (/\b(pant|pants|sweatpant|sweatpants|trouser|short|shorts|flare)\b/.test(title)) return 'bottoms';
  if (/\b(cap|hat|trucker|beanie)\b/.test(title)) return 'extras';
  return 'tops';
}

export function stushCategoryKeys(product) {
  const keys = [garmentKey(product)];
  if (isWomenProduct(product)) keys.push('women');
  return keys;
}

export function stushCategoryKey(product) {
  return garmentKey(product);
}

function familyRank(product) {
  const text = haystack(product);
  if (/\b(jacket|blazer|coat|bomber|varsity|windbreaker|overshirt|puffer)\b/.test(text)) return 10;
  if (/\b(zip hoodie|zip-up hoodie|zip through hoodie|hoodie|hooded)\b/.test(text)) return 20;
  if (/\b(sweatshirt|crewneck|fleece)\b/.test(text)) return 30;
  if (/\b(jersey)\b/.test(text)) return 40;
  if (/\b(polo)\b/.test(text)) return 45;
  if (/\b(long sleeve|long-sleeve)\b/.test(text)) return 50;
  if (/\b(tee|t-shirt|top)\b/.test(text)) return 60;
  if (/\b(tank|sleeveless)\b/.test(text)) return 65;
  if (/\b(short|shorts)\b/.test(text)) return 70;
  if (/\b(trouser|chino|denim|jean)\b/.test(text)) return 80;
  if (/\b(pant|pants|sweatpant|jogger)\b/.test(text)) return 85;
  if (/\b(hat|cap|beanie|bag|sock|belt|scarf|wallet)\b/.test(text)) return 90;
  return 99;
}

export function sortStushProducts(products = []) {
  return [...products].sort((a, b) => {
    const family = familyRank(a) - familyRank(b);
    if (family) return family;
    const typeA = `${a.product_type || a.productType || ''}`;
    const typeB = `${b.product_type || b.productType || ''}`;
    const typeCompare = typeA.localeCompare(typeB);
    if (typeCompare) return typeCompare;
    return `${a.title || ''}`.localeCompare(`${b.title || ''}`);
  });
}

export function groupStushProducts(products = []) {
  const grouped = Object.fromEntries(STUSH_CATEGORIES.map(category => [category.key, []]));
  for (const product of sortStushProducts(products)) {
    for (const key of stushCategoryKeys(product)) {
      if (grouped[key]) grouped[key].push(product);
    }
  }
  return grouped;
}

export function categoryForKey(key) {
  return STUSH_CATEGORIES.find(category => category.key === key);
}
