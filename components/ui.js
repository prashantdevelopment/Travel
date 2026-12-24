// Small pieces shared by every page. No state here, so server and client components can both use them.
import Link from 'next/link';
import { askLink, business, mapEmbed, telLink } from '@/lib/business';
import { DEMO_RATES } from '@/lib/cabs';
import { findCity, distanceKm } from '@/lib/cities';
import { guestPhotos } from '@/lib/content';
import { cabsTo, lowestFare } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { onOffer, priceOf } from '@/lib/packages';

export const external = { target: '_blank', rel: 'noopener noreferrer' };

export const Icon = ({ name }) => <span className="mi" aria-hidden="true">{name}</span>;

// name: wa, fb or ig (see Sprite)
export const Mark = ({ name }) => <svg className="logo-i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href={`#i-${name}`} /></svg>;

export const Photo = ({ pic, alt = '', sizes = '(min-width: 1000px) 380px, 90vw', first }) => (
  // Already sized and compressed in two widths, so next/image would only add a second conversion.
  <img src={`/img/${pic}-640.webp`} srcSet={`/img/${pic}-640.webp 640w, /img/${pic}-1400.webp 1400w`} sizes={sizes} alt={alt} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" />
);

export const Brand = ({ white, note = 'Taxi and tours', ...props }) => (
  <Link className="brand" href="/" aria-label={`${business.name}, home`} {...props}>
    <svg aria-hidden="true"><use href={white ? '#i-mark-w' : '#i-mark'} /></svg>
    <span><b>{business.name}</b><small>{note}</small></span>
  </Link>
);

export const Tag = ({ children }) => <span className="tag">{children}</span>;
export const DemoTag = ({ children = 'Demo fares' }) => (DEMO_RATES ? <Tag>{children}</Tag> : null);

export const More = ({ href, children }) => <Link className="more" href={href}>{children}</Link>;

export const Head = ({ title, text, link, tag }) => (
  <div className="head"><h2>{title}{tag && <> {tag}</>}</h2>{link}{text && <p>{text}</p>}</div>
);

// trail: [text, href] pairs after Home; the last one has no href
export const Crumbs = ({ trail }) => (
  <nav className="crumb" aria-label="Breadcrumb">
    <Link href="/">Home</Link>
    {trail.map(([text, href]) => [
      <span key={`${text}/`} aria-hidden="true">/</span>,
      href ? <Link key={text} href={href}>{text}</Link> : <span key={text} aria-current="page">{text}</span>,
    ])}
  </nav>
);

export const PageTop = ({ title, text, trail, narrow }) => (
  <div className={`wrap page-top${narrow ? ' narrow' : ''}`}>{trail && <Crumbs trail={trail} />}<h1>{title}</h1>{text && <p>{text}</p>}</div>
);

export const Cover = ({ pic, alt, trail }) => (
  <div className="wrap cover-top"><Crumbs trail={trail} /><div className="cover"><Photo pic={pic} alt={alt} sizes="(min-width: 1200px) 1136px, 100vw" first /></div></div>
);

export const CallButton = ({ className = 'btn btn-l' }) => <a className={className} href={telLink()}><Icon name="call" />Call us</a>;

export const AskButton = ({ text, children, className = 'btn btn-l' }) => <a className={className} href={askLink(text)} {...external}><Mark name="wa" />{children}</a>;

export const CallBand = ({ title = 'Rather talk to someone?', text = 'Tell us where you are going. We suggest the car and share the fare.' }) => (
  <section className="call"><div className="wrap">
    <div><h2>{title}</h2><p>{text}</p></div>
    <div className="btns even"><CallButton className="btn btn-n" /><AskButton text="I want to book a taxi.">WhatsApp</AskButton></div>
  </div></section>
);

export const Facts = ({ items, className = '' }) => <ul className={`facts ${className}`}>{items.map(([value, label]) => <li key={label}><b>{value}</b><span>{label}</span></li>)}</ul>;

export const Ticks = ({ items }) => <ul className="ticks">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export const FaqList = ({ items }) => (
  <div className="faq">{items.map(({ q, a }) => <details key={q}><summary>{q}<Icon name="expand_more" /></summary><p>{a}</p></details>)}</div>
);

// stops: "Place: note" lines
export const Road = ({ stops }) => (
  <ol className="road">
    {stops.map((stop, i) => {
      const [place, note] = stop.split(/: (.*)/);
      return <li key={stop} className={i && i < stops.length - 1 ? 'stop' : undefined}><b>{place}</b><span>{note}</span></li>;
    })}
  </ol>
);

export const HowSteps = ({ steps }) => <ol className="how">{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>;

export const bookingSteps = [
  ['Search and choose a car', 'Enter your route and date. You see every car with its fare.'],
  ['Send us the booking', 'Fill in your pickup details and send them on WhatsApp.'],
  ['We confirm and arrive', 'We call to confirm the car and fare. The driver comes to your door.'],
];

export const CarName = ({ model }) => <h3>{model.name}{model.demoModel && <> <Tag>Demo car</Tag></>}</h3>;

export const Specs = ({ model }) => <span className="specs"><span><Icon name="person" />{model.seats} + driver</span><span><Icon name="luggage" />{model.bags} bags</span></span>;

export const PackagePrice = ({ pkg, short }) => {
  if (!pkg.price) return <div className="price"><b>On request</b><small>fare for your dates</small></div>;
  return (
    <div className="price">
      {onOffer(pkg) && !short && <><s>{rupees(pkg.price)}</s> <span className="save">Save {rupees(pkg.price - pkg.offer.price)}</span></>}
      <b>{rupees(priceOf(pkg))}</b><small>{pkg.per}</small>
    </div>
  );
};

export const PackageCard = ({ pkg }) => (
  <article className="card">
    <div className="pic"><Photo pic={pkg.pic} alt={pkg.alt} /></div>
    <div className="card-in">
      <p className="small muted">{pkg.stay}</p>
      <h3><Link href={`/packages/${pkg.id}`}>{pkg.name}</Link></h3>
      <p className="muted">{pkg.line}</p>
      <div className="card-foot"><PackagePrice pkg={pkg} /></div>
    </div>
  </article>
);

export const PlaceCard = ({ place, href = `/destinations/${place.id}` }) => (
  <Link className="place" href={href}><div className="pic"><Photo pic={place.pic} alt={place.alt} /></div><div><h3>{place.name}</h3><p>{place.line}</p></div></Link>
);

export const Stone = ({ city }) => (
  <Link className="stone" href={cabsTo(city.id)}>
    <span className="stone-cap">Zirakpur to</span>
    <span className="stone-in"><b>{city.name}</b><strong>{distanceKm('zirakpur', city.id)} <small>km</small></strong><span>from <i>{rupees(lowestFare(city.id))}</i></span></span>
  </Link>
);

export const GuestPhotos = () => (
  <div className="rail shots">{guestPhotos.map((g) => <figure key={g.pic}><Photo pic={g.pic} alt={g.alt} sizes="(min-width: 1000px) 280px, 62vw" /></figure>)}</div>
);

export const OfficeMap = () => <div className="map"><iframe title="Map of our office in Baltana, Zirakpur" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapEmbed} /></div>;

export const Sum = ({ rows, total }) => (
  <dl className="sum">
    {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    {total && <div className="total"><dt>{total[0]}</dt><dd>{total[1]}</dd></div>}
  </dl>
);

// The bar with one main action that replaces the tab bar on phones. Put it last on the page.
export const ActionBar = ({ children }) => <div className="cta">{children}</div>;

// One field: label, control and error, tied together for screen readers.
export const Field = ({ id, label, optional, error, full, children }) => (
  <div className={`ff${full ? ' full' : ''}`}>
    <label htmlFor={id}>{label}{optional && <i> (optional)</i>}</label>
    {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-e` : undefined })}
    {error && <p className="err" id={`${id}-e`}>{error}</p>}
  </div>
);

export const cityName = (id) => findCity(id).name;
