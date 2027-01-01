import { CallBand } from '@/components/contact';
import { PageTop, PlaceCard } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export async function generateMetadata() {
  const names = (await getSite()).places.slice(0, 6).map((p) => p.name).join(', ');
  return { title: 'Places to visit from Chandigarh by cab', description: `${names} by cab from Zirakpur: how far, when to go and what to see.` };
}

export default async function Destinations() {
  const { places, textOf } = await getSite();
  const t = textOf('destinations');
  return (
    <>
      <PageTop title={t.title} text={t.text} trail={[['Destinations']]} />
      <section className="sec"><div className="wrap"><div className="grid g3">{places.map((p) => <PlaceCard key={p.id} place={p} />)}</div></div></section>
      <CallBand texts={t} />
    </>
  );
}
