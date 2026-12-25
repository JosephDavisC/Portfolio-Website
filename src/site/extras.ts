// Short lines the lists show, on top of what is in src/data. Add an entry here for each new project or company.
import type { Pose } from './joe';

/** Projects: [kind, what it is] */
export const PROJECTS: Record<string, [string, string]> = {
  'Joe Builds Things': ['Comedy series', 'Comedy shorts about a student and his overly helpful AI sidekick'],
  'Personal Dashboard': ['Open source', 'My calendar, tasks, shifts and job hunt on one screen'],
  IShowStream: ['Google Cloud Run Hackathon', 'Reads Twitch chat in real time'],
  'Dragon Dance Collectibles': ['Client work', 'Catalog website for a Pokemon card store in Jakarta'],
  'Freelance Client Portal': ['My freelance practice', 'Clients track milestones, activity and payments'],
  'AI Transfer Evaluation Tool': ['Hackathon winner', 'Shows transfer students how their credits move to UW'],
  'JAM AI': ['UWB Hacks AI 2024', 'Health assistant for people with diabetes'],
  'Dino Marine VR': ['VR Park internship', 'Multiplayer underwater VR game'],
  'Coffee Shop': ['Full-stack app', 'Online coffee store with checkout and order history'],
  'ASR-Runner': ['Security tool', 'Attack surface recon for security professionals'],
  'garak (NVIDIA)': ['Open source contribution', "New filters for NVIDIA's LLM vulnerability scanner"],
  'INFO 200: Transfer Evaluation System': ['UW class project', 'Predicts which credits transfer to UW'],
  'INFO 201: AI Job Market & LLM Growth': ['UW class project', 'Hiring patterns in 151K+ job postings'],
  'INFO 356: Bridge Mental Health App': ['UW class project', 'AI support with a real person one tap away'],
  'DevNet SQL Manager': ['Desktop app', 'Windows app for managing retail data'],
};

export type ListLink = [href: string, label: string];

/** Companies on the Experience page. `picture` is the file name in /images/site/e and /images/site/l.
    `photos` are the extra ones in an open row. Their captions are in milestones.json. */
export const COMPANIES: Record<string, { picture: string; logo?: string; alt: string; name?: string; links?: ListLink[]; photos?: string[] }> = {
  Cateroute: {
    picture: 'cateroute',
    logo: '/images/site/logo-cateroute.svg',
    alt: 'Cateroute on a laptop and phones, with sample data',
    links: [['/projects/cateroute/', 'Read the story']],
  },
  'Whitespace Solutions': {
    picture: 'whitespace',
    logo: '/images/site/logo-whitespace.svg',
    alt: 'Joseph with the Whitespace Solutions team on demo day',
    photos: ['/Milestones/Whitespace/team-office.jpg'],
  },
  'Software Engineering Career Club at UW': { picture: 'swecc', alt: 'The SWECC logo' },
  'University of Washington Housing & Food Services': {
    picture: 'uw',
    alt: 'The UW Housing & Food Services logo',
    name: 'UW Housing & Food Services',
  },
  'Sector - CyberSecurity': { picture: 'sector', alt: 'Joseph with the Sector team', name: 'Sector' },
  'BC Tech Club': {
    picture: 'bctech',
    alt: 'BC Tech Club officer team at Bellevue College, 2024',
    links: [['/blog/bc-hacks-2024/', 'Read about BC Hacks']],
    photos: ['/media/bc-2.jpeg', '/media/bc-tech-meeting.jpeg'],
  },
  'Stockbit / Bibit': {
    picture: 'stockbit',
    alt: 'Stockbit/Bibit Data Team in Jakarta, 2024',
    photos: ['/media/stockbit-photo.jpeg', '/media/stockbit-certificate.jpeg'],
  },
  'Dev.Net.HS': {
    picture: 'devnet',
    alt: 'Dev.Net.HS student tech club in Jakarta, 2023',
    photos: ['/media/devnet-team-photo.webp'],
  },
  'Touchten Games': {
    picture: 'touchten',
    alt: 'Touchten Games development team session in Jakarta, 2023',
    links: [['https://drive.google.com/file/d/1K2DFHZOAV_TE3tg1sWXrSyqqJLIcTmQB/view', 'Watch the cutscene']],
  },
  'VR Park': {
    picture: 'vrpark',
    alt: 'The Sea Monsters game logo',
    links: [['https://youtu.be/lgahuoczoiA?si=CwuUs_vg5XW6xPmv', 'Watch the game']],
    photos: ['/media/vr-park-certificate.png'],
  },
  'StarCamp Asia': {
    picture: 'starcamp',
    alt: 'StarCamp Asia VR demo at NXC Summit Bali, 2022',
    links: [
      ['https://www.youtube.com/watch?v=0slx3VTl-Lw', 'Watch the coverage'],
      [
        'https://www.antaranews.com/berita/3097153/starcamp-demonstrasikan-teknologi-metaverse-di-nxc-summit-bali',
        'Read it in the news',
      ],
    ],
    photos: ['/media/nxc-1.webp', '/media/starcamp-certificate.png'],
  },
};

/** Role pages: Mini Joe's pose, and a photo when the data has none. */
export const ROLES: Record<
  string,
  { pose: Pose; logo?: string; photo?: [src: string, caption: string]; productsTitle?: string }
> = {
  whitespace: { pose: 'working', logo: '/images/site/logo-whitespace.svg' },
  sector: { pose: 'thinking' },
  stockbit: { pose: 'coffee' },
  touchten: {
    pose: 'happy',
    photo: ['/article_media/journey/touchten.webp', 'Team group photo at TouchTen Games during my internship'],
  },
  'vr-park': {
    pose: 'music',
    logo: '/images/site/l/vrpark.webp',
    photo: ['/article_media/journey/VR_Park.webp', 'VR Park - my first internship as a Game Developer'],
    productsTitle: 'What we shipped',
  },
};

/** Articles: Mini Joe's pose. */
export const ARTICLES: Record<string, { pose: Pose; hello?: Pose }> = {
  'personal-dashboard': { pose: 'working' },
  'ssl-renewal-quietly-died': { pose: 'lost', hello: 'thinking' },
  'my-journey': { pose: 'march' },
  'bc-hacks-2024': { pose: 'happy' },
};

/** "Jul 2026 – Sep 2026 · 3 mos" becomes "Jul to Sep 2026" */
export function when(dates: string) {
  const [from, to] = dates.split(' · ')[0].split(' – ');
  const end = to === 'Present' ? 'now' : to;
  return `${from.slice(-4) === end.slice(-4) ? from.slice(0, -5) : from} to ${end}`;
}
