import { CallBand } from '@/components/contact';
import { PageTop, PlaceCard } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export async function generateMetadata() {
  const names = (await getSite()).places.slice(0, 6).map((p) => p.name).join(', ');
  return { title: 'Places we drive to', description: `${names} by cab from Zirakpur: how far, when to go and what to see.` };
}

export default async function Destinations() {
  const { places } = await getSite();
  return (
    <>
      <PageTop title="Places we drive to" text="How far they are, when to go and what to see." trail={[['Destinations']]} />
      <section className="sec"><div className="wrap"><div className="grid g3">{places.map((p) => <PlaceCard key={p.id} place={p} />)}</div></div></section>
      <CallBand title="Going somewhere else?" text="We cover every route. Send us the place and your dates." />
    </>
  );
}
