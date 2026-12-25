import projects from '@/data/projects.json';
import { PROJECTS } from '../extras';
import { addJoe, pokeJoe, type Pose } from '../joe';
import { A } from '../links';
import { Mark } from '../Mark';
import { Bye, EmailButton, JoeFrame, LINKEDIN, Live, Page } from '../parts';
import { Filters, listPicture, Peek, Row, runRows, type RowData } from '../rows';
import { isCalm, useScript } from '../scope';

const FIRST = ['AI Transfer Evaluation Tool', 'Personal Dashboard'];
const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

type Project = (typeof projects)[number] & Record<string, any>;

function links(p: Project): RowData['links'] {
  const list: RowData['links'] = [];
  if (p.caseStudy) list.push([p.caseStudy, p.caseStudyLabel ?? 'Read the case study']);
  if (p.demo) list.push([p.demo, p.demoLabel ?? 'Demo']);
  if (p.demo2) list.push([p.demo2, p.demo2Label ?? 'Demo']);
  if (p.demo3) list.push([p.demo3, p.demo3Label ?? 'Demo']);
  if (p.medium) list.push([p.medium, p.mediumLabel === 'Blog' ? 'How I built it' : 'Read the article']);
  if (p.devpost) list.push([p.devpost, 'Devpost']);
  if (p.github) list.push([p.github, p.github.includes('NVIDIA/') ? 'See the contribution' : 'Code']);
  return list;
}

const ROWS: RowData[] = [
  {
    id: 'cateroute',
    category: 'AI',
    picture: listPicture('p', 'cateroute'),
    logo: '/images/site/logo-cateroute.svg',
    title: 'Cateroute',
    what: 'Keeps catering and banquet teams in sync',
    side: 'Co-Founder',
    alt: 'Cateroute on a laptop and phones, with sample data',
    body: (
      <>
        <p>Cateroute keeps catering and banquet teams in sync, from the order to cleanup, for caterers, hotels and venues.</p>
        <p className="soft tech">Made with Next.js, TypeScript, Supabase, Claude</p>
      </>
    ),
    links: [
      ['/projects/cateroute/', 'Read the story'],
      ['https://prototype.cateroute.com/app', 'Try the demo'],
      ['https://cateroute.com', 'Visit Cateroute'],
    ],
  },
  {
    id: 'ai-sales-training-at-whitespace',
    category: 'AI',
    picture: listPicture('p', 'ai-sales-training-at-whitespace'),
    logo: '/images/site/logo-whitespace.svg',
    title: 'AI sales training at Whitespace',
    what: 'A live AI sales training platform',
    side: 'AI Product Intern',
    alt: 'Joseph with the Whitespace Solutions team on demo day',
    body: <p>Built and shipped features end to end on a live AI sales training platform, including its semantic search.</p>,
    links: [['/experience/whitespace/', 'Read the story']],
  },
  ...[...(projects as Project[])]
    .sort(
      (a, b) =>
        (FIRST.indexOf(b.title) >= 0 ? 1 : 0) - (FIRST.indexOf(a.title) >= 0 ? 1 : 0) ||
        FIRST.indexOf(a.title) - FIRST.indexOf(b.title),
    )
    .map((p): RowData => {
      const id = slug(p.title);
      const [kind, what] = PROJECTS[p.title];
      return {
        id,
        category: p.category,
        picture: listPicture('p', id),
        logo: `/images/site/l/${id}.webp`,
        title: p.title,
        what,
        side: kind,
        alt: p.imageAlt,
        body: (
          <>
            <p>{p.description}</p>
            {p.tech.length > 0 && <p className="soft tech">Made with {p.tech.join(', ')}</p>}
          </>
        ),
        links: links(p),
      };
    }),
];

const MOODS: Record<string, Pose> = { All: 'idle', AI: 'thinking', Web: 'working', Games: 'swing', Data: 'coffee' };

export default function Projects() {
  const ref = useScript((scope, page) => {
    const holder = page.querySelector<HTMLElement>('#joe')!;
    let greeted = false;
    const joe = addJoe(scope, holder, {
      yaw: -0.15,
      tall: 3.8,
      seen(v) {
        if (!greeted) v.play('wave', 2600);
        greeted = true;
      },
    });
    pokeJoe(scope, holder, joe, ['happy', 'coffee', 'music', 'thinking']);
    const list = runRows(scope, page, (name) => joe.play(MOODS[name], 2600));

    // Mini Joe picks one for you: the highlight runs down the list, slows and lands
    let last: HTMLElement | null = null;
    scope.on(page.querySelector('#pick')!, 'click', () => {
      if (list.busy) return;
      const shown = list.rows.filter((r) => !r.hidden);
      const pool = shown.filter((r) => r !== last);
      const win = pool[Math.floor(Math.random() * pool.length)] ?? shown[0];
      last = win;
      if (isCalm()) return list.open(win, true);
      list.busy = true;
      list.closeAll();
      joe.play('thinking', 1500);
      const end = shown.indexOf(win);
      const total = shown.length > 3 ? shown.length + end : end + shown.length * 2;
      let i = 0;
      const hop = () => {
        list.rows.forEach((r) => r.classList.remove('picked'));
        shown[i % shown.length].classList.add('picked');
        if (i++ < total) return scope.wait(hop, 28 + 150 * (i / total) ** 4);
        scope.wait(() => {
          win.classList.remove('picked');
          list.busy = false;
          joe.play('happy', 2200);
          list.open(win, true);
        }, 260);
      };
      hop();
    });
  });
  return (
    <div ref={ref}>
      <Page
        look="s-list s-projects"
        after={
          <>
            <Peek />
            <Live />
          </>
        }
      >
        <header className="pad">
          <div className="top">
            <div>
              <h1>Projects</h1>
            </div>
            <JoeFrame id="joe" pose="idle" label="Poke Mini Joe" />
          </div>
          <p className="soft" style={{ marginTop: '1.2rem', maxWidth: '36em', fontSize: '1.15rem' }}>
            <span className="m">Hover a project to see it, click to open it.</span>
            <span className="f">Tap a project to open it.</span> The first four are the ones to start with.
          </p>
          <div className="bar" role="group" aria-label="Filter projects">
            <Filters
              names={['All', 'AI', 'Web', 'Games', 'Data']}
              count={(name) => ROWS.filter((r) => name === 'All' || r.category === name).length}
            />
            <button className="btn" id="pick">
              Pick one for me
            </button>
          </div>
        </header>
        <ul className="list pad" id="list">
          {ROWS.map((r, i) => (
            <Row key={r.id} {...r} big={i < 4} />
          ))}
        </ul>
        <Bye>
          <EmailButton />
          <A href={LINKEDIN}>
            <Mark of="linkedin" />
            LinkedIn
          </A>
          <A href="https://github.com/JosephDavisC">
            <Mark of="github" />
            GitHub
          </A>
          <A here href="/">Back to the start</A>
        </Bye>
      </Page>
    </div>
  );
}
