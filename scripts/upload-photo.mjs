// Adds a photo to the villamedia folder: npm run upload -- path/to/photo.jpg new-room-bed
import { readFile } from 'node:fs/promises';

const [file, id] = process.argv.slice(2);
if (!file || !/^[a-z0-9-]+$/.test(id ?? '')) {
  console.error('Usage: npm run upload -- <photo.jpg> <name-with-dashes>');
  process.exit(1);
}
const form = new FormData();
form.set('file', new Blob([await readFile(file)]), file);
form.set('upload_preset', 'villagrande');
form.set('asset_folder', 'villamedia');
form.set('public_id', id);
const res = await fetch('https://api.cloudinary.com/v1_1/dpvkfc93p/image/upload', { method: 'POST', body: form });
const out = await res.json();
if (!res.ok) { console.error(out.error?.message ?? res.statusText); process.exit(1); }
console.log(`Uploaded. Now add '${out.public_id}' with a short description to src/data/photos.ts`);
