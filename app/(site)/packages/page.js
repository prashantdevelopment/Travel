import PackageList from '@/components/PackageList';
import { CallBand } from '@/components/contact';
import { PageTop } from '@/components/ui';

export const metadata = { title: 'Tour packages and yatra plans', description: 'Hill tours with a price per person and yatra plans by road, from Zirakpur, Chandigarh, Mohali and Panchkula.' };

export default function Packages() {
  return (
    <>
      <PageTop title="Tour packages" text="Tours with a price per person, and yatra plans where we share the fare for your dates." trail={[['Packages']]} />
      <section className="sec"><div className="wrap"><PackageList /></div></section>
      <CallBand title="Want a different trip?" text="Tell us where, when and how many people. We make a plan for you." />
    </>
  );
}
