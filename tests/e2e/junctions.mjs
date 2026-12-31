// Windows lets only some accounts make symbolic links, and the Cloudflare build needs a few. Loaded into that
// build, this makes a junction (allowed for everyone) when a link is refused.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { dirname, resolve } from 'node:path';

const real = fs.symlinkSync;
fs.symlinkSync = (target, path, type) => {
  try {
    return real(target, path, type);
  } catch (error) {
    if (error.code !== 'EPERM') throw error;
    const full = resolve(dirname(path), target);
    return fs.statSync(full).isDirectory() ? real(full, path, 'junction') : fs.copyFileSync(full, path);
  }
};
syncBuiltinESMExports();
