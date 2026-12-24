// Loaded into the test server: answers for ImageKit, so tests never reach the real one. It remembers what it
// got in the test database's `imagekit` collection, where the suite can look.
import { MongoClient } from 'mongodb';

const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const { hostname, pathname } = new URL(input instanceof Request ? input.url : input);
  if (!hostname.endsWith('imagekit.io')) return real(input, init);
  const client = await new MongoClient(process.env.MONGODB_URI).connect();
  const files = client.db(process.env.MONGODB_DB).collection('imagekit');
  try {
    if (init.headers.Authorization !== `Basic ${btoa('test_key:')}`) return new Response('', { status: 403 });
    if (await files.findOne({ _id: 'down' })) return new Response('', { status: 500 });
    if (init.method === 'DELETE') {
      await files.deleteOne({ _id: pathname.split('/').at(-1) });
      return new Response(null, { status: 204 });
    }
    const file = init.body.get('file');
    const name = `photo_${(await files.countDocuments()) + 1}.jpg`;
    await files.insertOne({ _id: `id-${name}`, size: file.size, folder: init.body.get('folder') });
    return Response.json({ fileId: `id-${name}`, filePath: `/${init.body.get('folder')}/${name}` });
  } finally {
    await client.close();
  }
};
