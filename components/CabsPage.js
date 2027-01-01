import Link from 'next/link';
import { cabsTo, lowestFare } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { getSite } from '@/lib/getSite';
import { routeHref } from '@/lib/routes';
import Booker from './Booker';
import FareCalculator from './FareCalculator';
import { CallBand, DemoTag } from './contact';
import { Head, PageTop } from './ui';

// /cabs and /cabs/daily: the same page with another tab open.
export default async function CabsPage({ daily, trail }) {
  const site = await getSite();
  const t = site.textOf('cabs');
  const { title, text } = daily ? site.textOf('daily') : t;
  return (
    <>
      <PageTop title={title} text={text} trail={trail} />
      <section className="sec"><div className="wrap"><Booker flat start={daily && { trip: 'daily' }} /></div></section>
      <section className="sec rv"><div className="wrap">
        <Head title={t.routesTitle} text={t.routesText.replace('{car}', site.cheapestCar.name)} tag={<DemoTag />} />
        <table className="table">
          <caption className="sr">One way fares from Zirakpur</caption>
          <tbody>
            {site.awayCities.map((c) => (
              <tr key={c.id}>
                <th scope="row"><Link href={routeHref(c.id)} prefetch={false}>{c.name}</Link><small>{c.km} km{c.hours > 0 && `, about ${c.hours} hours`}</small></th>
                <td><b>{rupees(lowestFare(site, c.id))}</b></td>
                <td><Link className="btn btn-l btn-s btn-w" href={cabsTo(c.id)} prefetch={false} aria-label={`See cars to ${c.name}`}>Cars</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></section>
      <section className="sec rv"><div className="wrap"><Head title={t.fareTitle} /><FareCalculator /></div></section>
      <CallBand texts={t} />
    </>
  );
}
