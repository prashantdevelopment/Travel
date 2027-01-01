'use client';

import { useActionState } from 'react';
import { changeItem } from '@/app/admin/contentActions';
import { Photo } from '../ui';

// `photos`: uploads that only this item uses, so nothing else would miss them.
export default function DeleteItem({ name, id, one, photos }) {
  const [{ error }, action, busy] = useActionState(changeItem.bind(null, name, id), {});
  return (
    <details className="delete narrow">
      <summary>Delete this {one}</summary>
      <p>It is gone for good. To take it off the website for some time, use Hide in the list.</p>
      {photos.length > 0 && <><p>Delete the photo file from your storage too? No other part of the website uses it. If you keep it, you can choose it again later.</p><div className="ask-pics">{photos.map((pic) => <Photo key={pic} pic={pic} alt="The photo" sizes="140px" />)}</div></>}
      <form className="ask-btns" action={action}>
        {photos.length > 0 && <button className="btn btn-d" type="submit" name="do" value="deleteWithPhotos" disabled={busy}>Delete it and the photo file</button>}
        <button className="btn btn-d" type="submit" name="do" value="delete" disabled={busy}>{photos.length > 0 ? 'Delete it, keep the photo file' : 'Yes, delete it'}</button>
      </form>
      {error && <p className="err" role="alert">{error}</p>}
    </details>
  );
}
