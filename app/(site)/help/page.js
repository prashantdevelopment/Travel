import { CallBand } from '@/components/contact';
import { FaqList, Head, PageTop } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Help and common questions', description: 'How to book a cab, how the fare is worked out and which cars you can choose.' };

export default async function Help() {
  const { faqs } = await getSite();
  return (
    <>
      <PageTop title="Help" text="Answers to what people ask us most." trail={[['Help']]} />
      {[...new Set(faqs.map((f) => f.group))].map((group) => (
        <section className="sec" key={group}><div className="wrap narrow"><Head title={group} /><FaqList items={faqs.filter((f) => f.group === group)} /></div></section>
      ))}
      <CallBand title="Still have a question?" text="Call or message us. We reply on the same chat." />
    </>
  );
}
