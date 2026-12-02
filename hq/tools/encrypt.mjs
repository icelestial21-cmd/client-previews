// Usage: node hq/tools/encrypt.mjs /path/to/data.json
// Validates the data file, encrypts it to the public key in hq/keys.json and writes hq/data.enc.json.
// Never commit the plain data.json.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { encryptTo } from './hq-crypto.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2];
if (!src) { console.error('Give the path to data.json'); process.exit(1); }
const raw = await readFile(src, 'utf8');
const data = JSON.parse(raw);
for (const k of ['generatedAt', 'fy', 'deals', 'payments', 'expenses', 'email']) {
  if (!(k in data)) { console.error('data.json is missing "' + k + '"'); process.exit(1); }
}
const keys = JSON.parse(await readFile(path.join(here, '..', 'keys.json'), 'utf8'));
const box = await encryptTo(keys.pub, JSON.stringify(data));
box.updated = data.generatedAt; // only the timestamp is visible without the passcode
await writeFile(path.join(here, '..', 'data.enc.json'), JSON.stringify(box));
console.log('Wrote hq/data.enc.json for', data.generatedAt, '-', data.deals.length, 'deals');
