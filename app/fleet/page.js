import Link from 'next/link';
import FareCalculator from '@/components/FareCalculator';
import { CallBand, CarName, DemoTag, Head, PageTop, Photo, Specs } from '@/components/ui';
import { categories, modelsIn } from '@/lib/cabs';
import { rupees } from '@/lib/format';

export const metadata = { title: 'Our cars', description: 'Swift Dzire, Toyota Etios, Maruti Ertiga, Toyota Innova Crysta and Tempo Traveller with driver from Zirakpur.' };

export default function Fleet() {
  return (
    <>
      <PageTop title="Our cars" text="From a sedan for two to a Tempo Traveller for twelve." trail={[['Our cars']]} />
      {categories.map(({ id, name, text }, i) => {
        const wide = modelsIn(id).length === 1;
        return (
          <section className="sec" key={id}><div className="wrap">
            <Head title={name} text={text} tag={i === 0 && <DemoTag>Demo rates</DemoTag>} />
            <div className={wide ? 'cars' : 'grid g3'}>
              {modelsIn(id).map((m) => (
                <article className={`car ${wide ? 'wide' : 'tall'}`} key={m.id}>
                  <div className="pic"><Photo pic={`car-${m.id}`} alt={m.name} /></div>
                  <div className="car-main"><CarName model={m} /><Specs model={m} /><p className="small muted">{m.note}</p></div>
                  <div className="car-foot"><div className="price"><b>{rupees(m.perKm)}</b><small>per km</small></div><Link className="btn btn-l btn-s" href="/cabs" aria-label={`Get a fare for ${m.name}`}>Get a fare</Link></div>
                </article>
              ))}
            </div>
          </div></section>
        );
      })}
      <section className="sec"><div className="wrap"><Head title="Not sure which one?" text="Tell us how many people are travelling." /><FareCalculator /></div></section>
      <CallBand />
    </>
  );
}
