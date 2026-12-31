// Loaded into the test server: answers for Cloudflare R2, so tests never reach the real one. It keeps the files
// in the test database's `r2` collection, where the suite can look.
import { MongoClient } from 'mongodb';

const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const request = input instanceof Request ? input : null;
  const { hostname, pathname } = new URL(request?.url ?? input);
  if (!hostname.endsWith('r2.cloudflarestorage.com')) return real(input, init);
  const client = await new MongoClient(process.env.MONGODB_URI).connect();
  const files = client.db(process.env.MONGODB_DB).collection('r2');
  try {
    if (!/^AWS4-HMAC-SHA256 Credential=test_id\/\d{8}\/auto\/s3\/aws4_request, .*Signature=[0-9a-f]{64}$/.test(request?.headers.get('Authorization'))) return new Response('', { status: 403 });
    if (await files.findOne({ _id: 'down' })) return new Response('', { status: 500 });
    if (request.method === 'PUT') {
      const body = Buffer.from(await request.arrayBuffer());
      await files.insertOne({ _id: pathname, size: body.length, body });
      return new Response('');
    }
    if (request.method === 'DELETE') {
      await files.deleteOne({ _id: pathname });
      return new Response(null, { status: 204 });
    }
    const file = await files.findOne({ _id: pathname });
    return file ? new Response(file.body.buffer) : new Response('', { status: 404 });
  } finally {
    await client.close();
  }
};
