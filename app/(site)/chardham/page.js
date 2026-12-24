import Link from 'next/link';
import { CallButton } from '@/components/contact';
import { ActionBar, Cover, Facts, Head, PackagePrice, Photo, Road, Ticks } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Chardham Yatra from Zirakpur', description: 'Yamunotri, Gangotri, Kedarnath and Badrinath by road in 10 to 12 days, from your door in the tricity.' };

const temples = [
  ['gangotri', 'Gangotri town below a forested mountain', 'Gangotri', 'Reached by road from Uttarkashi.'],
  ['kedarnath', 'Kedarnath temple', 'Kedarnath', 'A long uphill walk from Gaurikund.'],
  ['badrinath', 'Hot springs below Badrinath temple', 'Badrinath', 'Reached by road, close to Mana village.'],
];

export default async function Chardham() {
  const { findPackage } = await getSite();
  const yatra = findPackage('chardham-yatra');
  const planHref = `/plan?package=${yatra.id}`;
  return (
    <>
      <Cover pic={yatra.pic} alt={yatra.alt} trail={[['Chardham Yatra']]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div><h1>Chardham Yatra by road</h1><p>Yamunotri, Gangotri, Kedarnath and Badrinath in one journey, in a car built for long mountain drives. Tell us how many days you have and we plan the stops around your family.</p></div>
          <Facts items={[['10 to 12 days', 'for all four temples'], ['About 1,600 km', 'from Haridwar and back'], ['April or May', 'when the temples open'], ['October or November', 'when they close for winter']]} />
          <div className="light"><h2>The usual route</h2><Road stops={yatra.stops} /></div>
          <div><h2>Good to know</h2><Ticks items={['Yatra registration with the Uttarakhand government is needed before you travel.', 'Yamunotri and Kedarnath end in a walk, so pack good shoes and warm layers.', 'Rain and landslides can close roads. Keep a spare day.']} /></div>
        </div>
        <aside className="panel stick">
          <h2>Plan your yatra</h2>
          <p className="muted">Opening dates change every year. We check them for you and share the fare.</p>
          <div className="side-btns"><Link className="btn btn-y btn-w" href={planHref}>Get the fare</Link><CallButton className="btn btn-l btn-w" /></div>
        </aside>
      </div></section>
      <section className="sec band"><div className="wrap">
        <Head title="Places on the way" />
        <div className="rail to-grid">{temples.map(([pic, alt, name, text]) => <div className="place" key={name}><div className="pic"><Photo pic={pic} alt={alt} /></div><div><h3>{name}</h3><p>{text}</p></div></div>)}</div>
        <p className="muted after">Yamunotri is usually the first stop. The last stretch is a walk from Janki Chatti.</p>
      </div></section>
      {findPackage('do-dham-yatra') && <section className="sec"><div className="wrap">
        <Head title="Short on time?" text="The Do Dham Yatra covers Kedarnath and Badrinath in 5 to 6 days." />
        <Link className="btn btn-l" href="/packages/do-dham-yatra">See the Do Dham plan</Link>
      </div></section>}
      <ActionBar><PackagePrice pkg={yatra} /><Link className="btn btn-y" href={planHref}>Get the fare</Link></ActionBar>
    </>
  );
}
