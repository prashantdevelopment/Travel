import { unseenRequests } from '@/lib/requests';
import { isAdmin } from '@/lib/session';

// Asked every half minute by an open admin page.
export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: 'Log in first.' }, { status: 401 });
  try {
    return Response.json(await unseenRequests(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Reading new requests failed:', error);
    return Response.json({ error: 'The database did not answer.' }, { status: 500 });
  }
}
