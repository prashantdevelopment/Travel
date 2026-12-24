'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { places } from '@/lib/content';
import { shortDate, todayISO } from '@/lib/dates';
import { writeDraft } from '@/lib/draft';
import { checkDate, tripQuery, validateTrip } from '@/lib/fare';
import { findPackage, packageDays, packages } from '@/lib/packages';
import { budgets, emptyPlan } from '@/lib/plan';
import { cleanPhone, filled, isPhone } from '@/lib/request';
import { sendNow } from '@/lib/send';
import { showErrors } from '@/lib/showErrors';
import CityPicker from './CityPicker';
import { Icon, cityName } from './ui';

const kinds = [
  ['one-way', 'One way', 'Pay for the trip you take, not for an empty return.'],
  ['round-trip', 'Round trip', 'The same car and driver stay with you until you are back.'],
  ['full', 'Full trip', 'Car, hotel and places in one plan, inside your budget.'],
  ['daily', 'Daily', 'Regular rides to office, college or anywhere in the tricity.'],
];

const blank = { trip: 'one-way', from: 'zirakpur', to: '', date: '', returnDate: '', pickup: '', drop: '', place: '', budget: '', phone: '' };

const problems = {
  full: (t) => ({ place: !t.place && 'Choose a place or a package.', budget: !t.budget && 'Choose a budget, or Not sure yet.', date: checkDate(t.date) }),
  daily: (t) => ({ pickup: !t.pickup.trim() && 'Tell us the pickup area.', drop: !t.drop.trim() && 'Tell us the drop area.', date: checkDate(t.date), phone: !isPhone(t.phone) && 'Enter 10 digits.' }),
};
const check = (t) => (problems[t.trip] ? Object.fromEntries(filled(Object.entries(problems[t.trip](t)))) : validateTrip(t));

const Box = ({ name, label, error, select, children }) => (
  <div>
    <div className={`f${select ? ' sel' : ''}${error ? ' bad' : ''}`}><label htmlFor={`b-${name}`}>{label}</label>{children}</div>
    {error && <p className="err" id={`e-${name}`}>{error}</p>}
  </div>
);

// The search box. `start` is a trip from the address bar, `flat` drops the shadow outside the hero.
export default function Booker({ flat, start, startErrors = {} }) {
  const router = useRouter();
  const [trip, setTrip] = useState({ ...blank, ...start });
  const [errors, setErrors] = useState(startErrors);
  const [today, setToday] = useState('');
  const [picking, setPicking] = useState(null);
  const [turned, setTurned] = useState(false);

  // Pages are built ahead of time, so today's date is filled in by the browser.
  useEffect(() => {
    const now = todayISO();
    setToday(now);
    setTrip((t) => (t.date ? t : { ...t, date: now }));
  }, []);

  const change = (patch) => {
    setTrip((t) => {
      const next = { ...t, ...patch };
      if (next.returnDate && next.returnDate < next.date) next.returnDate = '';
      return next;
    });
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([name]) => !(name in patch))));
  };

  const control = (name) => ({
    id: `b-${name}`,
    name,
    value: trip[name],
    onChange: (e) => change({ [name]: e.target.value }),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `e-${name}` : undefined,
  });

  const city = (name, label) => (
    <div>
      <button type="button" className={`f${errors[name] ? ' bad' : ''}`} data-pick={name} aria-haspopup="dialog" aria-describedby={errors[name] ? `e-${name}` : undefined} onClick={() => setPicking(name)}>
        <span>{label}</span><b className={trip[name] ? undefined : 'empty'}>{trip[name] ? cityName(trip[name]) : 'Choose a city'}</b>
      </button>
      {errors[name] && <p className="err" id={`e-${name}`}>{errors[name]}</p>}
    </div>
  );

  const dateBox = (name, label, min = today) => <Box name={name} label={label} error={errors[name]}><input type="date" min={min} {...control(name)} /></Box>;

  const submit = (e) => {
    e.preventDefault();
    if (showErrors(e.currentTarget, setErrors, check(trip))) return;
    if (trip.trip === 'full') {
      const pkg = findPackage(trip.place);
      writeDraft('plan', { ...emptyPlan, package: pkg?.id ?? '', places: pkg ? [] : [trip.place], days: pkg ? packageDays(pkg) : emptyPlan.days, date: trip.date, budget: trip.budget });
      router.push('/plan?step=2');
    } else if (trip.trip === 'daily') {
      sendNow('Daily pick and drop', [['Ride', [['Pickup', trip.pickup.trim()], ['Drop', trip.drop.trim()], ['Starting from', shortDate(trip.date)], ['Mobile', cleanPhone(trip.phone)]]]]);
      router.push('/sent');
    } else {
      router.push(`/cabs/search?${tripQuery(trip)}`);
    }
  };

  return (
    <>
      <form className={`booker${flat ? ' flat' : ''}`} noValidate aria-label="Search cabs" onSubmit={submit}>
        <fieldset className="tabs">
          <legend className="sr">Type of trip</legend>
          {kinds.map(([value, label]) => (
            <label key={value}><input type="radio" name="trip" value={value} checked={trip.trip === value} onChange={() => { change({ trip: value }); setErrors({}); }} />{label}</label>
          ))}
        </fieldset>

        <div className="bk-body">
          {trip.trip === 'full' ? (
            <>
              <div className="bk-pair">
                <Box name="place" label="Place or package" error={errors.place} select>
                  <select {...control('place')}>
                    <option value="">Choose one</option>
                    <optgroup label="Places">{places.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}</optgroup>
                    <optgroup label="Ready packages">{packages.map((p) => <option key={p.id} value={p.id}>{p.name}, {p.stay}</option>)}</optgroup>
                  </select>
                </Box>
                <Box name="budget" label="Budget for the group" error={errors.budget} select>
                  <select {...control('budget')}><option value="">Choose one</option>{budgets.map((b) => <option key={b}>{b}</option>)}</select>
                </Box>
              </div>
              <div className="bk-dates">{dateBox('date', 'Leaving on')}</div>
              <button className="btn btn-y btn-w" type="submit">Plan my trip</button>
            </>
          ) : trip.trip === 'daily' ? (
            <>
              <div className="bk-pair">
                <Box name="pickup" label="Pickup area" error={errors.pickup}><input maxLength={80} placeholder="For example Zirakpur" {...control('pickup')} /></Box>
                <Box name="drop" label="Drop area" error={errors.drop}><input maxLength={80} placeholder="For example Sector 17" {...control('drop')} /></Box>
              </div>
              <div className="bk-dates">
                {dateBox('date', 'Starting from')}
                <Box name="phone" label="Mobile number" error={errors.phone}><input type="tel" inputMode="numeric" autoComplete="tel" maxLength={18} placeholder="10 digits" {...control('phone')} /></Box>
              </div>
              <button className="btn btn-y btn-w" type="submit">Ask on WhatsApp</button>
            </>
          ) : (
            <>
              <div className="bk-pair">
                {city('from', 'From')}
                <button type="button" className={`swap${turned ? ' turn' : ''}`} aria-label="Swap From and To" onClick={() => { change({ from: trip.to, to: trip.from }); setTurned(!turned); }}><Icon name="swap_vert" /></button>
                {city('to', 'To')}
              </div>
              <div className="bk-dates">{dateBox('date', 'Travel date')}{trip.trip === 'round-trip' && dateBox('returnDate', 'Return date', trip.date || today)}</div>
              <button className="btn btn-y btn-w" type="submit">Search cabs</button>
            </>
          )}
        </div>
        <p className="bk-note">{kinds.find(([value]) => value === trip.trip)[2]}</p>
      </form>
      {picking && <CityPicker field={picking} other={picking === 'from' ? trip.to : trip.from} onPick={(id) => change({ [picking]: id })} onClose={() => setPicking(null)} />}
    </>
  );
}
