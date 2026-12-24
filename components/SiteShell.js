import { business, formatPhone } from '@/lib/business';
import Footer from './Footer';
import Header from './Header';
import TabBar from './TabBar';

// Header, footer and tab bar of the public website. The admin has its own.
export default function SiteShell({ children }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <TabBar />
      <noscript><p className="wrap">Search and booking need JavaScript. Call us on {formatPhone(business.phones[0])} to book.</p></noscript>
    </>
  );
}
