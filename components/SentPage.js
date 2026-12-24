'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDraft, writeDraft } from '@/lib/draft';
import { emptyPlan } from '@/lib/plan';
import { saveRequest } from '@/lib/send';
import { CallButton } from './contact';
import { useSite } from './SiteContent';
import { Mark, PageTop, external } from './ui';

const nothing = { ref: '', name: '', text: '', booking: false, request: null, saved: false };

export default function SentPage() {
  const router = useRouter();
  const { whatsappLink } = useSite();
  const [sent, change, ready] = useDraft('sent', nothing);

  useEffect(() => {
    if (ready && !sent.ref) router.replace('/');
  }, [ready, sent.ref, router]);

  // Already saving since the tap; after a reload or a failed try this sends it again.
  useEffect(() => {
    if (sent.request && !sent.saved) saveRequest(sent.request).then(() => change({ saved: true }), () => {});
  }, [sent.request, sent.saved, change]);

  if (!sent.ref) return <PageTop narrow title="Thank you" />;

  const what = sent.booking ? 'booking' : 'request';
  const again = () => {
    writeDraft('plan', emptyPlan);
    router.push('/plan');
  };

  return (
    <>
      <PageTop narrow title={`Thank you${sent.name ? `, ${sent.name.split(' ')[0]}` : ''}`} text={`${sent.saved ? `We have your ${what} and will contact you.` : `Press send in WhatsApp and your ${what} reaches us.`} Keep this number for when we talk.`} />
      <section className="sec"><div className="wrap narrow">
        <div className="panel ticket">
          <p className="muted">Booking number</p><p className="big-ref">{sent.ref}</p>
          <ol className="road">
            <li className="stop"><b>Send the message in WhatsApp</b><span>{sent.saved ? 'Then we can also reply to you there.' : 'Everything is already written in it.'}</span></li>
            <li><b>We check the car and the price</b><span>For your dates and your group.</span></li>
            <li><b>We call or message you</b><span>Your trip is confirmed after that.</span></li>
          </ol>
          <div className="btns even after"><a className="btn btn-y" href={whatsappLink(sent.text)} {...external}><Mark name="wa" />Open WhatsApp</a><CallButton /></div>
          <p className="small muted after">Did WhatsApp not open? Use the button above.</p>
        </div>
        <p className="after"><button type="button" className="more" onClick={again}>Plan another trip</button></p>
      </div></section>
    </>
  );
}
