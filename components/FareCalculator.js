'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { askLink } from '@/lib/business';
import { modelFor } from '@/lib/cabs';
import { awayCities, distanceKm } from '@/lib/cities';
import { addDays, todayISO } from '@/lib/dates';
import { cabsTo, priceFor, tripQuery } from '@/lib/fare';
import { plural, rupees } from '@/lib/format';
import Stepper from './Stepper';
import { DemoTag, Photo, Sum, cityName, external } from './ui';

// Counts up or down to the new fare. Shows it at once when the visitor asks for less motion.
function useCountTo(value) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (from === value || matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return; }
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - start) / 400);
      setShown(Math.round(from + (value - from) * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

export default function FareCalculator() {
  const id = useId();
  const router = useRouter();
  const [to, setTo] = useState('manali');
  const [roundTrip, setRoundTrip] = useState(false);
  const [people, setPeople] = useState(4);
  const [days, setDays] = useState(3);

  const model = modelFor(people);
  const fare = priceFor(distanceKm('zirakpur', to), roundTrip, roundTrip ? days : 1, model);
  const total = useCountTo(fare.total);
  const tripText = roundTrip ? `round trip for ${plural(days, 'day')}` : 'one way';

  // A round trip needs dates. They are set on the tap, because the page itself is built ahead of time.
  const seeCars = (e) => {
    if (!roundTrip) return;
    e.preventDefault();
    const date = todayISO();
    router.push(`/cabs/search?${tripQuery({ from: 'zirakpur', to, trip: 'round-trip', date, returnDate: addDays(date, days - 1) })}`);
  };

  return (
    <div className="calc">
      <div className="fields two">
        <div className="ff full"><label htmlFor={`${id}to`}>Going to</label><select id={`${id}to`} value={to} onChange={(e) => setTo(e.target.value)}>{awayCities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="ff full">
          <label id={`${id}trip`}>Trip</label>
          <div className="seg" role="group" aria-labelledby={`${id}trip`}>
            <button type="button" aria-pressed={!roundTrip} onClick={() => setRoundTrip(false)}>One way</button>
            <button type="button" aria-pressed={roundTrip} onClick={() => setRoundTrip(true)}>Round trip</button>
          </div>
        </div>
        <Stepper label="People" value={people} min={1} max={12} onChange={setPeople} full={!roundTrip} />
        {roundTrip && <Stepper label="Days" value={days} min={1} max={15} onChange={setDays} />}
      </div>
      <div className="calc-out on-dark">
        <div className="calc-car"><div className="pic"><Photo pic={`car-${model.id}`} sizes="120px" /></div><div><span>Suggested car</span><b>{model.name}</b><span>{model.seats} seats, {model.bags} bags</span></div></div>
        <div><p className="small">Estimated fare <DemoTag>Demo rates</DemoTag></p><p className="calc-total">{rupees(total)}</p><p className="sr" role="status">{model.name}, {rupees(fare.total)}</p></div>
        <Sum rows={[[`${fare.billedKm} km at ₹${model.perKm} per km`, rupees(fare.kmFare)], [`Driver allowance, ${plural(fare.days, 'day')}`, rupees(fare.driverAllowance)]]} />
        <div className="btns even">
          <Link className="btn btn-y" href={cabsTo(to)} onClick={seeCars}>See all cars</Link>
          <a className="btn btn-g" href={askLink(`please share the exact fare from Zirakpur to ${cityName(to)}, ${tripText}, ${plural(people, 'person', 'people')}, ${model.name}.`)} {...external}>Exact fare</a>
        </div>
      </div>
    </div>
  );
}
