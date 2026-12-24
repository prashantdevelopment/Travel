import { redirect } from 'next/navigation';
import LoginForm from '@/components/admin/LoginForm';
import { Brand } from '@/components/ui';
import { hasDb } from '@/lib/db';
import { isAdmin } from '@/lib/session';

export const metadata = { title: 'Log in' };

export default async function Login() {
  if (await isAdmin()) redirect('/admin');
  const ready = hasDb() && process.env.ADMIN_PASSWORD_HASH;
  return (
    <main className="login"><div className="panel">
      <Brand />
      <h1>Admin login</h1>
      {ready ? <LoginForm /> : <p>The admin is not set up yet. Add the database address and the password to the server settings first.</p>}
    </div></main>
  );
}
