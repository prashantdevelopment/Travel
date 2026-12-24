'use client';

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { saveItem } from '@/app/admin/contentActions';
import { monthNames } from '@/lib/catalog';
import { photoNames } from '@/lib/photos';
import { Field, Photo } from '../ui';

const isWide = ({ type, full }) => full || ['long', 'lines', 'pic', 'months', 'bool'].includes(type);

function PhotoField({ field, value, error }) {
  const [pic, setPic] = useState(value);
  return (
    <fieldset className="ff full" aria-describedby={error && `c-${field.name}-e`}>
      <legend>{field.label}</legend>
      {pic && <div className="pic-now"><Photo pic={pic} sizes="240px" /></div>}
      <details className="pic-all" open={!pic}>
        <summary>{pic ? 'Choose another photo' : 'Choose a photo'}</summary>
        <div className="pics">{photoNames.map((name) => (
          <label key={name}><input type="radio" name={field.name} value={name} checked={pic === name} onChange={() => setPic(name)} aria-invalid={error ? true : undefined} /><Photo pic={name} alt={name.replaceAll('-', ' ')} sizes="110px" /></label>
        ))}</div>
      </details>
      {error && <p className="err" id={`c-${field.name}-e`}>{error}</p>}
    </fieldset>
  );
}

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
  return <input type={type === 'link' ? 'url' : 'text'} maxLength={max} defaultValue={value} {...shared} />;
}

// The form of any item, built from the fields in lib/contentSets.js.
export default function ItemForm({ name, id, fields, item }) {
  const [state, action, busy] = useActionState(saveItem.bind(null, name, id), {});
  const { errors = {}, error, saved } = state;
  const form = useRef(null);

  useEffect(() => {
    if (state.errors) form.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [state]);

  // Sent by hand, because React would empty the form after a refused save.
  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  return (
    <form ref={form} className="panel narrow" noValidate onSubmit={submit}>
      <div className="fields two">
        {fields.map((f) => {
          const value = item[f.name];
          if (f.type === 'pic') return <PhotoField key={f.name} field={f} value={value} error={errors[f.name]} />;
          if (f.type === 'months') return <Months key={f.name} field={f} value={value} error={errors[f.name]} />;
          if (f.type === 'bool') return <label key={f.name} className="opt full"><input type="checkbox" name={f.name} defaultChecked={value} /><span><b>{f.label}</b></span></label>;
          return <Field key={f.name} id={`c-${f.name}`} label={f.label} optional={!f.must && f.type !== 'select'} full={isWide(f)} help={f.help} error={errors[f.name]}>{(p) => <Control field={f} value={value} {...p} />}</Field>;
        })}
      </div>
      <div className="save-bar">
        <button className="btn btn-y" type="submit" disabled={busy}>{busy ? 'Saving' : 'Save'}</button>
        <p role="status">{!busy && (error ? <span className="err">{error}</span> : state.errors ? <span className="err">Check the marked fields.</span> : saved && <span className="save">Saved. The website shows it now.</span>)}</p>
      </div>
    </form>
  );
}
