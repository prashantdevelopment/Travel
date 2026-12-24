'use client';

import { useRouter } from 'next/navigation';
import { buildMessage } from '@/lib/request';
import { markSent } from '@/lib/send';
import { CallButton } from './contact';
import { useSite } from './SiteContent';
import { ActionBar, Mark, More, PageTop, Sum, external } from './ui';

// The last look before sending. The button is a plain WhatsApp link, so it also works where pop ups are
// blocked; the thank you page opens behind it. `changes` holds one Change address per
// group, `request.body` is what the server saves.
export default function ReviewPage({ title, text, trail, request, changes, price }) {
  const router = useRouter();
  const { whatsappLink } = useSite();
  const { heading, booking, name, groups, body } = request;
  const { ref } = body;
  const message = buildMessage(heading, ref, groups);
  const send = (className, label) => (
    <a className={className} href={whatsappLink(message)} {...external} onClick={() => { markSent({ ref, name, booking, text: message, request: body }); router.push('/sent'); }}><Mark name="wa" />{label}</a>
  );

  return (
    <>
      <PageTop narrow title={title} text={text} trail={trail} />
      <section className="sec"><div className="wrap narrow"><div className="panel review">
        <p className="ref">Booking number <b>{ref}</b></p>
        {groups.map(([label, rows], i) => (
          <section className="sum-group" key={label}><div className="head"><h2>{label}</h2><More href={changes[i]}>Change<span className="sr"> {label}</span></More></div><Sum rows={rows} /></section>
        ))}
        <div className="btns even after">{send('btn btn-y cta-in', booking ? 'Book now' : 'Send my request')}<CallButton /></div>
        <p className="small muted after">This opens WhatsApp with everything filled in. Press send there and it reaches us.</p>
      </div></div></section>
      <ActionBar><div className="price"><b>{price ?? ref}</b><small>{price ? 'Estimated fare' : 'Your booking number'}</small></div>{send('btn btn-y', booking ? 'Book now' : 'Send request')}</ActionBar>
    </>
  );
}
