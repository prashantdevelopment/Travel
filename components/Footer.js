import Link from 'next/link';
import { business, formatPhone } from '@/lib/business';
import { todayISO } from '@/lib/dates';
import { cabsTo } from '@/lib/fare';
import { getSite } from '@/lib/getSite';
import { Brand, Icon, Mark, external } from './ui';

const travel = (offers) => [['/cabs', 'Outstation cabs'], ['/cabs/daily', 'Daily rides'], ['/plan', 'Plan a trip'], ['/packages', 'Tour packages'], ['/chardham', 'Chardham Yatra'], ...(offers ? [['/offers', 'Offers']] : [])];
const company = [['/about', 'About us'], ['/fleet', 'Our cars'], ['/destinations', 'Destinations'], ['/help', 'Help'], ['/contact', 'Contact']];

const Links = ({ title, items }) => (
  <nav aria-label={title}><h2>{title}</h2><ul>{items.map(([href, text]) => <li key={href}><Link href={href}>{text}</Link></li>)}</ul></nav>
);

// Popular routes are set like the distance boards over Indian highways.
export default async function Footer() {
  const { textOf, settings, phones, popularCities, currentOffers, telLink, askLink, mapLink } = await getSite();
  return (
    <footer className="foot on-dark">
      <div className="road-line" aria-hidden="true" />
      <div className="wrap">
        <div className="foot-top">
          <div><Brand white /><p>{textOf('shared').footer}</p></div>
          <div className="foot-call">
            {phones.map((phone) => <a key={phone} href={telLink(phone)}><Icon name="call" />{formatPhone(phone)}</a>)}
            <a href={askLink('I want to book a taxi.')} {...external}><Mark name="wa" />WhatsApp</a>
          </div>
        </div>
        <div className="foot-main">
          <nav className="board" aria-label="Popular routes"><h2>Zirakpur to</h2><ul>{popularCities.map((c) => <li key={c.id}><Link href={cabsTo(c.id)} prefetch={false}><b>{c.name}</b><span>{c.km} km</span></Link></li>)}</ul></nav>
          <Links title="Travel" items={travel(currentOffers().length)} />
          <Links title="Company" items={company} />
          <div className="foot-office"><h2>Office</h2><p>{settings.address}</p>{settings.email && <p><a className="more" href={`mailto:${settings.email}`}>{settings.email}</a></p>}<a className="more" href={mapLink} {...external}>Get directions</a></div>
        </div>
        <div className="foot-end">
          <p>© {todayISO().slice(0, 4)} {business.name}</p>
          <p>Website by <a href="https://nxtfolds.com" {...external}>NxtFolds</a></p>
          <ul className="social">
            {settings.instagram && <li><a href={settings.instagram} {...external}><Mark name="ig" />Instagram</a></li>}
            {settings.facebook && <li><a href={settings.facebook} {...external}><Mark name="fb" />Facebook</a></li>}
          </ul>
        </div>
      </div>
    </footer>
  );
}
