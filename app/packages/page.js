import PackageList from '@/components/PackageList';
import { CallBand, PageTop } from '@/components/ui';

export const metadata = { title: 'Tour packages and yatra plans', description: 'Kasol, Manali and Shimla tours with a price per person, and Chardham and Do Dham Yatra plans from Zirakpur.' };
export const revalidate = 3600;

export default function Packages() {
  return (
    <>
      <PageTop title="Tour packages" text="Tours with a price per person, and yatra plans where we share the fare for your dates." trail={[['Packages']]} />
      <section className="sec"><div className="wrap"><PackageList /></div></section>
      <CallBand title="Want a different trip?" text="Tell us where, when and how many people. We make a plan for you." />
    </>
  );
}
