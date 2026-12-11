import { getCollections, getCollectionProducts } from '@/lib/shopify';
import SecondaryHouseFilm from '@/components/SecondaryHouseFilm';
import { STUSH_CATEGORIES, groupStushProducts, sortStushProducts } from '@/lib/stush-categories';
import { getCommerceLeadImage } from '@/lib/stush-merchandising';
import { STUSH_CATEGORY_CAMPAIGN, STUSH_HOUSE_WORLD } from '@/lib/stush-campaign-assets';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Collections — STUSH' };

const ALLOWED_HANDLES = ['stush'];

function leadSrc(product) {
  const image = getCommerceLeadImage(product);
  return image?.src || image?.url || null;
}

export default async function CollectionsPage() {
  const collections = await getCollections();
  const stush = collections.find(collection => ALLOWED_HANDLES.includes(collection.handle));
  const products = sortStushProducts(stush ? await getCollectionProducts(stush.id, 250) : []);
  const grouped = groupStushProducts(products);
  const categories = STUSH_CATEGORIES.map(category => ({
    ...category,
    products: grouped[category.key] || [],
    campaign: STUSH_CATEGORY_CAMPAIGN[category.key],
    fallbackImage: leadSrc(grouped[category.key]?.[0]),
  }));

  return (
    <>
      <header
        className="page-head page-head--collection page-head--collections-index stush-house-backdrop stush-house-backdrop--page-head"
        style={{ '--stush-house-bg': `url(${STUSH_HOUSE_WORLD.dressingRoom.src})` }}
      >
        <span className="page-head__crumb"><a href="/">STUSH</a> / Collections</span>
        <span className="page-head__season">FALL / WINTER 26</span>
        <h1 className="page-head__title">Shop by <em>Wardrobe</em></h1>
        <p className="collection-intro">Five rooms and one women’s edit: outerwear, hoodies & crews, jerseys & polos, tees & tanks and bottoms. Everything is 25% off for the Winter Sale.</p>
      </header>

      <section className="category-landing category-landing--v2 stush-campaign-art">
        <a className="category-landing__hero category-landing__hero--campaign" href="/shop" data-cursor="view">
          <img src={STUSH_HOUSE_WORLD.crystal.src} alt={STUSH_HOUSE_WORLD.crystal.alt} />
          <span className="category-landing__veil" />
          <span className="category-landing__copy">
            <small>THE HOUSE / FALL 26</small>
            <strong>The <em>Current Edit</em></strong>
            <span>{products.length} active pieces · enter the wardrobe</span>
          </span>
        </a>

        <div className="collections-motion-band stush-house-backdrop" style={{ '--stush-house-bg': `url(${STUSH_HOUSE_WORLD.rainyBoutique.src})` }}>
          <div className="collections-motion-band__copy"><span>HOUSE MOTION / COLLECTION INDEX</span><h2>FIVE ROOMS.<br/><em>ONE HOUSE.</em></h2><p>Every category keeps its own personality while the STUSH atmosphere connects the entire wardrobe.</p></div>
          <SecondaryHouseFilm compact label="STUSH secondary collection animation" />
        </div>

        <div className="category-landing__grid category-landing__grid--v2">
          {categories.map(category => {
            const src = category.campaign?.src || category.fallbackImage;
            const alt = category.campaign?.alt || category.label;
            return (
              <a key={category.key} href={`/collections/${category.key}`} className={`category-tile ${category.products.length ? '' : 'category-tile--empty'}`} data-cursor="view">
                {src && <img src={src} alt={alt} loading="lazy" />}
                <span className="category-landing__veil" />
                <span className="category-tile__copy">
                  <small>{category.eyebrow}</small>
                  <strong>{category.label}</strong>
                  <span>{category.products.length ? `${category.products.length} pieces` : 'Fall edit incoming'}</span>
                </span>
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}
