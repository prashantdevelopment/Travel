'use client';

import { useActionState } from 'react';
import { updateBooking } from '@/app/admin/actions';
import { statuses } from '@/lib/adminView';
import { Field } from '../ui';

export default function ManageForm({ booking }) {
  const [{ errors = {}, values = booking, saved, at }, action, busy] = useActionState(updateBooking.bind(null, booking.ref), {});
  // React resets the form after each save. The select needs a new key to start from the new choice.
  return (
    <>
      <form action={action} className="fields">
        <Field id="m-status" label="Status" error={errors.status}>{(p) => <select key={at} name="status" defaultValue={values.status} {...p}>{statuses.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>}</Field>
        <Field id="m-fare" label="Final fare" error={errors.finalFare}>{(p) => <input name="finalFare" inputMode="numeric" maxLength={12} defaultValue={values.finalFare || ''} placeholder={booking.total || ''} {...p} />}</Field>
        <Field id="m-driver" label="Driver and car number">{(p) => <input name="driver" maxLength={100} defaultValue={values.driver} {...p} />}</Field>
        <Field id="m-memo" label="Your note, only you see it">{(p) => <textarea name="memo" maxLength={500} defaultValue={values.memo} {...p} />}</Field>
        <button className="btn btn-y btn-w" type="submit" disabled={busy}>{busy ? 'Saving' : 'Save'}</button>
      </form>
      <p className="save" role="status">{saved && !busy ? 'Saved.' : ''}</p>
    </>
  );
}
