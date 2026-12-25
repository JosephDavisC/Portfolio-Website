// The search and share tags of every public page. The browser and the build both read them from here,
// so a page says the same thing to people, to Google and to AI readers.
import articles from '@/data/articles.json';
import credentials from '@/data/credentials.json';
import episodes from '@/data/episodes.json';
import experiences from '@/data/experiences.json';
import pages from '@/data/projectPages.json';
import projects from '@/data/projects.json';
import { uploadDateTime } from '@/lib/episodes';

export const SITE = 'https://joechamdani.com';
/** The share picture of a page: 1200x630, one of its own. */
const card = (name: string) => `${SITE}/images/share/${name}-2.jpg`;
const ME = { '@type': 'Person', '@id': `${SITE}/#joseph`, name: 'Joseph Davis Chamdani', url: `${SITE}/` };
const SCHEMA = { '@context': 'https://schema.org' };

export interface Seo {
  title: string;
  description: string;
  image: string;
  type?: 'article';
  published?: string;
  modified?: string;
  /** Structured data. The home page keeps its own in index.html. */
  data: object[];
}

const crumbs = (...trail: [name: string, path: string][]) => ({
  ...SCHEMA,
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});

const collection = (name: string, path: string) => [{ ...SCHEMA, '@type': 'CollectionPage', name, url: SITE + path, author: ME }, crumbs([name, path])];

/** "Aug 2025" becomes "2025-08-01" */
function isoDate(text: string) {
  const [month, year] = text.split(' ');
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(month.slice(0, 3)) + 1;
  return `${year}-${String(m).padStart(2, '0')}-01`;
}

const HOME: Seo = {
  title: 'Joseph Davis Chamdani | Informatics @ UW',
  description:
    'Co-Founder of Cateroute. UW Informatics student specializing in AI, data, and product engineering. 1st place UW Claude Hackathon. Ex Sector, Stockbit.',
  image: card('home'),
  data: [],
};

const BLOG_TEXT =
  'Stories, experiences, and lessons learned along the way. Articles by Joseph Davis Chamdani on tennis, AI, and the road from Jakarta to Seattle.';

function build() {
  const all: Record<string, Seo> = {
    '/': HOME,
    '/projects/': {
      title: 'Projects · Joseph Davis Chamdani',
      // Cateroute and the Whitespace platform are listed by hand on the page
      description: `${projects.length + 2} projects by Joseph Davis Chamdani: Cateroute, an AI transfer credit tool that won the UW Claude Hackathon, an open source dashboard, and VR games.`,
      image: card('projects'),
      data: collection('Projects', '/projects/'),
    },
    '/projects/cateroute/': {
      title: 'Cateroute, software for catering teams · Joseph Davis Chamdani',
      description:
        'Joseph Davis Chamdani co-founded Cateroute with Juwita Jessica Pangestu. It keeps catering and banquet teams in sync, from the order to cleanup.',
      image: card('cateroute'),
      data: [
        {
          ...SCHEMA,
          '@type': 'WebApplication',
          name: 'Cateroute',
          url: 'https://cateroute.com',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          description: 'Keeps catering and banquet teams in sync, from the order to cleanup, for caterers, hotels and venues.',
          creator: [ME, { '@type': 'Person', name: 'Juwita Jessica Pangestu' }],
        },
        crumbs(['Projects', '/projects/'], ['Cateroute', '/projects/cateroute/']),
      ],
    },
    '/experience/': {
      title: 'Experience · Joseph Davis Chamdani',
      description:
        "Every internship, club, and job on Joseph Davis Chamdani's path: AI work at Whitespace, Sector, and Stockbit, game development at Touchten and VR Park.",
      image: card('experience'),
      data: collection('Experience', '/experience/'),
    },
    '/blog/': {
      title: 'Blog & Articles · Joseph Davis Chamdani',
      description: BLOG_TEXT,
      image: card('blog'),
      data: [
        {
          ...SCHEMA,
          '@type': 'Blog',
          name: 'Blog & Articles by Joseph Davis Chamdani',
          description: BLOG_TEXT,
          url: `${SITE}/blog/`,
          author: ME,
          blogPost: (articles as any[]).map((a) => ({
            '@type': 'BlogPosting',
            headline: a.title,
            description: a.preview,
            url: a.hasFullArticle ? `${SITE}/blog/${a.id}/` : a.externalLinks[0].url,
            author: { '@type': 'Person', name: a.author ?? ME.name },
          })),
        },
        crumbs(['Blog', '/blog/']),
      ],
    },
  };

  for (const a of articles as any[]) {
    if (!a.hasFullArticle) continue;
    const path = `/blog/${a.id}/`;
    const url = SITE + path;
    const description = a.description ?? a.preview;
    const image = `${SITE}/${a.ogImage}`;
    const modified = a.modified ?? a.published;
    all[path] = {
      title: `${a.title} | Joseph Davis Chamdani`,
      description,
      image,
      type: 'article',
      published: a.published,
      modified,
      data: [
        {
          ...SCHEMA,
          '@type': 'BlogPosting',
          headline: a.title,
          description,
          image,
          datePublished: a.published,
          dateModified: modified,
          author: ME,
          publisher: ME,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          url,
          articleSection: a.tags,
          inLanguage: 'en',
        },
        crumbs(['Blog', '/blog/'], [a.title, path]),
      ],
    };
  }

  for (const x of Object.values(experiences) as any[]) {
    const path = `/experience/${x.slug}/`;
    const url = SITE + path;
    const title = `${x.seo.title} | Joseph Chamdani`;
    all[path] = {
      title,
      description: x.seo.description,
      image: card(x.slug),
      data: [
        {
          ...SCHEMA,
          '@type': 'WebPage',
          '@id': url,
          url,
          name: title,
          description: x.seo.description,
          about: ME,
          mentions: { '@type': 'Organization', name: x.company, ...(x.website && { url: x.website }) },
        },
        crumbs(['Experience', '/experience/'], [x.company, path]),
      ],
    };
  }

  for (const c of credentials) {
    const path = `/credential/${c.slug}/`;
    all[path] = {
      title: `${c.title} · ${c.issuer} | Joseph Chamdani`,
      description: `${c.title} certification issued by ${c.issuer} (${c.issued}). View credential details and certificate.`,
      image: card(c.slug),
      data: [
        {
          ...SCHEMA,
          '@type': 'EducationalOccupationalCredential',
          name: c.title,
          credentialCategory: 'certificate',
          url: SITE + path,
          dateCreated: isoDate(c.issued),
          recognizedBy: { '@type': 'Organization', name: c.issuer },
          about: ME,
        },
        crumbs(['Experience', '/experience/'], [c.title, path]),
      ],
    };
  }

  const creator = { '@type': 'Person', '@id': ME['@id'], name: ME.name };
  for (const p of Object.values(pages) as any[]) {
    const path = `/projects/${p.slug}/`;
    const image = SITE + p.ogImage;
    const list = [...((episodes as Record<string, any[]>)[p.slug] ?? [])].sort((a, b) => a.n - b.n);
    const about =
      p.kind === 'series'
        ? {
            '@type': 'CreativeWorkSeries',
            name: p.name,
            description: p.oneLiner,
            url: SITE + path,
            image,
            genre: 'Comedy',
            inLanguage: 'en',
            startDate: list[0]?.posted,
            creator,
            sameAs: p.accounts.map((a: any) => a.href),
            hasPart: list.map((e) => ({
              '@type': 'VideoObject',
              name: `${p.name}, Ep ${e.n}: ${e.title}`,
              description: e.line,
              uploadDate: uploadDateTime(e.posted),
              thumbnailUrl: SITE + e.cover,
              embedUrl: `https://www.youtube.com/embed/${e.youtubeId}`,
              url: `https://www.youtube.com/shorts/${e.youtubeId}`,
              creator,
            })),
          }
        : { '@type': 'CreativeWork', name: p.name, description: p.seo.description, url: SITE + path, image, award: p.badge, creator };
    all[path] = {
      title: p.seo.title,
      description: p.seo.description,
      image,
      data: [{ ...SCHEMA, ...about }, crumbs(['Projects', '/projects/'], [p.name, path])],
    };
  }
  return all;
}

/** Every public page by address. The build makes one HTML file for each. */
export const SEO = build();
