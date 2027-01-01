import PackageList from '@/components/PackageList';
import { CallBand } from '@/components/contact';
import { PageTop } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Tour packages from Chandigarh and Zirakpur', description: 'Hill tours with a price per person and yatra plans by road, from Zirakpur, Chandigarh, Mohali and Panchkula.' };

export default async function Packages() {
  const t = (await getSite()).textOf('packages');
  return (
    <>
      <PageTop title={t.title} text={t.text} trail={[['Packages']]} />
      <section className="sec"><div className="wrap"><PackageList /></div></section>
      <CallBand texts={t} />
    </>
  );
}
