// Writes the full HTML of every public page, so Google, AI readers and link previews see
// the same text people do. Each page is drawn by the same React code that runs in the browser.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import react from '@vitejs/plugin-react-swc';
import sharp from 'sharp';
import { build } from 'vite';
import { checkWebpTwins } from './check-webp-twins.js';
import { checkContentRules } from './check-content-rules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const distPath = path.join(root, 'dist');

// Build guards. Each one exists because the bug it describes actually shipped
// and was invisible in dev. They run as part of the build, so they also stop a
// deploy. See the file headers for what each covers.
checkWebpTwins();
checkContentRules();

const milestones = JSON.parse(fs.readFileSync(path.join(root, 'src/data/milestones.json'), 'utf8'));

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- Photos of the home page for image search ---------- */

// Helper: build hidden SEO image block from an array of { src, alt }
function buildSeoImagesBlock(images) {
  if (!images.length) return '';
  const seen = new Set();
  const tags = images
    .filter((img) => {
      if (!img.src || seen.has(img.src)) return false;
      seen.add(img.src);
      return true;
    })
    .map((img) => {
      const alt = (img.alt || '').replace(/"/g, '&quot;');
      const tag = `<img src="${img.src}" alt="${alt}" loading="lazy">`;
      // This block is `hidden`, but browsers still fetch images in a
      // display:none subtree, so these crawler-only tags would otherwise pull the
      // full-size original. Wrapping in <picture> keeps the <img src> on the
      // original, which is what crawlers read and what the sitemap and og:image
      // declare, while browsers take the .webp. Only emitted when the twin
      // exists: a <source> pointing at a missing file renders broken instead of
      // falling back.
      const webp = img.src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
      const hasTwin =
        webp !== img.src &&
        fs.existsSync(path.join(__dirname, '..', 'public', webp));
      return hasTwin
        ? `    <picture><source srcset="${webp}" type="image/webp">${tag}</picture>`
        : `    ${tag}`;
    })
    .join('\n');
  return `  <div id="seo-images" hidden aria-hidden="true">\n${tags}\n  </div>\n`;
}

const homepageImages = [];

// Profile photo (hero)
homepageImages.push({
  src: '/Joseph_Chamdani.webp',
  alt: 'Joseph Davis Chamdani — Informatics student at the University of Washington',
});

// Images explicitly excluded from SEO indexing (still rendered by the site)
const excludedFromSeo = new Set([
  '/media/UW-Dining.png',
  '/media/bay-laurel.jpg',
]);

// Every milestone media entry
for (const company of milestones.companies || []) {
  for (const role of company.roles || []) {
    for (const media of role.media || []) {
      // Normalize src (some start with media/, some with /media/)
      const src = media.src.startsWith('/') ? media.src : `/${media.src}`;
      if (excludedFromSeo.has(src)) continue;
      homepageImages.push({
        src,
        alt: media.caption
          ? `${media.caption} — ${company.name}`
          : `${role.title} at ${company.name}`,
      });
    }
  }
}

// Tennis + coffee section (rendered by TennisCoffeeSection React component)
const tennisAndCoffeeImages = [
  {
    src: '/images/moments/Joseph_Chamdani_Diadem_Forehand.webp',
    alt: 'Joseph Chamdani forehand shot with Diadem Elevate 98 racket',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Diadem_Slice.webp',
    alt: 'Joseph Chamdani slice shot with Diadem Elevate 98 racket',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Diadem_Slice_Follow_Through.webp',
    alt: 'Joseph Chamdani slice follow-through with Diadem Elevate 98 racket',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Padel_Forehand.webp',
    alt: 'Joseph Chamdani playing padel, forehand at contact on an indoor court',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Padel_Backhand.webp',
    alt: 'Joseph Chamdani playing padel, preparing a slice',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Padel_Follow_Through.webp',
    alt: 'Joseph Chamdani playing padel, backhand follow-through',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Tennis.webp',
    alt: 'Joseph Chamdani playing tennis — forehand shot on the court',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Tennis_4.webp',
    alt: 'Joseph Chamdani playing tennis — one-handed backhand',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Tennis_2.webp',
    alt: 'Joseph Chamdani playing tennis — forehand during match',
  },
  {
    src: '/images/moments/Joseph_Chamdani_Tennis_3.webp',
    alt: 'Joseph Chamdani with tennis partner on the court',
  },
  {
    src: '/images/moments/Coffee.webp',
    alt: 'Joseph Chamdani at a coffee shop — latte and iced americano are go-to orders',
  },
];
homepageImages.push(...tennisAndCoffeeImages);

// De-duplicate by src
const seenSrcs = new Set();
const uniqueHomepageImages = homepageImages.filter((img) => {
  if (seenSrcs.has(img.src)) return false;
  seenSrcs.add(img.src);
  return true;
});

function homeImages() {
  return buildSeoImagesBlock(uniqueHomepageImages);
}

/* ---------- Draw the pages ---------- */

const serverPath = path.join(root, 'node_modules/.cache/site-server');
await build({
  configFile: false,
  root,
  logLevel: 'warn',
  plugins: [react()],
  resolve: { alias: { '@': path.join(root, 'src') } },
  build: { ssr: 'src/entry-server.tsx', outDir: serverPath, emptyOutDir: true, copyPublicDir: false },
});
const { render, SEO, SITE } = await import(pathToFileURL(path.join(serverPath, 'entry-server.js')).href);

/* ---------- Put them in files ---------- */

const template = fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
const assets = fs.readdirSync(path.join(distPath, 'assets'));

/** Fails loudly when index.html no longer has the part we replace */
function swap(html, find, replacement) {
  if (!(find instanceof RegExp ? find.test(html) : html.includes(find))) throw new Error(`index.html has no ${find}`);
  return html.replace(find, () => replacement);
}

function headTags(address, seo) {
  const url = SITE + address;
  const og = (name, value) => `<meta property="${name}" content="${esc(value)}" />`;
  const named = (name, value) => `<meta name="${name}" content="${esc(value)}" />`;
  return [
    `<title>${esc(seo.title)}</title>`,
    named('description', seo.description),
    named('author', 'Joseph Davis Chamdani'),
    named('robots', 'index, follow'),
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="application/rss+xml" title="Joseph Davis Chamdani Blog" href="${SITE}/rss.xml" />`,
    og('og:type', seo.type ?? 'website'),
    og('og:url', url),
    og('og:title', seo.title),
    og('og:description', seo.description),
    og('og:image', seo.image),
    og('og:image:width', '1200'),
    og('og:image:height', '630'),
    og('og:image:alt', seo.title),
    og('og:site_name', 'Joseph Davis Chamdani'),
    og('og:locale', 'en_US'),
    ...(seo.published ? [og('article:published_time', seo.published), og('article:modified_time', seo.modified)] : []),
    named('twitter:card', 'summary_large_image'),
    named('twitter:url', url),
    named('twitter:title', seo.title),
    named('twitter:description', seo.description),
    named('twitter:image', seo.image),
    ...seo.data.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
}

/** Interior pages leave out the home page's photo preload and its text for readers without JavaScript */
const interior = (html) =>
  swap(swap(html, /\s*<link rel="preload" as="image" href="\/Joseph_Chamdani\.webp"[^>]*>/, ''), /<!-- Semantic content[\s\S]*?<\/noscript>/, '');

/** Every page has a share picture of its own, 1200x630, in a format every app shows */
const cards = new Map();
for (const [address, { image }] of Object.entries(SEO)) {
  if (cards.has(image)) throw new Error(`${address} and ${cards.get(image)} share the picture ${image}`);
  cards.set(image, address);
  const { width, height, format } = await sharp(path.join(distPath, image.replace(SITE, ''))).metadata();
  if (width !== 1200 || height !== 630 || !/jpe?g|png/.test(format)) throw new Error(`${address}: ${image} is ${width}x${height} ${format}, not 1200x630`);
}

/** The file with the page's code, so the browser can fetch it early */
const CHUNKS = [
  [/^\/$/, 'Home'],
  [/^\/projects\/$/, 'Projects'],
  [/^\/projects\/cateroute\/$/, 'Cateroute'],
  [/^\/projects\//, 'stories'],
  [/^\/experience\/$/, 'Experience'],
  [/^\/experience\//, 'Role'],
  [/^\/credential\//, 'Certificate'],
  [/^\/blog\/$/, 'Blog'],
  [/^\/blog\//, 'Article'],
];
function chunkFor(address) {
  const name = CHUNKS.find(([pattern]) => pattern.test(address))[1];
  const file = assets.find((f) => new RegExp(`^${name}-[\\w-]{8}\\.js$`).test(f));
  if (!file) throw new Error(`No built file for the ${name} page`);
  return `<link rel="modulepreload" crossorigin href="/assets/${file}">`;
}

function write(address, html) {
  const folder = path.join(distPath, address);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}

for (const [address, seo] of Object.entries(SEO)) {
  const body = await render(address);
  if (!body.includes('<h1')) throw new Error(`${address} was drawn without a heading`);
  // The redesign dropped the picture at the top of every story and nothing noticed
  if (/^\/blog\/.+/.test(address) && !/<figure class="top"[\s\S]*?<img [^>]*alt="[^"]/.test(body)) throw new Error(`${address} has no thumbnail at the top`);
  let html = swap(template, '<html lang="en">', `<html lang="en" data-path="${address}">`);
  html = swap(html, '<div id="root"></div>', `<div id="root">${body}</div>`);
  html = swap(html, '</head>', `  ${chunkFor(address)}\n  </head>`);
  if (address !== '/') {
    html = interior(html);
    html = swap(html, /<!--seo-->[\s\S]*<!--\/seo-->/, headTags(address, seo));
  } else {
    html = html.replace(/ *<!--\/?seo-->\n/g, '');
    html = swap(html, '</body>', `${homeImages()}</body>`);
  }
  write(address, html);
  console.log(`[+] ${address} (${Math.round(html.length / 1024)} KB)`);
}

// The write-up of how the site works. It draws in the browser and stays out of search.
write(
  '/seo-docs/',
  swap(
    interior(template),
    /<!--seo-->[\s\S]*<!--\/seo-->/,
    [
      '<title>SEO &amp; Technical Documentation | Joseph Davis Chamdani</title>',
      '<meta name="description" content="How this React site is built for search: a full HTML page for every address, structured data, and an image sitemap." />',
      '<meta name="robots" content="noindex, nofollow" />',
      `<link rel="canonical" href="${SITE}/seo-docs/" />`,
    ].join('\n    ')
  )
);
console.log('[+] Every page has its own HTML');
