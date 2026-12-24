'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { shortDate } from '@/lib/dates';
import { useDraft } from '@/lib/draft';
import { tripQuery } from '@/lib/fare';
import { showErrors } from '@/lib/showErrors';
import { plural, rupees } from '@/lib/format';
import { emptyDetails, newRef, routeName, validateDetails } from '@/lib/request';
import { DemoTag } from './contact';
import { useSite } from './SiteContent';
import { ActionBar, Field, Sum } from './ui';

export default function BookingDetails({ trip, car, fare }) {
  const router = useRouter();
  const site = useSite();
  const [details, change] = useDraft('details', emptyDetails);
  const [errors, setErrors] = useState({});
  const roundTrip = trip.trip === 'round-trip';

  const field = (name, label, attributes, { optional, full } = {}) => (
    <Field id={`k-${name}`} label={label} optional={optional} full={full} error={errors[name]}>
      {(p) => {
        const Control = name === 'note' ? 'textarea' : 'input';
        return <Control name={name} value={details[name]} onChange={(e) => { change({ [name]: e.target.value, ref: '' }); setErrors(({ [name]: _, ...rest }) => rest); }} {...attributes} {...p} />;
      }}
    </Field>
  );

  const submit = (e) => {
    e.preventDefault();
    if (showErrors(e.currentTarget, setErrors, validateDetails(details, car.seats))) return;
    const tripKey = tripQuery(trip, car.id);
    if (!details.ref || details.tripKey !== tripKey) change({ tripKey, ref: newRef() });
    router.push(`/cabs/review?${tripKey}`);
  };

  return (
    <>
      <section className="sec"><div className="wrap split">
        <form className="panel" id="details" noValidate onSubmit={submit}><div className="fields two">
          {field('name', 'Your name', { autoComplete: 'name', maxLength: 60 })}
          {field('phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', autoComplete: 'tel', maxLength: 18, placeholder: '10 digits' })}
          {field('pickup', `Pickup address in ${site.cityName(trip.from)}`, { autoComplete: 'street-address', maxLength: 140, placeholder: 'House, street, area' }, { full: true })}
          {field('time', 'Pickup time', { type: 'time' }, { optional: true })}
          {field('people', 'Number of people', { inputMode: 'numeric', maxLength: 2 }, { optional: true })}
          {field('note', 'Anything we should know', { maxLength: 300 }, { optional: true, full: true })}
        </div></form>
        <aside className="panel stick" aria-label="Trip summary">
          <h2>Your trip</h2>
          <Sum
            rows={[
              ['Route', routeName(site, trip)],
              [roundTrip ? 'Dates' : 'Date', shortDate(trip.date) + (roundTrip ? ` to ${shortDate(trip.returnDate)}` : '')],
              ['Trip', roundTrip ? `Round trip, ${plural(fare.days, 'day')}` : 'One way'],
              ['Car', car.name],
              [`${fare.billedKm} km at ₹${car.perKm}`, rupees(fare.kmFare)],
              ['Driver allowance', rupees(fare.driverAllowance)],
            ]}
            total={['Estimated fare', rupees(fare.total)]}
          />
          <p className="small muted after"><DemoTag>Demo fare</DemoTag> Tolls, parking and state tax are extra.</p>
          <div className="side-btns cta-in"><button className="btn btn-y btn-w" type="submit" form="details">Continue</button></div>
        </aside>
      </div></section>
      <ActionBar><div className="price"><b>{rupees(fare.total)}</b><small>Estimated fare</small></div><button className="btn btn-y" type="submit" form="details">Continue</button></ActionBar>
    </>
  );
}
