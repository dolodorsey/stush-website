import { coverOverride, stushName } from '@/lib/stush-catalog';

const STOCK_MODEL_MEDIA = /\b(model|lifestyle|on[- ]?body|wearing|worn by|person|people|man|woman|male|female|mock[- ]?up|stock photo|studio model)\b/i;
const BACK_VIEW_MEDIA = /\b(back|rear|reverse|backside|back view)\b/i;
const APPROVED_COMMERCE_MEDIA = /\b(front|hero|main|product|flat|flatlay|flat lay|detail|close[- ]?up|isolated|ghost mannequin|garment|product only)\b/i;
const BACK_FOCAL_PRODUCT = /\b(back print|back graphic|back design|rear graphic|focal:back|design:back)\b/i;

function productText(product) {
  const tags = Array.isArray(product?.tags) ? product.tags.join(' ') : product?.tags || '';
  return `${product?.title || ''} ${product?.product_type || ''} ${product?.productType || ''} ${tags}`.toLowerCase();
}

function imageText(image) {
  return `${image?.alt || image?.altText || ''} ${image?.src || image?.url || ''}`.toLowerCase();
}

function imageSrc(image) {
  return image?.src || image?.url || null;
}

function compactImage(image) {
  if (!image) return null;
  const src = imageSrc(image);
  if (!src) return null;
  return {
    id: image.id || image.mediaId || src,
    src,
    alt: image.alt || image.altText || '',
    width: image.width || 1400,
    height: image.height || 1400,
  };
}

export function isBackDesignFocal(product) {
  return BACK_FOCAL_PRODUCT.test(productText(product));
}

export function isStockModelImage(image) {
  return STOCK_MODEL_MEDIA.test(imageText(image));
}

export function isNonFocalBackImage(image, product) {
  return BACK_VIEW_MEDIA.test(imageText(image)) && !isBackDesignFocal(product);
}

export function isExplicitlyApprovedCommerceImage(image) {
  return APPROVED_COMMERCE_MEDIA.test(imageText(image));
}

function isRejected(image, product) {
  return !imageSrc(image) || isStockModelImage(image) || isNonFocalBackImage(image, product);
}

export function getCommerceLeadImage(product) {
  const images = product?.images || [];
  if (!images.length) return null;

  // Same base garment, different design: use the hand-picked distinct cover.
  const override = coverOverride(product);
  if (override?.cover) return override.cover;

  const explicitFront = images.find(image => {
    const text = imageText(image);
    return !isRejected(image, product) && /\b(front|hero|main|product only|isolated|ghost mannequin)\b/i.test(text);
  });
  if (explicitFront) return explicitFront;

  const first = images[0];
  if (first && !isRejected(first, product)) return first;

  const approved = images.find(image => !isRejected(image, product));
  if (approved) return approved;

  // Last-resort commerce rule: never render a blank sellable card when Shopify
  // has actual media. We would rather show the real product's own first usable
  // image than replace it with a placeholder, generated garment, or empty panel.
  return images.find(image => imageSrc(image)) || null;
}

export function getCommerceGalleryImages(product) {
  const images = product?.images || [];
  if (!images.length) return [];

  const lead = getCommerceLeadImage(product);
  const leadSrc = imageSrc(lead);

  // Product pages need the full real Shopify gallery. The previous filter only
  // accepted secondary images with descriptive alt text, but many POD products
  // arrive with blank alt text. That hid legitimate color + back-view media and
  // also prevented variant image switching because the variant's assigned image
  // was missing from the client-side gallery.
  const realProductMedia = images.filter(image => imageSrc(image) && !isStockModelImage(image));
  const result = [
    lead,
    ...realProductMedia.filter(image => imageSrc(image) !== leadSrc),
  ].filter(Boolean);

  const seen = new Set();
  return result.filter(image => {
    const src = imageSrc(image);
    if (!src || seen.has(src)) return false;
    seen.add(src);
    return true;
  });
}

export function getCommerceHoverImage(product) {
  const override = coverOverride(product);
  if (override?.cover) return override.hover || null;
  const gallery = getCommerceGalleryImages(product);
  if (gallery.length < 2) return null;

  const leadSrc = imageSrc(gallery[0]);
  const candidates = (product?.images || []).filter(image =>
    imageSrc(image) &&
    imageSrc(image) !== leadSrc &&
    !isStockModelImage(image)
  );

  // Prefer an explicitly labeled rear view. If supplier media has no alt text,
  // use the next real product image, which is how STUSH POD front/back pairs are
  // ordered in Shopify.
  return candidates.find(image => BACK_VIEW_MEDIA.test(imageText(image)))
    || candidates[0]
    || gallery[1]
    || null;
}

export function getCommerceCardProduct(product) {
  const variant = product?.variants?.find(item => item.available !== false) || product?.variants?.[0];
  return {
    id: product?.id,
    title: stushName(product),
    handle: product?.handle || '',
    price: variant?.price || null,
    available: variant?.available !== false,
    coverImage: compactImage(getCommerceLeadImage(product)),
    hoverImage: compactImage(getCommerceHoverImage(product)),
  };
}
