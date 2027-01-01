import Link from 'next/link';
import Booker from '@/components/Booker';
import FareCalculator from '@/components/FareCalculator';
import MonthPicks from '@/components/MonthPicks';
import { AskButton, CallBand, DemoTag, Stone } from '@/components/contact';
import { FaqList, GuestPhotos, Head, HowSteps, Marked, More, PackageCard, Photo, Reviews, Road, Ticks } from '@/components/ui';
import { todayISO } from '@/lib/dates';
import { business } from '@/lib/business';
import { getSite } from '@/lib/getSite';
import { tiles } from '@/lib/pageTexts';
import { photoSrc } from '@/lib/photos';
import { siteUrl } from '@/lib/site';

// Tells Google the name, phone and address of the business.
const businessData = ({ phones, settings }) => JSON.stringify({
  '@context': 'https://schema.org', '@type': 'LocalBusiness', name: business.name, url: siteUrl, image: new URL(photoSrc(settings.heroPic, 1400), siteUrl).href, logo: `${siteUrl}/logo.svg`,
  telephone: phones.map((p) => `+91${p}`), email: settings.email || undefined, sameAs: [settings.facebook, settings.instagram].filter(Boolean),
  address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'Zirakpur', addressRegion: 'Punjab', addressCountry: 'IN' },
}).replaceAll('<', '\\u003c'); // the owner's words must not end the script

export default async function Home() {
  const site = await getSite();
  const { settings, picks, photos, reviews } = site;
  const t = site.textOf('home');
  const shared = site.textOf('shared');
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
        <Head title={t.tilesTitle} />
        <div className="svc">{tiles.map((href, i) => <Link key={href} href={href}><span><Photo pic={t[`tile${i + 1}Pic`]} sizes="(min-width: 768px) 190px, 30vw" /></span>{t[`tile${i + 1}`]}</Link>)}</div>
      </div></section>

      <section className="sec rv"><div className="wrap">
        <Head title={t.routesTitle} text={t.routesText.replace('{car}', site.cheapestCar.name)} link={<More href="/cabs">All routes</More>} tag={<DemoTag />} />
        <div className="rail stones">{site.popularCities.map((city) => <Stone key={city.id} city={city} />)}</div>
        <div className="ground" aria-hidden="true" />
      </div></section>

      <section className="sec band rv"><div className="wrap">
        <Head
          title={offers.length ? t.offersTitle : t.toursTitle}
          text={offers.length ? t.offersText : t.toursText}
          link={offers.length ? <More href="/offers">All offers</More> : <More href="/packages">All packages</More>}
        />
        <div className="rail to-grid">{tours.slice(0, 3).map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
      </div></section>

      {picks.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title={t.picksTitle} text={t.picksText} link={<More href="/destinations">All places</More>} />
        <MonthPicks picks={picks} month={+today.slice(5, 7) - 1} />
      </div></section>}

      <section className="sec rv"><div className="wrap plan-ad">
        <div className="pic"><Photo pic={t.planPic} alt={t.planPicAlt} sizes="(min-width: 900px) 560px, 100vw" /></div>
        <div>
          <h2>{t.planTitle}</h2>
          <p className="muted">{t.planText}</p>
          <Ticks items={t.planPoints} />
          <Link className="btn btn-y" href="/plan">Plan my trip</Link>
        </div>
      </div></section>

      <section className="dham on-dark"><div className="dham-grid">
        <div className="dham-pic"><Photo pic={t.dhamPic} alt={t.dhamPicAlt} sizes="(min-width: 900px) 50vw, 100vw" /></div>
        <div className="wrap dham-in">
          <h2>{t.dhamTitle}</h2>
          <p>{t.dhamText}</p>
          <Road stops={site.findPackage('chardham-yatra').stops} />
          <div className="btns even">
            <Link className="btn btn-y" href="/chardham">See the plan</Link>
            <AskButton className="btn btn-g" text="please share the fare for the Chardham Yatra for my dates.">Ask the fare</AskButton>
          </div>
        </div>
      </div></section>

      <section className="sec rv"><div className="wrap">
        <Head title={t.carTitle} text={t.carText} link={<More href="/fleet">All cars</More>} />
        <FareCalculator />
      </div></section>

      <section className="sec band rv"><div className="wrap"><Head title={shared.stepsTitle} /><HowSteps steps={shared.steps} /></div></section>

      {reviews.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title={t.reviewsTitle} />
        <Reviews items={reviews} />
      </div></section>}

      {photos.length > 0 && <section className="sec rv"><div className="wrap">
        <Head title={t.photosTitle} text={t.photosText} link={<More href="/about">About us</More>} />
        <GuestPhotos photos={photos} />
      </div></section>}

      <section className="sec rv"><div className="wrap">
        <Head title={t.faqTitle} link={<More href="/help">All questions</More>} />
        <FaqList items={site.faqs.filter((f) => f.home)} />
      </div></section>

      <CallBand texts={shared} />
    </>
  );
}
