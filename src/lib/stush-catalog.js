// STUSH catalog control layer (2026-12-11).
//
// 1. NAMES — the STUSH name every customer sees, keyed by Shopify handle.
//    Handles never change, so campaign links keep working.
// 2. COVERS — when two products share the same base garment, they must not
//    show the same cover. Each override picks the product's own design or a
//    different colorway (Shopify image ids), plus the matching hover image.

export const STUSH_NAMES = {
  'stush-high-collar-raw-edge-crew': 'Love Bites Mock Crew',
  'stush-pierced-grommet-tank': 'Sharp Edges Grommet Tank',
  'stush-short-story-vintage-boxy-hoodie': 'Royal Decree Boxy Hoodie',
  'stush-cold-cut-raw-edge-long-sleeve': 'Cold Shoulder Long Sleeve',
  'stush-sunset-fade-boxy-long-sleeve': 'Golden Hour Long Sleeve',
  'stush-rough-cut-snow-wash-tee': 'Rough Draft Snow-Wash Tee',
  'stush-snowblind-heavy-boxy-tee': 'Below Zero Boxy Tee',
  'stush-hardware-washed-studded-tee': 'Kiss & Tell Studded Tee',
  'stush-waffle-cut-raw-edge-long-sleeve': 'Fine Print Waffle Long Sleeve',
  'stush-extra-time-v-neck-jersey': 'Extra Time Jersey',
  'stush-heavy-hitter-fleece-hoodie': 'Heavy Is the Crown Hoodie',
  'stush-big-tee-energy-oversized-tee': 'Main Character Oversized Tee',
  'stush-cold-front-heavy-cotton-hoodie': 'Cold Front Heavyweight Hoodie',
  'stush-after-hours-sunfade-hoodie': 'After Dark Sunfade Hoodie',
  'stush-burnout-heavy-fleece-hoodie': 'Black Card Fleece Hoodie',
  'stush-raw-intentions-boxy-hoodie': 'Raw Intentions Boxy Hoodie',
  'stush-double-trouble-snow-wash-hoodie': 'Double Trouble Hoodie',
  'stush-sideline-crop-jersey': 'Front Row Crop Jersey',
  'washed-mesh-wide-leg-pant': 'Velvet Rope Wide-Leg Pant',
  'snowfall-raw-sweatpant': 'Snowfall Sweatpant',
  'heavyweight-core-tee': 'House Rules Heavyweight Tee',
  'studded-wash-tee': 'Shot Caller Studded Tee',
  'cut-off-mock-crew': 'Balance Sheet Mock Crew',
  'foundation-knit-crew': 'Old Money Knit Crew',
  'mineral-wash-raw-crew': 'Quiet Money Crew',
  'heavyweight-utility-vest': 'Corner Office Vest',
  'rival-v-neck-crew': 'Ace of Spades V-Neck',
  'wild-side-zip-hoodie': 'Wild Side Zip Hoodie',
  'first-string-raglan-jacket': 'Locked Heart Varsity Jacket',
  'fade-out-denim-jacket': 'Fade Out Denim Jacket',
  'sideline-mesh-tee': 'Sideline Mesh Tee',
  'away-match-mesh-jersey': 'Rematch Mesh Jersey',
  'varsity-cut-baseball-jersey': 'Varsity Cut Baseball Jersey',
  'press-box-piped-jersey': 'Press Box Baseball Jersey',
  'sunday-league-raglan-jersey': 'Sunday League Jersey',
  'home-team-zip-jersey': 'Home Team Zip Jersey',
  'contrast-piped-panel-t-shirt-1': 'Racing Line Tee',
  'cropped-half-zip-hoodie-1': 'Do Not Disturb Crop Hoodie',
  'unisex-striped-loose-v-neck-t-shirt-3': 'Opening Statement V-Neck Tee',
  'women-s-color-block-v-neck-crop-t-shirt': 'Bad Influence Crop Tee',
  'contrast-collar-short-sleeve-polo-shirt-3': 'Private Club Polo',
  'contrast-stitched-fleece-sweatpants-1': 'Dissent Panel Sweatpant',
  'classic-stripe-trim-basketball-shorts': 'Court Authority Short',
  'oversized-mesh-v-neck-soccer-jersey': 'Final Whistle Jersey',
  'striped-v-neck-soccer-jersey': 'Away Club Football Jersey',
  'essential-straight-leg-sweatpants-1': 'Leisure Class Sweatpant',
  'curved-stripe-straight-sweatpants': 'Split Decision Straight Pant',
  'vintage-washed-zip-up-hooded-tank-top': 'Bad Company Hooded Tank',
  'reverse-washed-tank-top': 'No Comment Washed Tank',
  'v-neck-contrast-collar-boxy-sweatshirt': "Dean's List Crop V-Neck",
  'snow-washed-raw-edge-cropped-sweatshirt': 'Off Duty Crop Crew',
  'zip-through-boxy-fleece-hoodie': 'Late Checkout Zip Hoodie',
  'snow-washed-zip-through-fleece-hoodie': 'Off the Record Zip Hoodie',
  'essential-zip-up-fleeced-varsity-jacket': 'Heir Apparent Varsity',
  'contrast-side-stripe-fleece-cropped-track-jacket': 'Fast Company Crop Track Jacket',
  'essential-cotton-boxy-t-shirt-1': 'Cut Class Boxy Tee',
  'contrast-side-stripe-fleece-track-jacket': 'Fast Lane Track Jacket',
  'belted-barrel-leg-chino-pants': 'Good Standing Trouser',
  'contrast-collar-short-sleeve-polo-shirt': 'First Class Polo',
  'flared-sweatpants-3': 'Curtain Call Flare Pant',
  'sunfade-curved-blade-fleece-sweatpants': 'Rough Luxury Sweatpant',
  'dirty-washed-fleece-sweatpants': 'Daybreak Fleece Pant',
  'snow-washed-straight-leg-pants-3': 'Nightfall Heavyweight Pant',
  'contrast-stitched-cotton-t-shirt-2': 'Double Standard Longline Tee',
  'heavyweight-wide-leg-panel-sweatpants-5': 'Heavy Rotation Sweatpant',
  'contrast-stripes-polo-collar-t-shirt-2': 'Social Club Polo',
  'snow-washed-straight-leg-pants': 'Do Not Disturb Pant',
  'snow-wash-drawstring-cotton-pants-1': 'Sunday Best Drawstring Pant',
  'side-stripe-straight-leg-pants-7': 'Double Take Panel Pant',
  'plaid-waistband-barrel-sweatpants': 'Tie Breaker Barrel Pant',
  'striped-waist-wide-leg-pants': 'Country Club Track Pant',
  'sunfaded-edge-fleece-sweatpants-1': 'Room Service Sweatpant',
  'vintage-washed-flared-fleece-pants': 'Afterparty Washed Flare',
  'snow-wash-heavyweight-sweatpants': 'Night Shift Sweatpant',
  'essential-slim-fit-mock-neck-t-shirt': 'Body Language Crop Tee',
  'contrast-raglan-sleeve-mesh-t-shirt': 'Overtime Raglan Tee',
  'contrast-raglan-sleeve-baseball-jacket': 'Honor Roll Varsity Jacket',
  'essential-contrast-polo-shirt-2': 'Old Guard Polo',
  'flared-sweatpants': 'Encore Script Flare',
  'women-s-cropped-dolman-t-shirt-17': 'Pretty Selective Crop Tee',
  'women-s-cropped-dolman-t-shirt-15': 'No Notes Crop Tee',
  'taped-cooling-performance-crop-top-1': 'Bad Reputation Crop Tee',
  'men-s-lightweight-sport-jersey': 'Starting Five Jersey',
  'raw-edge-boxy-non-shrink-t-shirt-1': 'No Apologies Cutoff Tank',
  'v-neck-lapel-crop-top-2': 'High Society Crop Polo',
  'contrast-piped-button-up-jersey': 'Angel Number Baseball Jersey',
  'side-stripe-straight-leg-pants-1': 'Red Carpet Track Pant',
  'unisex-trucker-hat-with-white-half-mesh-1': 'Crowning Glory Trucker',
};

// Same base garment, different design → never the same cover.
export const STUSH_COVERS = {
  'stush-short-story-vintage-boxy-hoodie': { cover: 43519186796735, hover: 43519186763967 },
  'stush-raw-intentions-boxy-hoodie': { cover: 43519164776639, hover: 43519164743871 },
  'press-box-piped-jersey': { cover: 43508974158015, hover: 43508974125247 },
  'contrast-piped-button-up-jersey': { cover: 42604131877055, hover: 42604131909823 },
  'first-string-raglan-jacket': { cover: 52662294806719, hover: 52662294773951 },
  'contrast-raglan-sleeve-baseball-jacket': { cover: 42604244762815, hover: 42604244795583 },
  'flared-sweatpants-3': { cover: 42604310069439, hover: 42604310102207 },
  'flared-sweatpants': { cover: 42604230475967, hover: 42604230508735 },
  'side-stripe-straight-leg-pants-7': { cover: 42604286279871, hover: 42604286312639 },
  'side-stripe-straight-leg-pants-1': { cover: 42604125814975, hover: 42604125847743 },
  'rival-v-neck-crew': { cover: 43508980580543, hover: 43508980613311 },
  'v-neck-contrast-collar-boxy-sweatshirt': { cover: 42604326518975, hover: 42604326551743 },
  'stush-high-collar-raw-edge-crew': { cover: 43519190040767, hover: 43519190073535 },
  'cut-off-mock-crew': { cover: 43508983759039, hover: 43508983791807 },
  'contrast-collar-short-sleeve-polo-shirt-3': { cover: 42604361515199, hover: 42604361547967 },
  'contrast-collar-short-sleeve-polo-shirt': { cover: 42604308693183, hover: 42604308725951 },
  'stush-hardware-washed-studded-tee': { cover: 43519178309823, hover: 43519178342591 },
  'studded-wash-tee': { cover: 43508985659583, hover: 43508985692351 },
  'women-s-cropped-dolman-t-shirt-17': { cover: 42604223692991, hover: 42604223725759 },
  'women-s-cropped-dolman-t-shirt-15': { cover: 42604220154047, hover: 42604220186815 },
  'contrast-side-stripe-fleece-cropped-track-jacket': { cover: 42604312592575, hover: 42604312625343 },
  'contrast-side-stripe-fleece-track-jacket': { cover: 42604310757567, hover: 42604310724799 },
};

export function stushName(product) {
  const named = STUSH_NAMES[product?.handle];
  if (named) return named;
  return String(product?.title || 'STUSH piece')
    .replace(/^stush\s*[—–-]\s*/i, '')
    .replace(/^stush\s+/i, '')
    .trim() || 'STUSH piece';
}

function byId(product, id) {
  if (!id) return null;
  return (product?.images || []).find(image => String(image.id) === String(id)) || null;
}

export function coverOverride(product) {
  const entry = STUSH_COVERS[product?.handle];
  if (!entry) return null;
  const cover = byId(product, entry.cover);
  if (!cover) return null;
  return { cover, hover: byId(product, entry.hover) };
}

// The color whose photos the card is showing, so quick-add starts on what the
// customer is looking at.
export function coverColor(product, coverImage) {
  if (!coverImage) return null;
  const colorIndex = (product?.options || []).findIndex(option => /colou?r/i.test(option?.name || ''));
  if (colorIndex < 0) return null;
  const images = product?.images || [];
  const position = images.findIndex(image => String(image.id) === String(coverImage.id));
  const direct = (product?.variants || []).find(variant =>
    String(variant.image_id || variant.featured_image?.id || '') === String(coverImage.id));
  if (direct) return direct[`option${colorIndex + 1}`] || null;
  // Front/back pairs: the variant image is usually the even slot of the pair.
  const partner = position >= 0 ? images[position % 2 === 0 ? position + 1 : position - 1] : null;
  const viaPartner = partner && (product?.variants || []).find(variant =>
    String(variant.image_id || variant.featured_image?.id || '') === String(partner.id));
  if (viaPartner) return viaPartner[`option${colorIndex + 1}`] || null;
  const values = product.options[colorIndex]?.values || [];
  if (position >= 0 && values.length && images.length % values.length === 0) {
    return values[Math.floor(position / (images.length / values.length))] || null;
  }
  return null;
}
