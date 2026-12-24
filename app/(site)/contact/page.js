import QuestionForm from '@/components/QuestionForm';
import { Icon, Mark, OfficeMap, PageTop, external } from '@/components/ui';
import { askLink, business, formatPhone, mapLink, telLink } from '@/lib/business';

export const metadata = { title: 'Contact', description: 'Call, message or visit Dhruv Fine Trip in Baltana, Zirakpur.' };

const Row = ({ mark, title, text }) => <>{mark}<span><b>{title}</b><span className="small muted">{text}</span></span></>;

export default function Contact() {
  return (
    <>
      <PageTop title="Contact us" text="Call, message or walk into our office in Baltana." trail={[['Contact']]} />
      <section className="sec"><div className="wrap split">
        <div className="stack">
          <div className="contact-rows">
            {business.phones.map((phone) => <a key={phone} href={telLink(phone)}><Row mark={<Icon name="call" />} title={formatPhone(phone)} text="Tap to call" /></a>)}
            <a href={askLink('I want to book a taxi.')} {...external}><Row mark={<Mark name="wa" />} title="WhatsApp" text="We reply on the same chat" /></a>
            <a href={mapLink} {...external}><Row mark={<Icon name="location_on" />} title="Our office" text={business.address} /></a>
            <a href={business.instagram} {...external}><Row mark={<Mark name="ig" />} title="Instagram" text="@dhruv_fine_trip" /></a>
            <a href={business.facebook} {...external}><Row mark={<Mark name="fb" />} title="Facebook" text="Trips and updates" /></a>
          </div>
          <OfficeMap />
        </div>
        <QuestionForm />
      </div></section>
    </>
  );
}
