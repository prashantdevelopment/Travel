import Link from 'next/link';
import { askLink, business, formatPhone, mapLink, telLink } from '@/lib/business';
import { distanceKm, popularCities } from '@/lib/cities';
import { todayISO } from '@/lib/dates';
import { cabsTo } from '@/lib/fare';
import { currentOffers } from '@/lib/packages';
import { Brand, Icon, Mark, external } from './ui';

const travel = [['/cabs', 'Outstation cabs'], ['/cabs/daily', 'Daily rides'], ['/plan', 'Plan a trip'], ['/packages', 'Tour packages'], ['/chardham', 'Chardham Yatra'], ...(currentOffers().length ? [['/offers', 'Offers']] : [])];
const company = [['/about', 'About us'], ['/fleet', 'Our cars'], ['/destinations', 'Destinations'], ['/help', 'Help'], ['/contact', 'Contact']];

const Links = ({ title, items }) => (
  <nav aria-label={title}><h2>{title}</h2><ul>{items.map(([href, text]) => <li key={href}><Link href={href}>{text}</Link></li>)}</ul></nav>
);

// Popular routes are set like the distance boards over Indian highways.
export default function Footer() {
  return (
    <footer className="foot on-dark">
      <div className="road-line" aria-hidden="true" />
      <div className="wrap">
        <div className="foot-top">
          <div><Brand white /><p>Cabs, tours and yatra trips from Zirakpur, Chandigarh, Mohali and Panchkula.</p></div>
          <div className="foot-call">
            {business.phones.map((phone) => <a key={phone} href={telLink(phone)}><Icon name="call" />{formatPhone(phone)}</a>)}
            <a href={askLink('I want to book a taxi.')} {...external}><Mark name="wa" />WhatsApp</a>
          </div>
        </div>
        <div className="foot-main">
          <nav className="board" aria-label="Popular routes"><h2>Zirakpur to</h2><ul>{popularCities.map((c) => <li key={c.id}><Link href={cabsTo(c.id)}><b>{c.name}</b><span>{distanceKm('zirakpur', c.id)} km</span></Link></li>)}</ul></nav>
          <Links title="Travel" items={travel} />
          <Links title="Company" items={company} />
          <div className="foot-office"><h2>Office</h2><p>{business.address}</p><a className="more" href={mapLink} {...external}>Get directions</a></div>
        </div>
        <div className="foot-end">
          <p>© {todayISO().slice(0, 4)} {business.name}</p>
          <ul className="social">
            <li><Link href="/credits">Photo credits</Link></li>
            <li><a href={business.instagram} {...external}><Mark name="ig" />Instagram</a></li>
            <li><a href={business.facebook} {...external}><Mark name="fb" />Facebook</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
