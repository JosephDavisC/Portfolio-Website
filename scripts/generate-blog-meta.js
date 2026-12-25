// Writes the RSS feed. The article pages come from generate-static-pages.js.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(__dirname, '..', 'dist');

// RSS 2.0 feed at /rss.xml, built from articles.json.
function generateRssXml() {
  const articles = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'articles.json'), 'utf8')
  );
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // The feed represents what JOSEPH published, wherever it is hosted. An entry
  // written by someone else (the `author` field is set) belongs on the blog index
  // as coverage, but not in his feed, where every item reads as his own work.
  const items = articles
    .filter((a) => !a.author)
    .map((a) => {
      const link = a.hasFullArticle
        ? `https://joechamdani.com/blog/${a.id}/`
        : (a.externalLinks?.[0]?.url || a.externalLink || `https://joechamdani.com/blog/${a.id}/`);
      const datePublished = a.published || `${new Date(`${a.date} 1`).getFullYear()}-${String(new Date(`${a.date} 1`).getMonth() + 1).padStart(2, '0')}-01`;
      const pubDate = new Date(`${datePublished}T08:00:00Z`).toUTCString();
      return `    <item>
      <title>${esc(a.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${esc(a.preview)}</description>
    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Joseph Davis Chamdani Blog</title>
    <link>https://joechamdani.com/blog/</link>
    <atom:link href="https://joechamdani.com/rss.xml" rel="self" type="application/rss+xml" />
    <description>Stories, experiences, and lessons learned along the way. Tennis, AI, and the road from Jakarta to Seattle.</description>
    <language>en-us</language>
${items}
  </channel>
</rss>
`;
}

fs.writeFileSync(path.join(distPath, 'rss.xml'), generateRssXml());
console.log('[+] rss.xml');
