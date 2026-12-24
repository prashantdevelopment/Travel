'use client';

import { useActionState } from 'react';
import { addBooking } from '@/app/admin/actions';
import { Field } from '../ui';

const fields = [
  ['name', 'Customer name', { maxLength: 60 }],
  ['phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', maxLength: 18, placeholder: '10 digits' }],
  ['about', 'Trip', { maxLength: 120, placeholder: 'Zirakpur to Manali, Innova' }, 'full'],
  ['date', 'Travel date', { type: 'date' }, 'optional'],
  ['total', 'Fare', { inputMode: 'numeric', maxLength: 12 }, 'optional'],
  ['pickup', 'Pickup address', { maxLength: 140 }, 'optional full'],
  ['note', 'Note', { maxLength: 300 }, 'optional full'],
];

export default function AddBooking() {
  const [{ errors = {}, values = {} }, action, busy] = useActionState(addBooking, {});
  return (
    <form action={action} className="panel narrow">
      <div className="fields two">
        {fields.map(([name, label, attributes, kind = '']) => (
          <Field key={name} id={`n-${name}`} label={label} error={errors[name]} optional={kind.includes('optional')} full={kind.includes('full')}>{(p) => <input name={name} defaultValue={values[name]} {...attributes} {...p} />}</Field>
        ))}
        <button className="btn btn-y" type="submit" disabled={busy}>{busy ? 'Saving' : 'Add booking'}</button>
      </div>
    </form>
  );
}
