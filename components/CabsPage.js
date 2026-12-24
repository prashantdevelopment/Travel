import Link from 'next/link';
import { cheapestModel } from '@/lib/cabs';
import { awayCities, distanceKm } from '@/lib/cities';
import { cabsTo, lowestFare } from '@/lib/fare';
import { rupees } from '@/lib/format';
import Booker from './Booker';
import FareCalculator from './FareCalculator';
import { CallBand, DemoTag, Head, PageTop } from './ui';

// /cabs and /cabs/daily: the same page with another tab open.
export default function CabsPage({ daily, ...top }) {
  return (
    <>
      <PageTop {...top} />
      <section className="sec"><div className="wrap"><Booker flat start={daily && { trip: 'daily' }} /></div></section>
      <section className="sec rv"><div className="wrap">
        <Head title="Routes and fares" text={`One way in a ${cheapestModel.name}. Every route shows more cars.`} tag={<DemoTag />} />
        <table className="table">
          <caption className="sr">One way fares from Zirakpur</caption>
          <tbody>
            {awayCities.map((c) => (
              <tr key={c.id}>
                <th scope="row">{c.name}<small>{distanceKm('zirakpur', c.id)} km{c.hours && `, about ${c.hours} hours`}</small></th>
                <td><b>{rupees(lowestFare(c.id))}</b></td>
                <td><Link className="btn btn-l btn-s btn-w" href={cabsTo(c.id)} aria-label={`See cars to ${c.name}`}>Cars</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></section>
      <section className="sec rv"><div className="wrap"><Head title="Work out a fare" /><FareCalculator /></div></section>
      <CallBand title="Route not listed?" text="We cover every route. Send us your pickup and drop for a fare." />
    </>
  );
}
