import Link from 'next/link';
import { CallBand } from '@/components/contact';
import { Head, HowSteps, PackageCard, PageTop } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Offers', description: 'Lower prices on tour packages from Zirakpur, Chandigarh and Mohali.' };

export default async function Offers() {
  const { currentOffers, textOf } = await getSite();
  const offers = currentOffers();
  const t = textOf('offers');
  return (
    <>
      <PageTop title={t.title} text={offers.length > 0 && t.text} trail={[['Offers']]} />
      <section className="sec"><div className="wrap">
        {offers.length ? (
          <div className="grid g3">{offers.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
        ) : (
          <div className="empty"><h2>{t.emptyTitle}</h2><p>{t.emptyText}</p><Link className="btn btn-y" href="/packages">See packages</Link></div>
        )}
      </div></section>
      {offers.length > 0 && <section className="sec band"><div className="wrap"><Head title={t.stepsTitle} /><HowSteps steps={t.steps} /></div></section>}
      <CallBand texts={textOf('shared')} />
    </>
  );
}
