'use client';

import { Fragment, startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { saveItem } from '@/app/admin/contentActions';
import { monthNames } from '@/lib/catalog';
import { Field } from '../ui';
import { PHOTO_KEPT } from '@/lib/photos';
import Ask from './Ask';
import PhotoField from './PhotoField';

const isWide = ({ type, full }) => full || ['long', 'lines', 'pic', 'months', 'bool'].includes(type);

const Months = ({ field, value = [], error }) => (
  <fieldset className="ff full" aria-describedby={error && `c-${field.name}-e`}>
    <legend>{field.label}</legend>
    <div className="months">{monthNames.map((name, i) => <label key={name}><input type="checkbox" name={field.name} value={i} defaultChecked={value.includes(i)} aria-invalid={error ? true : undefined} /><span>{name.slice(0, 3)}</span></label>)}</div>
    {error && <p className="err" id={`c-${field.name}-e`}>{error}</p>}
  </fieldset>
);

function Control({ field, value, ...p }) {
  const { name, type, max, hold, options } = field;
  const shared = { name, placeholder: hold, ...p };
  if (type === 'select') {
    const known = options.some(([id]) => id === value);
    return <select name={name} defaultValue={known ? value : ''} {...p}>{!known && <option value="">Choose one</option>}{options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>;
  }
  if (type === 'long') return <textarea rows={3} maxLength={max} defaultValue={value} {...shared} />;
  if (type === 'lines') return <textarea rows={Math.max(3, (value?.length ?? 0) + 1)} defaultValue={value?.join('\n')} {...shared} />;
  if (type === 'number') return <input inputMode="decimal" maxLength={12} defaultValue={value || (field.must && value === 0 ? 0 : '')} {...shared} />;
  if (type === 'date') return <input type="date" defaultValue={value} {...shared} />;
  if (type === 'phone') return <input type="tel" inputMode="numeric" maxLength={max} defaultValue={value} {...shared} />;
  return <input type={{ link: 'url', email: 'email' }[type] ?? 'text'} maxLength={max} defaultValue={value} {...shared} />;
}

// The form of any item, built from the fields in lib/contentSets.js.
// `onlyHere`: uploads that only this item uses, so they can go when it gets other photos.
export default function ItemForm({ name, id, fields, item, uploads, onlyHere }) {
  const [state, action, busy] = useActionState(saveItem.bind(null, name, id), {});
  const { errors = {}, error, saved, kept } = state;
  const [asking, setAsking] = useState(null); // { data, pics } while the owner decides about the old photos
  const form = useRef(null);

  useEffect(() => {
    if (state.errors) form.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [state]);

  // Sent by hand, because React would empty the form after a refused save.
  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const now = [...data.values()];
    const pics = onlyHere.filter((pic) => !now.includes(pic));
    if (pics.length) setAsking({ data, pics });
    else startTransition(() => action(data));
  };

  const answer = (drop) => {
    const { data } = asking;
    if (drop) data.set('dropPhotos', 'yes');
    setAsking(null);
    startTransition(() => action(data));
  };

  const control = (f) => {
    const value = item[f.name];
    if (f.type === 'pic') return <PhotoField key={uploads.join()} field={f} value={value} error={errors[f.name]} uploads={uploads} />;
    if (f.type === 'months') return <Months field={f} value={value} error={errors[f.name]} />;
    if (f.type === 'bool') return <label className="opt full"><input type="checkbox" name={f.name} defaultChecked={value} /><span><b>{f.label}</b></span></label>;
    return <Field id={`c-${f.name}`} label={f.label} optional={!f.must && f.type !== 'select'} full={isWide(f)} help={f.help} error={errors[f.name]}>{(p) => <Control field={f} value={value} {...p} />}</Field>;
  };

  return (
    <form ref={form} className="panel narrow" noValidate onSubmit={submit}>
      <div className="fields two">
        {fields.map((f) => <Fragment key={f.name}>{f.part && <h2 className="part">{f.part}</h2>}{control(f)}</Fragment>)}
      </div>
      <div className="save-bar">
        <button className="btn btn-y" type="submit" disabled={busy}>{busy ? 'Saving' : 'Save'}</button>
        <p role="status">{!busy && (error ? <span className="err">{error}</span> : state.errors ? <span className="err">Check the marked fields.</span> : saved && <span className="save">Saved. The website shows it now.</span>)}</p>
        {!busy && kept && <p className="err" role="alert">{PHOTO_KEPT}</p>}
      </div>
      {asking && (
        <Ask title={asking.pics.length > 1 ? 'Delete the old photos?' : 'Delete the old photo?'} text="No other part of the website uses it. Deleted photos cannot be brought back." pics={asking.pics} onClose={() => setAsking(null)}>
          <button className="btn btn-y" type="button" onClick={() => answer(false)}>Save, keep it</button>
          <button className="btn btn-d" type="button" onClick={() => answer(true)}>Save and delete it</button>
        </Ask>
      )}
    </form>
  );
}
