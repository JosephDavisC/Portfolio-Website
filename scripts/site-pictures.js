// Makes the small WebP copies the pages show. Run after adding a picture: node scripts/site-pictures.js <address> <max width>
// Example: node scripts/site-pictures.js /article_media/my-post/photo.png 1400
// The original stays where it is, for Google Images, the sitemap and share cards.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const list = path.join(root, 'src/site/pictures.json');
const [address, size] = process.argv.slice(2);
const max = Number(size);
if (!address?.startsWith('/') || !max) {
  console.error('Usage: node scripts/site-pictures.js /article_media/my-post/photo.png 1400');
  process.exit(1);
}

// An existing WebP that is small enough is used as it is
const twin = address.replace(/\.\w+$/, '.webp');
const source = fs.existsSync(path.join(root, 'public', twin)) ? twin : address;
let file = source;
let { width, height } = await sharp(path.join(root, 'public', source)).metadata();
if (width > max || !source.endsWith('.webp')) {
  const name = address.replace(/\.\w+$/, '').replace(/^\//, '').replace(/\W+/g, '-').toLowerCase();
  file = `/images/site/a/${name}-${max}.webp`;
  ({ width, height } = await sharp(path.join(root, 'public', source))
    .rotate()
    .resize({ width: max, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(path.join(root, 'public', file)));
}
const pictures = JSON.parse(fs.readFileSync(list, 'utf8'));
pictures[`${address}@${max}`] = [file, width, height];
const lines = Object.entries(pictures)
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`);
fs.writeFileSync(list, `{\n${lines.join(',\n')}\n}\n`);
console.log(`${file} (${width} x ${height})`);
