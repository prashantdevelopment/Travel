import { formatPhone } from '@/lib/business';
import { forBrowser } from '@/lib/catalog';
import { getSite } from '@/lib/getSite';
import Footer from './Footer';
import Header from './Header';
import SiteContent from './SiteContent';
import TabBar from './TabBar';

// Header, footer and tab bar of the public website. The admin has its own.
export default async function SiteShell({ children }) {
  const site = await getSite();
  return (
    <SiteContent content={forBrowser(site)}>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <TabBar />
      <noscript><p className="wrap">Search and booking need JavaScript. Call us on {formatPhone(site.phones[0])} to book.</p></noscript>
    </SiteContent>
  );
}
