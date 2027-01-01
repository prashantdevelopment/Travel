'use client';

// Small pieces that show the owner's phone, WhatsApp or fares, for server and browser parts alike.
import Link from 'next/link';
import { lowestFare } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { routeHref } from '@/lib/routes';
import { useSite } from './SiteContent';
import { Icon, Mark, Tag, external } from './ui';

export const DemoTag = ({ children = 'Demo fares' }) => (useSite().settings.demo ? <Tag>{children}</Tag> : null);

export const CallButton = ({ className = 'btn btn-l' }) => <a className={className} href={useSite().telLink()}><Icon name="call" />Call us</a>;

// `text` is a short sentence. `message` is a whole one, from buildMessage.
export function AskButton({ text, message, children, className = 'btn btn-l' }) {
  const { askLink, whatsappLink } = useSite();
  return <a className={className} href={message ? whatsappLink(message) : askLink(text)} {...external}><Mark name="wa" />{children}</a>;
}

// `texts` is a page with callTitle and callText (lib/pageTexts.js).
export const CallBand = ({ texts: { callTitle, callText } }) => (
  <section className="call"><div className="wrap">
    <div><h2>{callTitle}</h2>{callText && <p>{callText}</p>}</div>
    <div className="btns even"><CallButton className="btn btn-n" /><AskButton text="I want to book a taxi.">WhatsApp</AskButton></div>
  </div></section>
);

export function Stone({ city }) {
  const site = useSite();
  return (
    <Link className="stone" href={routeHref(city.id)} prefetch={false}>
      <span className="stone-cap">Zirakpur to</span>
      <span className="stone-in"><b>{city.name}</b><strong>{city.km} <small>km</small></strong><span>from <i>{rupees(lowestFare(site, city.id))}</i></span></span>
    </Link>
  );
}

export const OfficeMap = () => <div className="map"><iframe title="Map of our office" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={useSite().mapEmbed} /></div>;
