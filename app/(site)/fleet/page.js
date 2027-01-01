import Link from 'next/link';
import FareCalculator from '@/components/FareCalculator';
import { CallBand, DemoTag } from '@/components/contact';
import { CarName, Head, PageTop, Photo, Specs } from '@/components/ui';
import { categories } from '@/lib/catalog';
import { rupees } from '@/lib/format';
import { getSite } from '@/lib/getSite';

export async function generateMetadata() {
  const names = (await getSite()).cars.filter((c) => !c.demoModel).slice(0, 5).map((c) => c.name).join(', ');
  return { title: 'Cars with driver in Zirakpur', description: `${names} with driver from Zirakpur.` };
}

export default async function Fleet() {
  const { cars, textOf } = await getSite();
  const t = textOf('fleet');
  const groups = categories.map((c) => ({ ...c, cars: cars.filter((x) => x.category === c.id) })).filter((g) => g.cars.length);
  return (
    <>
      <PageTop title={t.title} text={t.text} trail={[['Our cars']]} />
      {groups.map(({ id, name, text, cars: list }, i) => {
        const wide = list.length === 1;
        return (
          <section className="sec" key={id}><div className="wrap">
            <Head title={name} text={text} tag={i === 0 && <DemoTag>Demo rates</DemoTag>} />
            <div className={wide ? 'cars' : 'grid g3'}>
              {list.map((c) => (
                <article className={`car ${wide ? 'wide' : 'tall'}`} key={c.id}>
                  <div className="pic"><Photo pic={c.pic} alt={c.name} /></div>
                  <div className="car-main"><CarName car={c} /><Specs car={c} /><p className="small muted">{c.note}</p></div>
                  <div className="car-foot"><div className="price"><b>{rupees(c.perKm)}</b><small>per km</small></div><Link className="btn btn-l btn-s" href="/cabs" aria-label={`Get a fare for ${c.name}`}>Get a fare</Link></div>
                </article>
              ))}
            </div>
          </div></section>
        );
      })}
      <section className="sec"><div className="wrap"><Head title={t.fareTitle} text={t.fareText} /><FareCalculator /></div></section>
      <CallBand texts={textOf('shared')} />
    </>
  );
}
