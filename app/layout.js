import { Archivo, Mukta } from 'next/font/google';
import localFont from 'next/font/local';
import Header from '@/components/Header';
import TabBar from '@/components/TabBar';
import Footer from '@/components/Footer';
import Sprite from '@/components/Sprite';
import { business, formatPhone } from '@/lib/business';
import { siteUrl } from '@/lib/site';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-archivo' });
const mukta = Mukta({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-mukta' });
// Material Symbols Rounded (Apache 2.0), cut down to the icons this site uses. A new icon needs a new file.
const icons = localFont({ src: './fonts/icons.woff2', display: 'block', variable: '--font-icons' });

export const metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: business.name, locale: 'en_IN', url: './' },
  twitter: { card: 'summary_large_image' },
  title: { default: 'Dhruv Fine Trip | Taxi and tours from Zirakpur, Chandigarh and Mohali', template: '%s | Dhruv Fine Trip' },
  description: 'One way and round trip cabs, tour packages and the Chardham Yatra from Zirakpur, Chandigarh, Mohali and Panchkula.',
};

export const viewport = { themeColor: '#fffdf8', viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${mukta.variable} ${icons.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Sprite />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <TabBar />
        <noscript><p className="wrap">Search and booking need JavaScript. Call us on {formatPhone(business.phones[0])} to book.</p></noscript>
      </body>
    </html>
  );
}
