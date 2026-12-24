'use client';

import { useActionState } from 'react';
import { login } from '@/app/admin/actions';
import { Field } from '../ui';

export default function LoginForm() {
  const [{ error }, action, busy] = useActionState(login, {});
  return (
    <form action={action} className="fields">
      <Field id="password" label="Password" error={error}>{(p) => <input type="password" name="password" autoComplete="current-password" required maxLength={200} {...p} />}</Field>
      <button className="btn btn-y btn-w" type="submit" disabled={busy}>{busy ? 'Checking' : 'Log in'}</button>
    </form>
  );
}
