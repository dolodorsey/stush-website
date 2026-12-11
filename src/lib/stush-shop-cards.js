import { getCommerceLeadImage, getCommerceHoverImage } from '@/lib/stush-merchandising';
import { stushCategoryKey, stushCategoryKeys } from '@/lib/stush-categories';
import { coverColor, stushName } from '@/lib/stush-catalog';
import { salePrice } from '@/lib/stush-sale';

const src = image => image?.src || image?.url || null;

// Compact, serializable card payload for the shop-first UI (2026-11-19 rebuild).
// Carries just enough variant data for quick-buy without a second fetch.
export function toShopCard(product) {
  const variants = (product?.variants || []).map(variant => ({
    id: variant.id,
    title: variant.title,
    price: variant.price,
    compareAt: variant.compare_at_price || null,
    available: variant.available !== false,
    options: [variant.option1, variant.option2, variant.option3].filter(Boolean),
  }));
  const options = (product?.options || [])
    .filter(option => option?.name && option.name !== 'Title')
    .map(option => ({ name: option.name, values: option.values || [] }));
  const lead = variants.find(variant => variant.available) || variants[0];
  const leadImage = getCommerceLeadImage(product);
  const cover = src(leadImage);
  const hover = src(getCommerceHoverImage(product));
  const title = stushName(product);
  // Photo for each color, so picking a color on the card swaps the picture.
  const colorOption = (product?.options || []).findIndex(option => /colou?r/i.test(option?.name || ''));
  const colorImages = {};
  if (colorOption >= 0) {
    const images = product?.images || [];
    for (const variant of product?.variants || []) {
      const color = variant[`option${colorOption + 1}`];
      if (!color || colorImages[color]) continue;
      const imageId = variant.image_id || variant.featured_image?.id;
      const image = imageId && images.find(item => String(item.id) === String(imageId));
      if (image?.src) colorImages[color] = image.src;
    }
  }

  return {
    id: product?.id,
    handle: product?.handle,
    title,
    type: product?.product_type || '',
    price: lead?.price || null,
    salePrice: salePrice(lead?.price),
    compareAt: lead?.compareAt || null,
    available: variants.some(variant => variant.available),
    cover,
    hover: hover && hover !== cover ? hover : null,
    createdAt: product?.created_at || product?.published_at || null,
    category: stushCategoryKey(product),
    categories: stushCategoryKeys(product),
    options,
    variants,
    defaultColor: coverColor(product, leadImage),
    colorImages,
  };
}

export { money } from '@/lib/stush-sale';
