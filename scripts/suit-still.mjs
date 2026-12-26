// Writes a costume file's best moment for a still picture (docs/costume-file.md, `still`) without making the file again.
//   node scripts/suit-still.mjs FILE.suit SECONDS   (after the opening, so its pictures are the ones that stay in memory)
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
const [file, at] = process.argv.slice(2), b = readFileSync(file), still = Number(at), n = b.readUInt32LE(16), head = 20 + n * 4, cut = head + b.readUInt32LE(8), raw = inflateSync(b.subarray(head, cut)), len = raw.readUInt32LE(0);
const o = JSON.parse(raw.subarray(4, 4 + len)); if (!(still >= o.open && still < o.open + o.loop)) throw new Error(`${o.id}: ${at} s is not in its round (${o.open} to ${o.open + o.loop})`);
const text = Buffer.from(JSON.stringify({ ...o, still })), size = Buffer.alloc(4); size.writeUInt32LE(text.length);
const all = Buffer.concat([size, text, raw.subarray(4 + len)]), z = deflateSync(all, { level: 9 }), top = Buffer.from(b.subarray(0, head)); top.writeUInt32LE(z.length, 8); top.writeUInt32LE(all.length, 12);
writeFileSync(file, Buffer.concat([top, z, b.subarray(cut)])); console.log(`${o.id}: still at ${still} s`);
