import QuestionForm from '@/components/QuestionForm';
import { OfficeMap } from '@/components/contact';
import { Icon, Mark, PageTop, external } from '@/components/ui';
import { formatPhone } from '@/lib/business';
import { getSite } from '@/lib/getSite';

export const metadata = { title: 'Contact and office in Baltana, Zirakpur', description: 'Call, message or visit Dhruv Fine Trip, a taxi and tour office in Baltana, Zirakpur, near Chandigarh, Mohali and Panchkula.' };

const Row = ({ mark, title, text }) => <>{mark}<span><b>{title}</b><span className="small muted">{text}</span></span></>;

export default async function Contact() {
  const { textOf, settings, phones, telLink, askLink, mapLink } = await getSite();
  const t = textOf('contact');
  return (
    <>
      <PageTop title={t.title} text={t.text} trail={[['Contact']]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div className="contact-rows">
            {phones.map((phone) => <a key={phone} href={telLink(phone)}><Row mark={<Icon name="call" />} title={formatPhone(phone)} text="Tap to call" /></a>)}
            <a href={askLink('I want to book a taxi.')} {...external}><Row mark={<Mark name="wa" />} title="WhatsApp" text="We reply on the same chat" /></a>
            {settings.email && <a href={`mailto:${settings.email}`}><Row mark={<Mark name="mail" />} title="Email" text={settings.email} /></a>}
            <a href={mapLink} {...external}><Row mark={<Icon name="location_on" />} title="Our office" text={settings.address} /></a>
            {settings.instagram && <a href={settings.instagram} {...external}><Row mark={<Mark name="ig" />} title="Instagram" text="Photos from our trips" /></a>}
            {settings.facebook && <a href={settings.facebook} {...external}><Row mark={<Mark name="fb" />} title="Facebook" text="Trips and updates" /></a>}
          </div>
          <OfficeMap />
        </div>
        <QuestionForm />
      </div></section>
    </>
  );
}
