'use client';

import { useActionState } from 'react';
import { changeItem } from '@/app/admin/contentActions';
import { Icon } from '../ui';

export default function RowActions({ name, id, title, hidden }) {
  const [{ error }, action, busy] = useActionState(changeItem.bind(null, name, id), {});
  const button = (what, content, label) => <button className="btn btn-l btn-s" type="submit" name="do" value={what} disabled={busy} aria-label={`${label} ${title}`}>{content}</button>;
  return (
    <form className="acts" action={action}>
      {button('up', <Icon name="expand_more" />, 'Move up')}
      {button('down', <Icon name="expand_more" />, 'Move down')}
      {hidden ? button('show', 'Show', 'Show') : button('hide', 'Hide', 'Hide')}
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}
