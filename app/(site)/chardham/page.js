import Link from 'next/link';
import { CallButton } from '@/components/contact';
import { ActionBar, Cover, Facts, Head, PackagePrice, Photo, Road, Ticks } from '@/components/ui';
import { splitPairs } from '@/lib/format';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Chardham Yatra from Chandigarh and Zirakpur', description: 'Yamunotri, Gangotri, Kedarnath and Badrinath by road in 10 to 12 days, from your door in the tricity.' };

export default async function Chardham() {
  const { findPackage, textOf } = await getSite();
  const t = textOf('chardham');
  const yatra = findPackage('chardham-yatra');
  const planHref = `/plan?package=${yatra.id}`;
  return (
    <>
      <Cover pic={yatra.pic} alt={yatra.alt} trail={[['Chardham Yatra']]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div><h1>{t.title}</h1><p>{t.text}</p></div>
          <Facts items={splitPairs(t.facts)} />
          <div className="light"><h2>{t.routeTitle}</h2><Road stops={yatra.stops} /></div>
          <div><h2>{t.tipsTitle}</h2><Ticks items={t.tips} /></div>
        </div>
        <aside className="panel stick">
          <h2>{t.boxTitle}</h2>
          <p className="muted">{t.boxText}</p>
          <div className="side-btns"><Link className="btn btn-y btn-w" href={planHref}>Get the fare</Link><CallButton className="btn btn-l btn-w" /></div>
        </aside>
      </div></section>
      <section className="sec band"><div className="wrap">
        <Head title={t.placesTitle} />
        <div className="rail to-grid">{[1, 2, 3].map((i) => <div className="place" key={i}><div className="pic"><Photo pic={t[`place${i}Pic`]} alt={t[`place${i}PicAlt`]} /></div><div><h3>{t[`place${i}`]}</h3><p>{t[`place${i}Text`]}</p></div></div>)}</div>
        {t.placesText && <p className="muted after">{t.placesText}</p>}
      </div></section>
      {findPackage('do-dham-yatra') && <section className="sec"><div className="wrap">
        <Head title={t.shortTitle} text={t.shortText} />
        <Link className="btn btn-l" href="/packages/do-dham-yatra">See the Do Dham plan</Link>
      </div></section>}
      <ActionBar><PackagePrice pkg={yatra} /><Link className="btn btn-y" href={planHref}>Get the fare</Link></ActionBar>
    </>
  );
}
