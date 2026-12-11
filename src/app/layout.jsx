import './globals.css';
import './merchandising.css';
import './extreme-flagship.css';
import './experience.css';
import './stush-fixes.css';
import './stush-pages-v2.css';
import './production-refinement.css';
import './stush-visual-standard.css';
import './category-editorial.css';
import './qa-fixes.css';
import './campaign-refresh.css';
import './house-world-v2.css';
import './release-qa-fixes.css';
import './density-pass.css';
import './commerce-corrections.css';
import './stush-intake-directory.css';
import './shop-first.css';
import './install-prompt.css';
import './bag-and-sale.css';
import './winter.css';
import { Bodoni_Moda, DM_Mono, DM_Sans } from 'next/font/google';
import MobileMenu from '@/components/MobileMenu';
import NavScroll from '@/components/NavScroll';
import ExperienceLayer from '@/components/ExperienceLayer';
import InstallAppPrompt from '@/components/InstallAppPrompt';
import { CartProvider } from '@/components/CartProvider';
import CartDrawer, { BagButton } from '@/components/CartDrawer';
import Snowfall from '@/components/Snowfall';

const serif = Bodoni_Moda({ subsets: ['latin'], weight: ['400','500','600','700'], style: ['normal','italic'], variable: '--font-stush-serif', display: 'swap' });
const sans = DM_Sans({ subsets: ['latin'], weight: ['300','400','500','700'], variable: '--font-stush-sans', display: 'swap' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['300','400','500'], variable: '--font-stush-mono', display: 'swap' });

export const metadata = {
  metadataBase: new URL('https://stushusa.com'),
  title: 'STUSH — Dressed for the Room',
  description: 'An editorial fashion house from Atlanta. Limited pieces, sharp tailoring, street intelligence and clothes designed to hold a room.',
  applicationName:'STUSH',
  appleWebApp:{capable:true,title:'STUSH',statusBarStyle:'black-translucent'},
  icons:{icon:[{url:'/api/pwa-icon?size=192',sizes:'192x192',type:'image/png'},{url:'/api/pwa-icon?size=512',sizes:'512x512',type:'image/png'}],apple:[{url:'/api/pwa-icon?size=180',sizes:'180x180',type:'image/png'}]},
  openGraph: { title: 'STUSH — Dressed for the Room', description: 'An editorial fashion house from Atlanta.', type: 'website', url: 'https://stushusa.com', images: ['/campaigns/stush-real-product.png'] },
};
export const viewport={themeColor:'#111111',colorScheme:'dark',width:'device-width',initialScale:1,viewportFit:'cover'};

const NAV = [
  { label: 'Shop', href: '/shop' },
  { label: 'Women', href: '/collections/women' },
  { label: 'Collections', href: '/collections' },
  { label: 'Lookbook', href: '/lookbook' },
  { label: 'Journal', href: '/journal' },
];
const ANNOUNCE_LINES = ['Winter Sale — 25% off everything','Buy one, get one 50% off','From Atlanta. For the World.','The Society receives first access'];

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
        <ExperienceLayer />
        <aside className="announce" aria-label="Site announcements"><div className="announce__track">{[0,1].map(loop=><span key={loop} aria-hidden={loop===1}>{ANNOUNCE_LINES.map((line,i)=><span className="announce__item" key={`${loop}-${i}`}>{line}<span className="announce__dot"/></span>)}</span>)}</div></aside>
        <NavScroll />
        <nav className="nav" aria-label="Primary">
          <a href="/" className="nav__logo">STUSH</a>
          <ul className="nav__links">{NAV.map(n=><li key={n.label}><a href={n.href} className="nav__link">{n.label}</a></li>)}<li><BagButton /></li></ul>
          <BagButton className="nav__link nav__link--bag nav__bag-mobile" />
          <MobileMenu />
        </nav>
        <main>{children}</main>
        <Snowfall />
        <CartDrawer />
        <InstallAppPrompt />
        <footer className="footer">
          <div className="footer__top">
            <div><div className="footer__brand">STUSH</div><p className="footer__desc">An editorial house from Atlanta. Pieces for the room, the runway and the people who refuse to dress for everyone else.</p></div>
            <div><div className="footer__heading">Shop</div><a href="/shop" className="footer__link">The Wardrobe</a><a href="/collections/women" className="footer__link">Women</a><a href="/collections/outerwear" className="footer__link">Outerwear</a><a href="/ambassadors" className="footer__link">Become an Ambassador</a><a href="/cart" className="footer__link">Your Bag</a><a href="/collections" className="footer__link">Collections</a></div>
            <div><div className="footer__heading">Editorial</div><a href="/lookbook" className="footer__link">Lookbook</a><a href="/journal" className="footer__link">Journal</a><a href="/#society" className="footer__link">The Society</a></div>
            <div><div className="footer__heading">House</div><a href="/forms/inquiry" className="footer__link">Client Services</a><a href="/forms/influencer" className="footer__link">Creative Partnerships</a><a href="/forms/sponsor" className="footer__link">Brand Partnerships</a><span className="footer__link">Atlanta · Global Delivery</span></div>
          </div>
          <div className="footer__bottom"><span className="footer__copy">© {new Date().getFullYear()} STUSH — DRESSED FOR THE ROOM</span><span className="footer__copy">A KOLLECTIVE COMPANY · ATLANTA</span></div>
        </footer>
        </CartProvider>
      </body>
    </html>
  );
}
