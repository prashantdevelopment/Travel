'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { packageDays, priceOf } from '@/lib/catalog';
import { todayISO } from '@/lib/dates';
import { useDraft } from '@/lib/draft';
import { showErrors } from '@/lib/showErrors';
import { plural, rupees } from '@/lib/format';
import { emptyPlan, firstOpenStep, planGroups, planPlaces, readyPackages, stays, stepErrors } from '@/lib/plan';
import { newRef } from '@/lib/request';
import { useAddress } from '@/lib/useAddress';
import ReviewPage from './ReviewPage';
import { useSite } from './SiteContent';
import Stepper from './Stepper';
import { ActionBar, Crumbs, Field, Photo, Sum } from './ui';

const steps = {
  1: ['Where do you want to go?', 'Pick one place or many.'],
  2: ['When, and how many people?', 'A rough date is fine.'],
  3: ['Which car and stay?', 'Not sure? Leave the car to us.'],
  4: ['Your budget and number', 'We plan inside your budget and call you on this number.'],
};
const REVIEW = 5;
const stepHref = (n) => (n === 1 ? '/plan' : `/plan?step=${n}`);

const Option = ({ type = 'radio', title, text, ...input }) => <label className="opt"><input type={type} {...input} /><span><b>{title}</b>{text && <small>{text}</small>}</span></label>;

const PackageRow = ({ pkg, text, action, onClick, className }) => (
  <div className={`chosen ${className ?? ''}`}><div className="pic"><Photo pic={pkg.pic} sizes="120px" /></div><div><b>{pkg.name}, {pkg.stay}</b><span className="small muted">{text}</span></div><button type="button" className="more" onClick={onClick}>{action}<span className="sr"> {pkg.name}, {pkg.stay}</span></button></div>
);

// The step and the package come from the address. It is read in the browser, so the page is finished ahead of time.
export default function Planner() {
  const { step, package: packageId } = useAddress();
  return <PlanStep step={Math.min(REVIEW, Math.max(1, parseInt(step, 10) || 1))} packageId={packageId} />;
}

export function PlanStep({ step, packageId }) {
  const router = useRouter();
  const site = useSite();
  const { findPackage } = site;
  const [plan, change, ready] = useDraft('plan', emptyPlan);
  const [errors, setErrors] = useState({});
  const [today, setToday] = useState('');
  const pkg = findPackage(plan.package);
  const openStep = ready ? firstOpenStep(plan, step) : 0;

  // A changed trip is a new request, so it gets a new number at the review.
  const set = (patch) => {
    change({ ...patch, ref: '' });
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([name]) => !(name in patch) && name !== 'places')));
  };
  const takePackage = (p) => set({ package: p.id, places: plan.places.filter((name) => name.toLowerCase() !== p.to), days: packageDays(p) });

  useEffect(() => setToday(todayISO()), []);

  // From a package page: start with that package, then drop it from the address so Remove stays removed.
  useEffect(() => {
    const wanted = ready && findPackage(packageId);
    if (!wanted) return;
    change({ package: wanted.id, places: [], other: '', days: packageDays(wanted), ref: '' });
    router.replace('/plan');
  }, [ready, packageId, findPackage, change, router]);

  // A link into the middle goes back to the first step that is still open.
  useEffect(() => {
    if (openStep) router.replace(stepHref(openStep));
    else if (ready && step === REVIEW && !plan.ref) change({ ref: newRef() });
  }, [openStep, ready, step, plan.ref, change, router]);

  if (step === REVIEW) {
    if (!ready || openStep || !plan.ref) return <div className="wrap narrow page-top"><h1>Check your trip</h1></div>;
    const name = plan.name.trim();
    return (
      <ReviewPage
        title={`Check your trip, ${name.split(' ')[0]}`}
        text={pkg ? 'We call you to confirm the dates and the price.' : 'We reply with a plan and a price for your group.'}
        trail={[['Plan a trip', '/plan'], ['Review']]}
        request={{ heading: pkg ? 'New package booking' : 'New trip request', booking: Boolean(pkg), name, groups: planGroups(site, plan), body: { ref: plan.ref, kind: 'plan', plan } }}
        changes={[1, 2, 3, 4].map(stepHref)}
      />
    );
  }

  const submit = (e) => {
    e.preventDefault();
    if (showErrors(e.currentTarget, setErrors, stepErrors(plan, step))) return;
    router.push(stepHref(step + 1));
  };

  const text = (name) => ({ name, value: plan[name], onChange: (e) => set({ [name]: e.target.value }) });
  const radio = (name, value) => ({ name, value, checked: plan[name] === value, onChange: () => set({ [name]: value }) });
  const offers = readyPackages(site, plan);
  const next = step === 4 ? 'Review' : 'Next';
  const back = step > 1 && <Link className="btn btn-l" href={stepHref(step - 1)}>Back</Link>;
  const groupError = (name) => errors[name] && <p className="err" id={`pe-${name}`}>{errors[name]}</p>;

  return (
    <>
      <div className="wrap page-top">
        <Crumbs trail={[['Plan a trip']]} />
        <p className="steps"><span>Step {step} of 4</span>{[1, 2, 3, 4].map((i) => <i key={i} className={i <= step ? 'on' : undefined} />)}</p>
        <h1>{steps[step][0]}</h1><p>{steps[step][1]}</p>
      </div>
      <section className="sec"><div className="wrap split">
        <form id="plan" noValidate onSubmit={submit}>
          {step === 1 && (
            <>
              {pkg && <PackageRow pkg={pkg} text="Your package" action="Remove" onClick={() => set({ package: '' })} />}
              <fieldset aria-describedby={errors.places && 'pe-places'}>
                <legend className="sr">Places</legend>
                <div className="tiles">
                  {planPlaces(site).map(({ name, pic }) => (
                    <label className="tile" key={name}>
                      <input type="checkbox" name="places" value={name} checked={plan.places.includes(name)} onChange={(e) => set({ places: e.target.checked ? [...plan.places, name] : plan.places.filter((x) => x !== name) })} />
                      <span className="pic"><Photo pic={pic} sizes="(min-width: 768px) 200px, 45vw" /></span><b>{name}</b>
                    </label>
                  ))}
                </div>
                {groupError('places')}
              </fieldset>
              <div id="ready" aria-live="polite">
                {offers.length > 0 && <><h2>Ready packages for this place</h2>{offers.map((p) => <PackageRow key={p.id} className="offer" pkg={p} text={`${rupees(priceOf(p))} ${p.per}`} action="Use this" onClick={() => takePackage(p)} />)}</>}
              </div>
              <div className="fields two after">
                <Field id="p-other" label="Somewhere else" optional full>{(p) => <input maxLength={120} placeholder="For example Dalhousie or Spiti" {...text('other')} {...p} />}</Field>
                <Field id="p-from" label="Starting from" full>{(p) => <select {...text('from')} {...p}>{site.cities.map((c) => <option key={c.id}>{c.name}</option>)}</select>}</Field>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="fields two">
                <Field id="p-date" label="Leaving on" error={errors.date}>{(p) => <input type="date" min={today} {...text('date')} {...p} />}</Field>
                <Stepper label="Number of days" value={plan.days} min={1} max={30} onChange={(days) => set({ days })} />
                <Stepper label="Adults" value={plan.adults} min={1} max={40} onChange={(adults) => set({ adults })} />
                <Stepper label="Children" value={plan.kids} min={0} max={20} onChange={(kids) => set({ kids })} />
              </div>
              <div className="after"><Option type="checkbox" title="My dates can move by a few days" name="flexible" checked={plan.flexible} onChange={(e) => set({ flexible: e.target.checked })} /></div>
            </>
          )}
          {step === 3 && (
            <>
              <fieldset><legend>Car</legend><div className="opts">
                <Option title="Suggest one for me" text={`For ${plural(plan.adults + plan.kids, 'traveller')}`} {...radio('car', '')} />
                {site.cars.map((m) => <Option key={m.id} title={m.name} text={`${m.seats} seats, ${m.bags} bags`} {...radio('car', m.id)} />)}
              </div></fieldset>
              <fieldset className="after-l"><legend>Hotel</legend><div className="opts">{stays.map(([name, about]) => <Option key={name} title={name} text={about} {...radio('stay', name)} />)}</div></fieldset>
            </>
          )}
          {step === 4 && (
            <>
              <fieldset aria-describedby={errors.budget && 'pe-budget'}><legend>Budget for the whole group</legend><div className="opts">{site.settings.budgets.map((b) => <Option key={b} title={b} {...radio('budget', b)} />)}</div>{groupError('budget')}</fieldset>
              <div className="fields two after-l">
                <Field id="p-name" label="Your name" error={errors.name}>{(p) => <input autoComplete="name" maxLength={60} {...text('name')} {...p} />}</Field>
                <Field id="p-phone" label="Mobile number" error={errors.phone}>{(p) => <input type="tel" inputMode="numeric" autoComplete="tel" maxLength={18} placeholder="10 digits" {...text('phone')} {...p} />}</Field>
                <Field id="p-note" label="Anything we should know" optional full>{(p) => <textarea maxLength={300} placeholder="Older parents, food, places you must see" {...text('note')} {...p} />}</Field>
              </div>
            </>
          )}
          <div className="btns cta-in after-l">{back}<button className="btn btn-y" type="submit">{next}</button></div>
        </form>
        <aside className="panel stick so-far" aria-label="Your trip so far"><h2>Your trip so far</h2><Sum rows={planGroups(site, plan).flatMap(([, rows]) => rows)} /></aside>
      </div></section>
      <ActionBar>{back || <span className="small muted">Takes about a minute</span>}<button className="btn btn-y" type="submit" form="plan">{next}</button></ActionBar>
    </>
  );
}
