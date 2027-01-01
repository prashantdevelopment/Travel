import { CallBand } from '@/components/contact';
import { JsonLd } from '@/components/JsonLd';
import { FaqList, Head, PageTop } from '@/components/ui';
import { getSite } from '@/lib/getSite';
import { faqSchema } from '@/lib/schema';

export const metadata = { title: 'Taxi booking help and common questions', description: 'How to book a cab, how the fare is worked out and which cars you can choose.' };

export default async function Help() {
  const { faqs, textOf } = await getSite();
  const t = textOf('help');
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <PageTop title={t.title} text={t.text} trail={[['Help']]} />
      {[...new Set(faqs.map((f) => f.group))].map((group) => (
        <section className="sec" key={group}><div className="wrap narrow"><Head title={group} /><FaqList items={faqs.filter((f) => f.group === group)} /></div></section>
      ))}
      <CallBand texts={t} />
    </>
  );
}
