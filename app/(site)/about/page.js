import { AskButton, CallBand, OfficeMap } from '@/components/contact';
import { Facts, GuestPhotos, Head, HowSteps, More, PageTop, Photo, bookingSteps } from '@/components/ui';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'About us', description: 'A local taxi and tour company in Baltana, Zirakpur, driving to Delhi, Himachal and the Char Dham.' };

export default async function About() {
  const { photos, settings } = await getSite();
  return (
    <>
      <PageTop title="A local taxi and tour company in Zirakpur" text="We drive families, pilgrims and office goers from the tricity to Delhi, Himachal and the Char Dham." trail={[['About us']]} />
      <section className="sec"><div className="wrap"><div className="cover"><Photo pic="road" alt="A road through dry hills with a sign that says Darling I like you but not so fast" sizes="(min-width: 1200px) 1136px, 100vw" first /></div></div></section>
      <section className="sec"><div className="wrap">
        <Head title="What we do" />
        <Facts className="f4" items={[['One way cabs', 'You do not pay for an empty return'], ['Round trips', 'The same car and driver stay with you'], ['Daily rides', 'Office and college runs in the tricity'], ['Yatra and tours', 'Planned around your days']]} />
      </div></section>
      <section className="sec band"><div className="wrap"><Head title="How booking works" /><HowSteps steps={bookingSteps} /></div></section>
      {photos.length > 0 && <section className="sec"><div className="wrap">
        <Head title="From our trips" text="Photos shared by people who travelled with us." />
        <GuestPhotos photos={photos} />
        <p className="after"><AskButton text="I travelled with you and want to share my trip photos and experience.">Share your photos</AskButton></p>
      </div></section>}
      <section className="sec"><div className="wrap"><Head title="Come and see us" text={`${settings.address}.`} link={<More href="/contact">Contact</More>} /><OfficeMap /></div></section>
      <CallBand />
    </>
  );
}
