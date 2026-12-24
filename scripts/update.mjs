// Copies overhead24.com's public figures and stamps here. Runs every day in GitHub Actions; needs
// only Node 22 and no keys. A published manifest is never replaced: if the site ever gave a
// different one, this stops with an error.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://overhead24.com';
const HEADERS = { 'user-agent': 'overhead24-data (+https://github.com/dav3trad3r/overhead24-data)' };
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

async function get(path) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(SITE + path, { headers: HEADERS }).catch((err) => err);
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const why = `${path}: ${res.status ?? res.message}`;
    if (attempt === 4) throw new Error(why);
    console.log(`${why}, trying again`);
    await new Promise((r) => setTimeout(r, attempt * 20_000));
  }
}
const json = async (path) => JSON.parse(await get(path)).data;

// --- Passes: the current month so far, and any month that isn't here whole yet ---
const { available } = await json('/api/overpasses');
const daysIn = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
for (let m = available.from.slice(0, 7); m <= available.to.slice(0, 7); ) {
  const file = `overpasses/${m}.csv`;
  const had = existsSync(file) ? Number(readFileSync(file, 'utf8').split('\r\n')[1].split(',')[1]) : 0;
  const first = m === available.from.slice(0, 7) ? +available.from.slice(8) : 1;
  if (had < daysIn(m) - first + 1) {
    const csv = (await get(`/api/overpasses?country=all&month=${m}&format=csv`)).toString('utf8');
    const lines = csv.trimEnd().split('\r\n');
    if (!lines[0].startsWith('month,days,country,') || lines.length < 1000) {
      throw new Error(`${file}: not the file expected`);
    }
    const days = Number(lines[1].split(',')[1]);
    if (days < had) throw new Error(`${file}: ${days} days, but ${had} are here already`);
    writeFileSync(file, csv);
    console.log(`${file}: ${days} days, ${lines.length - 1} rows`);
  }
  const next = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 1));
  m = next.toISOString().slice(0, 7);
}

// --- Stamps: each day's manifest and proof, once it is in a Bitcoin block ---
const { stamps } = await json('/api/stamps');
const digests = new Map(stamps.map((s) => [s.day, s.digest]));
let added = 0;
for (const s of stamps.filter((x) => x.status === 'confirmed').reverse()) {
  const file = `stamps/${s.day}.json`;
  if (existsSync(file)) {
    if (sha256(readFileSync(file)) !== s.digest) throw new Error(`${file}: the site's has changed`);
    if (existsSync(`${file}.ots`)) continue;
  }
  const [manifest, ots] = await Promise.all([get(s.manifestUrl), get(s.proofUrl)]);
  if (sha256(manifest) !== s.digest) throw new Error(`${file}: not the manifest that was stamped`);
  if (!ots.includes(Buffer.from(s.digest, 'hex'))) throw new Error(`${file}.ots: for another file`);
  const before = new Date(Date.parse(s.day) - 86_400_000).toISOString().slice(0, 10);
  const { prev } = JSON.parse(manifest);
  if (digests.has(before) && prev !== digests.get(before)) throw new Error(`${file}: chain broken`);
  writeFileSync(file, manifest);
  writeFileSync(`${file}.ots`, ots);
  added++;
}
console.log(`stamps: ${added} added, ${stamps.length} on the site`);
