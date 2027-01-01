import { AskButton, CallBand, OfficeMap } from '@/components/contact';
import { Facts, GuestPhotos, Head, HowSteps, More, PageTop, Photo } from '@/components/ui';
import { splitPairs } from '@/lib/format';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'About us, a taxi company in Zirakpur', description: 'A local taxi and tour company in Baltana, Zirakpur, driving to Delhi, Himachal and the Char Dham.' };

export default async function About() {
  const { photos, settings, textOf } = await getSite();
  const t = textOf('about');
  const shared = textOf('shared');
  return (
    <>
      <PageTop title={t.title} text={t.text} trail={[['About us']]} />
      <section className="sec"><div className="wrap"><div className="cover"><Photo pic={t.pic} alt={t.picAlt} sizes="(min-width: 1200px) 1136px, 100vw" first /></div></div></section>
      <section className="sec"><div className="wrap">
        <Head title={t.workTitle} />
        <Facts className="f4" items={splitPairs(t.work)} />
      </div></section>
      <section className="sec band"><div className="wrap"><Head title={shared.stepsTitle} /><HowSteps steps={shared.steps} /></div></section>
      {photos.length > 0 && <section className="sec"><div className="wrap">
        <Head title={t.photosTitle} text={t.photosText} />
        <GuestPhotos photos={photos} />
        <p className="after"><AskButton text="I travelled with you and want to share my trip photos and experience.">Share your photos</AskButton></p>
      </div></section>}
      <section className="sec"><div className="wrap"><Head title={t.visitTitle} text={`${settings.address}.`} link={<More href="/contact">Contact</More>} /><OfficeMap /></div></section>
      <CallBand texts={shared} />
    </>
  );
}
