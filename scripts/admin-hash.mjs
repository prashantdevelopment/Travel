// npm run admin:hash: asks for the owner's password (not shown while typing) and prints the line for .env.local.
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { hashPassword } from '../lib/auth.js';

const hidden = new Writable({ write: (chunk, encoding, done) => done() });
const terminal = createInterface({ input: process.stdin, output: hidden, terminal: true });
const ask = async (question) => {
  process.stdout.write(question);
  const answer = await terminal.question('');
  process.stdout.write('\n');
  return answer;
};

const password = await ask('New admin password (10 characters or more): ');
const again = password.length >= 10 ? await ask('Type it again: ') : '';
terminal.close();
if (password.length < 10) console.error('Too short. Use 10 characters or more.');
else if (password !== again) console.error('The two did not match. Nothing was made.');
else console.log(`\nPut this line in .env.local, and the part after = in Cloudflare (npx wrangler secret put ADMIN_PASSWORD_HASH):\n\nADMIN_PASSWORD_HASH=${hashPassword(password)}`);
process.exitCode = password.length >= 10 && password === again ? 0 : 1;
