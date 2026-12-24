import { CallBand, PageTop, PlaceCard } from '@/components/ui';
import { places } from '@/lib/content';

export const metadata = { title: 'Places we drive to', description: 'Manali, Shimla, Kasol, Kasauli, Rishikesh and Delhi by cab from Zirakpur: how far, when to go and what to see.' };

export default function Destinations() {
  return (
    <>
      <PageTop title="Places we drive to" text="How far they are, when to go and what to see." trail={[['Destinations']]} />
      <section className="sec"><div className="wrap"><div className="grid g3">{places.map((p) => <PlaceCard key={p.id} place={p} />)}</div></div></section>
      <CallBand title="Going somewhere else?" text="We cover every route. Send us the place and your dates." />
    </>
  );
}
