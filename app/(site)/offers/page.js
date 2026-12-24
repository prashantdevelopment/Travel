import Link from 'next/link';
import { CallBand } from '@/components/contact';
import { Head, HowSteps, PackageCard, PageTop } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Offers', description: 'Lower prices on tour packages from Zirakpur, Chandigarh and Mohali.' };

const steps = [
  ['Open the tour', 'Check the days and what the price covers.'],
  ['Message us', 'Tap Book this trip and add your dates and people.'],
  ['Get it confirmed', 'We confirm the price and your seats.'],
];

export default async function Offers() {
  const offers = (await getSite()).currentOffers();
  return (
    <>
      <PageTop title="Offers" text={offers.length ? 'Lower prices on these tours for now.' : undefined} trail={[['Offers']]} />
      <section className="sec"><div className="wrap">
        {offers.length ? (
          <div className="grid g3">{offers.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
        ) : (
          <div className="empty"><h2>No offers right now</h2><p>Our tour packages are always open.</p><Link className="btn btn-y" href="/packages">See packages</Link></div>
        )}
      </div></section>
      {offers.length > 0 && <section className="sec band"><div className="wrap"><Head title="How to use an offer" /><HowSteps steps={steps} /></div></section>}
      <CallBand />
    </>
  );
}
