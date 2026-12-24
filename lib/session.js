// Server only. Who is asking: every admin page, action and route goes through here.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_HOURS, isSession, makeSession } from './auth';

const NAME = 'dft_admin';
const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_HOURS * 3600 };

export const isAdmin = async () => isSession((await cookies()).get(NAME)?.value, process.env.ADMIN_PASSWORD_HASH);

export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

export const startSession = async () => (await cookies()).set(NAME, makeSession(process.env.ADMIN_PASSWORD_HASH), options);

export const endSession = async () => (await cookies()).delete(NAME);
