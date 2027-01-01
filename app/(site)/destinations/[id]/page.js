import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoTag } from '@/components/contact';
import { ActionBar, Cover, Facts, Head, More, PackageCard, PlaceCard, Ticks } from '@/components/ui';
import { cabsTo, lowestFare, priceFor } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { getSite } from '@/lib/getSite';
import { routeHref } from '@/lib/routes';

export const generateStaticParams = async () => (await getSite()).places.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const site = await getSite();
  const place = site.findPlace((await params).id);
  return place ? { title: `${place.name}: when to go and what to see`, description: `${place.line}. Best time to go: ${place.best}. ${site.findCity(place.city).km} km from Zirakpur by road, with cab fares.` } : {};
}

export default async function PlacePage({ params }) {
  const site = await getSite();
  const { places, carsBySize } = site;
  const place = site.findPlace((await params).id);
  if (!place) notFound();
  const { km, hours } = site.findCity(place.city);
  const carsBySeats = carsBySize.filter((c, i) => c.seats !== carsBySize[i - 1]?.seats); // one car for each number of seats
  const from = rupees(lowestFare(site, place.city));
  const trips = site.packages.filter((p) => p.to === place.city || p.stops.some((s) => s.startsWith(place.name)) || (place.id === 'rishikesh' && p.area === 'yatra')).slice(0, 3);
  const demo = site.settings.demo ? ', demo fare' : '';

  return (
    <>
      <Cover pic={place.pic} alt={place.alt} trail={[['Destinations', '/destinations'], [place.name]]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div><h1>{place.name}</h1><p>{place.about}</p></div>
          <Facts items={[[`${km} km`, 'from Zirakpur by road'], ...(hours ? [[`About ${hours} hours`, 'driving time']] : []), [place.best, 'best time to go'], [from, `one way from${demo}`]]} />
          {place.see.length > 0 && <div><h2>What to see</h2><Ticks items={place.see} /></div>}
        </div>
        <aside className="panel stick">
          <h2>One way fares <DemoTag>Demo</DemoTag></h2>
          <table className="table">
            <caption className="sr">One way fares to {place.name}</caption>
            <tbody>{carsBySeats.map((m) => <tr key={m.id}><th scope="row">{m.name}<small>{m.seats} seats</small></th><td><b>{rupees(priceFor(site, km, false, 1, m).total)}</b></td></tr>)}</tbody>
          </table>
          <div className="side-btns"><Link className="btn btn-y btn-w" href={cabsTo(place.city)} prefetch={false}>See all cars</Link><Link className="btn btn-l btn-w" href={routeHref(place.city)}>About this route</Link></div>
        </aside>
      </div></section>
      {trips.length > 0 && (
        <section className="sec band"><div className="wrap"><Head title={`Trips with ${place.name}`} /><div className="rail to-grid">{trips.map((p) => <PackageCard key={p.id} pkg={p} />)}</div></div></section>
      )}
      <section className="sec"><div className="wrap">
        <Head title="Other places" link={<More href="/destinations">All places</More>} />
        <div className="rail to-grid">{places.filter((p) => p.id !== place.id).slice(0, 3).map((p) => <PlaceCard key={p.id} place={p} />)}</div>
      </div></section>
      <ActionBar><div className="price"><b>{from}</b><small>one way{demo}</small></div><Link className="btn btn-y" href={cabsTo(place.city)} prefetch={false}>See cars</Link></ActionBar>
    </>
  );
}
