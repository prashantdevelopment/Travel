import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { CallBand, DemoTag, Stone } from '@/components/contact';
import { ActionBar, Facts, FaqList, Head, More, PackageCard, PageTop } from '@/components/ui';
import { cabsTo } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { getSite } from '@/lib/getSite';
import { distance, pickupTowns, routeCity, routeDays, routeFares, routeHref, routeQuestions } from '@/lib/routes';
import { faqSchema, routeSchema } from '@/lib/schema';

export const generateStaticParams = async () => (await getSite()).awayCities.map(({ id }) => ({ route: routeHref(id).split('/').pop() }));

export async function generateMetadata({ params }) {
  const site = await getSite();
  const city = routeCity(site, (await params).route);
  return city ? { title: `Zirakpur and Chandigarh to ${city.name} taxi`, description: `Cab to ${city.name} from ${pickupTowns(site)}, ${distance(city)}. One way and round trip fares for every car, picked up at your door.` } : {};
}

export default async function RoutePage({ params }) {
  const site = await getSite();
  const city = routeCity(site, (await params).route);
  if (!city) notFound();
  const { name, km, hours } = city;
  const t = site.textOf('route');
  const named = (text) => text.replaceAll('{city}', name);
  const fares = routeFares(site, city);
  const days = routeDays(km);
  const places = site.places.filter((p) => p.city === city.id);
  const packages = site.packages.filter((p) => p.to === city.id).slice(0, 3);
  const others = site.awayCities.filter((c) => c.id !== city.id).sort((a, b) => (b.group === city.group) - (a.group === city.group)).slice(0, 6);
  const questions = routeQuestions(site, city);
  const trail = [['Cabs', '/cabs'], [`Zirakpur to ${name}`]];
  const from = fares.reduce((a, b) => (b.oneWay < a.oneWay ? b : a));

  return (
    <>
      <JsonLd data={routeSchema(site, city)} />
      <JsonLd data={faqSchema(questions)} />
      <PageTop title={named(t.title)} text={`${name} is ${distance(city)} from Zirakpur. ${named(t.text)}`} trail={trail} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <Facts items={[[`${km} km`, 'from Zirakpur by road'], ...(hours ? [[`About ${hours} hours`, 'driving time']] : []), ['One way', 'no charge for an empty return'], ['Your door', `in ${pickupTowns(site)}`]]} />
          <div>
            <h2>{named(t.faresTitle)} <DemoTag /></h2>
            <table className="table">
              <caption className="sr">Taxi fares from Zirakpur to {name}</caption>
              <thead><tr><th scope="col">Car</th><td>One way</td><td>Round trip<small>{days === 1 ? 'same day' : `${days} days`}</small></td></tr></thead>
              <tbody>{fares.map(({ car, oneWay, roundTrip }) => <tr key={car.id}><th scope="row">{car.name}<small>{car.seats} seats</small></th><td><b>{rupees(oneWay)}</b></td><td><b>{rupees(roundTrip)}</b></td></tr>)}</tbody>
            </table>
          </div>
          <div><h2>{named(t.askTitle)}</h2><FaqList items={questions} /></div>
        </div>
        <aside className="panel stick">
          <h2>Book this route</h2>
          <div className="side-btns">
            <Link className="btn btn-y btn-w" href={cabsTo(city.id)} prefetch={false}>Choose a car</Link>
            {places.map((p) => <Link key={p.id} className="btn btn-l btn-w" href={`/destinations/${p.id}`}>What to see in {p.name}</Link>)}
          </div>
        </aside>
      </div></section>
      {packages.length > 0 && <section className="sec band"><div className="wrap"><Head title="Tours on this route" link={<More href="/packages">All packages</More>} /><div className="rail to-grid">{packages.map((p) => <PackageCard key={p.id} pkg={p} />)}</div></div></section>}
      <section className="sec"><div className="wrap">
        <Head title="Other routes" link={<More href="/cabs">All routes</More>} tag={<DemoTag />} />
        <div className="rail stones">{others.map((c) => <Stone key={c.id} city={c} />)}</div>
        <div className="ground" aria-hidden="true" />
      </div></section>
      <CallBand texts={t} />
      <ActionBar><div className="price"><b>{rupees(from.oneWay)}</b><small>one way from{site.settings.demo ? ', demo fare' : ''}</small></div><Link className="btn btn-y" href={cabsTo(city.id)} prefetch={false}>Choose a car</Link></ActionBar>
    </>
  );
}
