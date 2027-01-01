import { Archivo, Mukta } from 'next/font/google';
import localFont from 'next/font/local';
import Sprite from '@/components/Sprite';
import { business } from '@/lib/business';
import { siteUrl } from '@/lib/site';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-archivo' });
const mukta = Mukta({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-mukta' });
// Material Symbols Rounded (Apache 2.0), cut down to the icons this site uses. A new icon needs a new file.
const icons = localFont({ src: './fonts/icons.woff2', display: 'block', variable: '--font-icons' });

export const metadata = {
  metadataBase: new URL(siteUrl),
  creator: 'NxtFolds',
  alternates: { canonical: './' },
  openGraph: { type: 'website', siteName: business.name, locale: 'en_IN', url: './' },
  twitter: { card: 'summary_large_image' },
  title: { default: 'Taxi service in Zirakpur, Chandigarh and Mohali | Dhruv Fine Trip', template: '%s | Dhruv Fine Trip' },
  description: 'Book a taxi in Zirakpur, Chandigarh, Mohali or Panchkula: one way and round trip cabs, tour packages and the Chardham Yatra, from a local office in Baltana.',
};

export const viewport = { themeColor: '#fffdf8', viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${mukta.variable} ${icons.variable}`}>
      <body>
        <Sprite />
        {children}
      </body>
    </html>
  );
}
