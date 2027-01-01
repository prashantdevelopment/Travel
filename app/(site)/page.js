import Link from 'next/link';
import Booker from '@/components/Booker';
import FareCalculator from '@/components/FareCalculator';
import MonthPicks from '@/components/MonthPicks';
import { AskButton, CallBand, DemoTag, Stone } from '@/components/contact';
import { FaqList, GuestPhotos, Head, HowSteps, Marked, More, PackageCard, Photo, Reviews, Road, Ticks, bookingSteps } from '@/components/ui';
import { todayISO } from '@/lib/dates';
import { business } from '@/lib/business';
import { getSite } from '@/lib/getSite';
import { photoSrc } from '@/lib/photos';
import { siteUrl } from '@/lib/site';

const services = [
  ['road', 'Outstation cabs', '/cabs'], ['sukhna', 'Daily pick and drop', '/cabs/daily'], ['manali', 'Tour packages', '/packages'],
  ['kedarnath', 'Chardham Yatra', '/chardham'], ['delhi', 'Delhi and airport', '/destinations/delhi'], ['car-tempo', 'Group travel', '/fleet'],
];

// Tells Google the name, phone and address of the business.
const businessData = ({ phones, settings }) => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'LocalBusiness', name: business.name, url: siteUrl, image: new URL(photoSrc(settings.heroPic, 1400), siteUrl).href, logo: `${siteUrl}/logo.svg`,
  telephone: phones.map((p) => `+91${p}`), email: settings.email || undefined, sameAs: [settings.facebook, settings.instagram].filter(Boolean),
  address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'Zirakpur', addressRegion: 'Punjab', addressCountry: 'IN' },
}).replaceAll('<', '\\u003c'); // the owner's words must not end the script

export default async function Home() {
  const site = await getSite();
  const { settings, picks, photos, reviews } = site;
  const today = todayISO();
  const offers = site.currentOffers(today);
  const tours = offers.length ? offers : site.packages.filter((p) => p.price);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: businessData(site) }} />
      <section className="hero on-dark">
        <div className="hero-pic"><Photo pic={settings.heroPic} sizes="100vw" first /></div>
        <div className="wrap hero-in">
          <h1><Marked text={settings.heroTitle} /></h1>
          <p className="lead">{settings.heroText}</p>
          <Booker />
        </div>
      </section>

      <section className="sec"><div className="wrap">
        <Head title="What do you need?" />
        <div className="svc">{services.map(([pic, text, href]) => <Link key={href} href={href}><span><Photo pic={pic} sizes="(min-width: 768px) 190px, 30vw" /></span>{text}</Link>)}</div>
      </div></section>

      <section className="sec rv"><div className="wrap">
        <Head title="Popular routes" text={`One way in a ${site.cheapestCar.name}. Tap a stone to see every car.`} link={<More href="/cabs">All routes</More>} tag={<DemoTag />} />
        <div className="rail stones">{site.popularCities.map((city) => <Stone key={city.id} city={city} />)}</div>
        <div className="ground" aria-hidden="true" />
      </div></section>

      <section className="sec band rv"><div className="wrap">
        <Head
          title={offers.length ? 'Tour offers' : 'Tour packages'}
          text={offers.length ? 'Lower prices on these tours for now.' : 'Short hill trips with a price per person.'}
          link={offers.length ? <More href="/offers">All offers</More> : <More href="/packages">All packages</More>}
        />
        <div className="rail to-grid">{tours.slice(0, 3).map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
      </div></section>

      {picks.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title="Where to go" text="Pick the month you are travelling." link={<More href="/destinations">All places</More>} />
        <MonthPicks picks={picks} month={+today.slice(5, 7) - 1} />
      </div></section>}

      <section className="sec rv"><div className="wrap plan-ad">
        <div className="pic"><Photo pic="road" alt="A motorbike on an open mountain road" sizes="(min-width: 900px) 560px, 100vw" /></div>
        <div>
          <h2>Plan the whole trip in one go</h2>
          <p className="muted">Choose the places, dates, people, car, hotel and budget. We send back a plan and one price.</p>
          <Ticks items={['Four short steps, about a minute', 'Everything reaches us in one WhatsApp message', 'You get a booking number to follow up']} />
          <Link className="btn btn-y" href="/plan">Plan my trip</Link>
        </div>
      </div></section>

      <section className="dham on-dark"><div className="dham-grid">
        <div className="dham-pic"><Photo pic="kedarnath" alt="Kedarnath temple with pilgrims in front of it" sizes="(min-width: 900px) 50vw, 100vw" /></div>
        <div className="wrap dham-in">
          <h2>Chardham Yatra by road</h2>
          <p>All four temples in one journey of 10 to 12 days, from your door and back. The season runs from late April or May until the temples close for winter.</p>
          <Road stops={site.findPackage('chardham-yatra').stops} />
          <div className="btns even">
            <Link className="btn btn-y" href="/chardham">See the plan</Link>
            <AskButton className="btn btn-g" text="please share the fare for the Chardham Yatra for my dates.">Ask the fare</AskButton>
          </div>
        </div>
      </div></section>

      <section className="sec rv"><div className="wrap">
        <Head title="Which car do you need?" text="Tell us how many people. We suggest the car and a rough fare." link={<More href="/fleet">All cars</More>} />
        <FareCalculator />
      </div></section>

      <section className="sec band rv"><div className="wrap"><Head title="How booking works" /><HowSteps steps={bookingSteps} /></div></section>

      {reviews.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title="What travellers say" />
        <Reviews items={reviews} />
      </div></section>}

      {photos.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title="From our trips" text="Photos shared by people who travelled with us." link={<More href="/about">About us</More>} />
        <GuestPhotos photos={photos} />
      </div></section>}

      <section className="sec rv"><div className="wrap">
        <Head title="Good to know" link={<More href="/help">All questions</More>} />
        <FaqList items={site.faqs.filter((f) => f.home)} />
      </div></section>

      <CallBand />
    </>
  );
}
