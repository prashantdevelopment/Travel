'use client';

import { useActionState } from 'react';
import { changeItem } from '@/app/admin/contentActions';

export default function DeleteItem({ name, id, one }) {
  const [{ error }, action, busy] = useActionState(changeItem.bind(null, name, id), {});
  return (
    <details className="delete narrow">
      <summary>Delete this {one}</summary>
      <p>It is gone for good. To take it off the website for some time, use Hide in the list.</p>
      <form action={action}><button className="btn btn-d" type="submit" name="do" value="delete" disabled={busy}>Yes, delete it</button></form>
      {error && <p className="err" role="alert">{error}</p>}
    </details>
  );
}
