import Link from 'next/link';
import ShareButton from '@/components/ShareButton';
import { ActionBar, Cover, FaqList, Head, More, PackageCard, PackagePrice, Road, Tag, Ticks } from '@/components/ui';
import { faqs } from '@/lib/content';
import { cabsTo } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { findPackage, packages, priceOf } from '@/lib/packages';

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => packages.map(({ id }) => ({ id }));

export async function generateMetadata({ params }) {
  const pkg = findPackage((await params).id);
  return pkg ? { title: `${pkg.name}, ${pkg.stay}`, description: pkg.line } : {};
}

export default async function PackagePage({ params }) {
  const pkg = findPackage((await params).id);
  const action = pkg.price ? 'Book this trip' : 'Get the fare';
  const planHref = `/plan?package=${pkg.id}`;

  return (
    <>
      <Cover pic={pkg.pic} alt={pkg.alt} trail={[['Packages', '/packages'], [pkg.name]]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div><p className="muted">{pkg.stay}</p><h1>{pkg.name}</h1><p>{pkg.line}</p></div>
          <div><h2>What to know</h2><Ticks items={pkg.points} /></div>
          {pkg.stops.length > 0 && <div className="light"><h2>The usual route</h2><Road stops={pkg.stops} /></div>}
          {pkg.days.length > 0 && (
            <div>
              <h2>Day by day <Tag>Sample plan</Tag></h2>
              <ol className="days">{pkg.days.map((text, i) => <li key={text}><b>Day {i + 1}</b><span>{text}</span></li>)}</ol>
            </div>
          )}
          <div><h2>Before you book</h2><FaqList items={faqs.filter((f) => f.home).slice(0, 2)} /></div>
        </div>
        <aside className="panel stick">
          <h2>{pkg.price ? 'Price' : 'Fare'}</h2>
          <PackagePrice pkg={pkg} />
          <div className="side-btns">
            <Link className="btn btn-y btn-w" href={planHref}>{action}</Link>
            <Link className="btn btn-l btn-w" href={cabsTo(pkg.to)}>Only need a cab?</Link>
            <ShareButton text={`${pkg.name}, ${pkg.stay}${pkg.price ? `, ${rupees(priceOf(pkg))} ${pkg.per}` : ''}`} />
          </div>
        </aside>
      </div></section>
      <section className="sec band"><div className="wrap">
        <Head title="More trips" link={<More href="/packages">All packages</More>} />
        <div className="rail to-grid">{packages.filter((p) => p.id !== pkg.id).slice(0, 3).map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
      </div></section>
      <ActionBar><PackagePrice pkg={pkg} short /><Link className="btn btn-y" href={planHref}>{action}</Link></ActionBar>
    </>
  );
}
