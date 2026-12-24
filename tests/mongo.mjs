// A throwaway MongoDB for tests on port 27018, using the installed mongod program (or MONGOD=<path>).
// It has its own files in the temp folder, removed at the end, and never touches the database on 27017.
import { spawn } from 'child_process';
import { mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { MongoClient } from 'mongodb';

const PORT = 27018;
export const uri = `mongodb://127.0.0.1:${PORT}`;
export const DB = `dhruv_test_${process.pid}`; // its own name each run, so pages kept from another run are not used

function program() {
  if (process.env.MONGOD) return process.env.MONGOD;
  if (process.platform !== 'win32') return 'mongod';
  const folder = 'C:/Program Files/MongoDB/Server';
  return join(folder, readdirSync(folder).sort((a, b) => parseFloat(a) - parseFloat(b)).at(-1), 'bin', 'mongod.exe');
}

// Resolves to stop().
export async function startMongo() {
  const probe = new MongoClient(uri, { serverSelectionTimeoutMS: 300 });
  if (await probe.connect().then(() => true, () => false)) throw new Error(`port ${PORT} is already in use; stop that database first`);
  const folder = mkdtempSync(join(tmpdir(), 'dhruv-test-'));
  const server = spawn(program(), ['--port', PORT, '--dbpath', folder, '--bind_ip', '127.0.0.1'], { stdio: 'ignore' });
  const closed = new Promise((done) => server.once('exit', done));
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 20000 });
  await client.connect();
  await client.close();
  return async () => {
    server.kill();
    await closed;
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  };
}
