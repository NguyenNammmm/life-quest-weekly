import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Static hosts can omit paths named node_modules. Expo exports its bundled
// fonts and icons under that name. Keep their hashed filenames and references.
const assets = join('dist', 'assets');
const original = join(assets, 'node_modules');
const vendor = join(assets, 'vendor');
await mkdir(vendor, { recursive: true });
for (const dir of await readdir(original)) {
  await rename(join(original, dir), join(vendor, dir.replace(/^@/, 'scope-')));
}

const scripts = join('dist', '_expo', 'static', 'js', 'web');
for (const name of await readdir(scripts)) {
  if (!name.endsWith('.js')) continue;
  const path = join(scripts, name);
  const source = await readFile(path, 'utf8');
  const relocated = source
    .replaceAll('assets/node_modules/@', 'assets/vendor/scope-')
    .replaceAll('assets/node_modules/', 'assets/vendor/');
  if (relocated !== source) await writeFile(path, relocated);
}
