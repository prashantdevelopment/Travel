import Link from 'next/link';
import { ActionBar, Cover, DemoTag, Facts, Head, More, PackageCard, PlaceCard, Ticks } from '@/components/ui';
import { DEMO_RATES, modelsBySize } from '@/lib/cabs';
import { distanceKm, findCity } from '@/lib/cities';
import { findPlace, places } from '@/lib/content';
import { cabsTo, lowestFare, priceFor } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { packages } from '@/lib/packages';

export const dynamicParams = false;
export const generateStaticParams = () => places.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const place = findPlace((await params).id);
  return place ? { title: `${place.name} from Zirakpur by cab`, description: place.about } : {};
}

// One car for each number of seats.
const carsBySeats = modelsBySize.filter((m, i) => m.seats !== modelsBySize[i - 1]?.seats);

export default async function PlacePage({ params }) {
  const place = findPlace((await params).id);
  const km = distanceKm('zirakpur', place.city);
  const { hours } = findCity(place.city);
  const from = rupees(lowestFare(place.city));
  const trips = packages.filter((p) => p.to === place.city || p.stops.some((s) => s.startsWith(place.name)) || (place.id === 'rishikesh' && p.area === 'yatra')).slice(0, 3);
  const demo = DEMO_RATES ? ', demo fare' : '';

  return (
    <>
      <Cover pic={place.pic} alt={place.alt} trail={[['Destinations', '/destinations'], [place.name]]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div><h1>{place.name}</h1><p>{place.about}</p></div>
          <Facts items={[[`${km} km`, 'from Zirakpur by road'], [`About ${hours} hours`, 'driving time'], [place.best, 'best time to go'], [from, `one way from${demo}`]]} />
          <div><h2>What to see</h2><Ticks items={place.see} /></div>
        </div>
        <aside className="panel stick">
          <h2>One way fares <DemoTag>Demo</DemoTag></h2>
          <table className="table">
            <caption className="sr">One way fares to {place.name}</caption>
            <tbody>{carsBySeats.map((m) => <tr key={m.id}><th scope="row">{m.name}<small>{m.seats} seats</small></th><td><b>{rupees(priceFor(km, false, 1, m).total)}</b></td></tr>)}</tbody>
          </table>
          <div className="side-btns"><Link className="btn btn-y btn-w" href={cabsTo(place.city)}>See all cars</Link></div>
        </aside>
      </div></section>
      {trips.length > 0 && (
        <section className="sec band"><div className="wrap"><Head title={`Trips with ${place.name}`} /><div className="rail to-grid">{trips.map((p) => <PackageCard key={p.id} pkg={p} />)}</div></div></section>
      )}
      <section className="sec"><div className="wrap">
        <Head title="Other places" link={<More href="/destinations">All places</More>} />
        <div className="rail to-grid">{places.filter((p) => p.id !== place.id).slice(0, 3).map((p) => <PlaceCard key={p.id} place={p} />)}</div>
      </div></section>
      <ActionBar><div className="price"><b>{from}</b><small>one way{demo}</small></div><Link className="btn btn-y" href={cabsTo(place.city)}>See cars</Link></ActionBar>
    </>
  );
}
