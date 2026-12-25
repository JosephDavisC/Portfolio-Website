import { Fragment, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import credentials from '@/data/credentials.json';
import milestones from '@/data/milestones.json';
import { COMPANIES, when } from '../extras';
import { addJoe, pokeJoe, type Pose } from '../joe';
import { A } from '../links';
import { Mark } from '../Mark';
import { Bye, EmailButton, JoeFrame, LINKEDIN, Live, Page, Pic, RESUME, Viewer, zoom } from '../parts';
import { Filters, listPicture, Peek, Row, runRows, type RowData } from '../rows';
import { isCalm, useScript } from '../scope';

/* ---------- Roles ---------- */

const ROWS: RowData[] = milestones.companies.map((c: any) => {
  const { picture, logo, alt, name = c.name, links = [], photos = [] } = COMPANIES[c.name];
  const roles: { title: string; dates: string; bullets: string[]; detailsLink?: string }[] = c.roles;
  const newest = when(roles[0].dates);
  const oldest = when(roles[roles.length - 1].dates);
  const start = oldest.split(' to ')[0];
  return {
    id: picture,
    category: c.category,
    picture: listPicture('e', picture),
    logo: logo ?? `/images/site/l/${picture}.webp`,
    title: name,
    what: roles.map((r) => r.title).join(' and '),
    side:
      roles.length === 1
        ? newest
        : `${/\d{4}/.test(start) ? start : `${start} ${oldest.slice(-4)}`} to ${newest.split(' to ')[1]}`,
    alt,
    year: roles[0].dates.match(/\d{4}/)![0],
    photos: photos.map((src) => [src, c.roles.flatMap((r: any) => r.media ?? []).find((m: any) => m.src === src).caption]),
    place: c.location.split(/,| Metro/)[0],
    body: roles.map((r) => (
      <Fragment key={r.title}>
        {roles.length > 1 && (
          <h3>
            {r.title}, {when(r.dates)}
          </h3>
        )}
        <ul>
          {r.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </Fragment>
    )),
    links: [
      ...roles.filter((r) => r.detailsLink).map((r): [string, string] => [r.detailsLink! + '/', 'Read the story']),
      ...links,
      ...(c.website ? [[c.website, `Visit ${name.length < 22 ? name : 'the website'}`] as [string, string]] : []),
    ],
  };
});

const MOODS: Record<string, Pose> = { All: 'wave', Internships: 'working', Work: 'coffee', Clubs: 'happy' };

/* ---------- Awards and education ---------- */

const Tile = ({ src, alt = '', full }: { src: string; alt?: string; full?: boolean }) => (
  <span className={`tile ${full ? 'full' : ''}`}>
    <img src={src} width={64} height={64} alt={alt} loading="lazy" decoding="async" />
  </span>
);

function Award(p: {
  photo: string;
  look: 'face' | 'page';
  logo: string;
  rank: string;
  title: string;
  from: string;
  year: string;
  href: string;
  label: string;
}) {
  // Letters and certificates open large. The UW profile is a page, so it opens normally.
  const see =
    p.look === 'page'
      ? {
          className: 'see',
          onClick: (e: MouseEvent<HTMLAnchorElement>) => {
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            zoom(e.currentTarget, p.href, p.title);
          },
        }
      : {};
  return (
    <li>
      <A href={p.href} {...see} tabIndex={-1} aria-hidden="true">
        <span className={`proof ${p.look}`}>
          <Pic src={p.photo} max={900} alt={`${p.label}: ${p.title}`} />
        </span>
      </A>
      <div className="who">
        <Tile src={p.logo} />
        <p className="rank">{p.rank}</p>
      </div>
      <h3>{p.title}</h3>
      <p className="soft">
        {p.from}, {p.year}
      </p>
      <A href={p.href} {...see}>
        {p.label}
      </A>
    </li>
  );
}

function School(p: {
  photo: string;
  focus: string;
  logo: string;
  name: string;
  degree: string;
  years: string;
  gpa: string;
  honor: ReactNode;
}) {
  return (
    <li>
      <span className="proof" style={{ '--p': p.focus } as CSSProperties}>
        <Pic src={p.photo} max={900} />
      </span>
      <div className="who">
        <Tile src={p.logo} />
        <div>
          <h3>{p.name}</h3>
          <p className="soft">
            {p.degree}, {p.years}
          </p>
        </div>
      </div>
      <p className="gpa">
        <b>{p.gpa}</b>
        <span>
          GPA
          <br />
          {p.honor}
        </span>
      </p>
    </li>
  );
}

/** File name in /images/site/t, then the name people read */
const TOOLS: [string, [string, string][]][] = [
  [
    'Languages',
    [
      ['python', 'Python'],
      ['javascript', 'JavaScript'],
      ['typescript', 'TypeScript'],
      ['go', 'Go'],
      ['java', 'Java'],
      ['csharp', 'C#'],
      ['cplusplus', 'C++'],
      ['r', 'R'],
      ['html5', 'HTML'],
      ['css3', 'CSS'],
      ['sql', 'SQL'],
    ],
  ],
  [
    'Frameworks',
    [
      ['react', 'React'],
      ['nextjs', 'Next.js'],
      ['nodejs', 'Node.js'],
      ['tailwindcss', 'Tailwind CSS'],
      ['framermotion', 'Framer Motion'],
      ['flask', 'Flask'],
      ['fastapi', 'FastAPI'],
      ['unity', 'Unity'],
      ['dot-net', '.NET'],
    ],
  ],
  [
    'AI, data and tools',
    [
      ['claude', 'Claude API'],
      ['openai', 'OpenAI'],
      ['gemini', 'Google Gemini'],
      ['googlecloud', 'Google Cloud'],
      ['bigquery', 'BigQuery'],
      ['amazonwebservices', 'AWS'],
      ['mysql', 'MySQL'],
      ['tableau', 'Tableau'],
      ['docker', 'Docker'],
      ['git', 'Git'],
      ['figma', 'Figma'],
    ],
  ],
];

export default function Experience() {
  const ref = useScript((scope, page) => {
    const $ = <T extends HTMLElement>(id: string) => page.querySelector<T>('#' + id)!;
    const calm = isCalm();
    let greeted = false;
    const joe = addJoe(scope, $('joe'), {
      yaw: 0.2,
      tall: 3.8,
      seen(v) {
        if (!greeted) v.play('wave', 2600);
        greeted = true;
      },
    });
    pokeJoe(scope, $('joe'), joe, ['happy', 'coffee', 'music', 'thinking']);
    pokeJoe(scope, $('joe2'), addJoe(scope, $('joe2'), { base: 'happy', yaw: -0.25, tall: 3.8 }), ['wave', 'music', 'coffee']);

    // The win lands when you reach it
    const win = page.querySelector<HTMLElement>('.first')!;
    if (!calm && win.getBoundingClientRect().top > innerHeight) {
      win.classList.add('wait');
      const io = scope.watch(
        win,
        ([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          win.classList.remove('wait');
        },
        { threshold: 0.3 },
      );
      scope.onEnd(() => win.classList.remove('wait'));
    }

    // Mini Joe walks back through the years while you scroll. Pointing at a role jumps to its year.
    const { rows } = runRows(scope, page, (name) => joe.play(MOODS[name], 2400));
    let at: HTMLElement | null = null;
    const mark = (row: HTMLElement | null) => {
      if (!row || row === at) return;
      at = row;
      $('year').textContent = row.dataset.y!;
      $('where').textContent = row.dataset.w!;
    };
    const nearest = () => {
      const open = rows.find((r) => r.classList.contains('open'));
      if (open) {
        const box = open.getBoundingClientRect();
        if (box.bottom > 60 && box.top < innerHeight - 60) return open;
      }
      const height = document.documentElement.scrollHeight - innerHeight || 1;
      const line = innerHeight * Math.min(1, Math.max(0, scrollY / height));
      let best: HTMLElement | null = null;
      let gap = Infinity;
      for (const r of rows) {
        if (r.hidden) continue;
        const box = r.getBoundingClientRect();
        const d = Math.max(box.top - line, line - box.bottom, 0);
        if (d < gap) [gap, best] = [d, r];
      }
      return best;
    };
    let queued = false;
    scope.on(
      window,
      'scroll',
      () => {
        if (queued) return;
        queued = true;
        scope.frame(() => {
          queued = false;
          mark(nearest());
          if (!calm) joe.phase = scrollY / 26;
        });
      },
      { passive: true },
    );
    rows.forEach((r) => {
      scope.on(r.querySelector('button')!, 'click', () => mark(r));
      scope.on(r, 'pointermove', (e: PointerEvent) => e.pointerType === 'mouse' && mark(r));
      scope.on(r, 'focusin', () => mark(r));
    });
    mark(nearest());
  });

  return (
    <div ref={ref}>
      <Page
        look="s-list s-experience"
        after={
          <>
            <Peek />
            <Live />
            <Viewer id="see" />
          </>
        }
      >
        <div className="page pad">
          <header>
            <h1>Experience</h1>
            <p className="soft intro">
              From VR demos in Bali to building Cateroute in Seattle.{' '}
              <span className="m">Hover a role to see a photo, click to read what I did.</span>
              <span className="f">Tap a role to read what I did.</span>
            </p>
            <div className="bar" role="group" aria-label="Filter roles">
              <Filters
                names={['All', 'Internships', 'Work', 'Clubs']}
                count={(name) => ROWS.filter((r) => name === 'All' || r.category === name).length}
              />
            </div>
          </header>
          <aside className="side">
            <div>
              <p className="year" id="year" aria-hidden="true">
                {ROWS[0].year}
              </p>
              <p className="soft where" id="where" aria-hidden="true">
                {ROWS[0].place}
              </p>
              <JoeFrame id="joe" pose="idle" label="Poke Mini Joe" />
            </div>
          </aside>
          <ul className="list" id="list">
            {ROWS.map((r) => (
              <Row key={r.id} {...r} />
            ))}
          </ul>
        </div>

        <section className="awards pad" id="awards">
          <h2>Awards</h2>
          <div className="first">
            <div className="shot">
              <Pic
                src="/images/site/win-wide.webp"
                alt="Joseph and his two teammates holding their prizes at the UW Claude Hackathon"
              />
              <JoeFrame id="joe2" pose="happy" label="Poke Mini Joe" />
            </div>
            <div className="txt">
              <p className="big">1st place</p>
              <h3>UW Claude Hackathon</h3>
              <p className="soft">Anthropic Claude Builder Club @ UW, 2025. Won with the AI Transfer Evaluation Tool.</p>
              <div className="who">
                <Tile src="/images/site/t/claude.svg" alt="Claude" />
                <Tile src="/images/site/logo-transfer.webp" alt="AI Transfer Evaluation Tool" full />
              </div>
              <A href="/projects/transfer-tool/">Case study</A>
            </div>
          </div>
          <ul className="won">
            <Award
              photo="/images/uw-scholar-photo.webp"
              look="face"
              logo="/logos/UW_Logo.webp"
              rank="Scholarship"
              title="Alan R. Spence Transfer Support Fund"
              from="University of Washington"
              year="2026"
              href="https://mge.scholarships.uw.edu/students/joseph-chamdani/"
              label="UW scholar profile"
            />
            <Award
              photo="/docs/awards/bc-stromer-scholarship-2024.webp"
              look="page"
              logo="/logos/bellevue-college.webp"
              rank="Scholarship"
              title="Norman and Camille Stromer Scholarship"
              from="Bellevue College Foundation"
              year="2024/25"
              href="/docs/awards/bc-stromer-scholarship-2024.webp"
              label="Award letter"
            />
            <Award
              photo="/docs/awards/binus-gced-certificate-2023.webp"
              look="page"
              logo="/logos/binus-school.webp"
              rank="3rd place"
              title="Best Action Plan"
              from="Student Summit on Global Citizenship, BINUS School Bekasi"
              year="2023"
              href="/docs/awards/binus-gced-certificate-2023.webp"
              label="Certificate"
            />
          </ul>
        </section>

        <section className="awards pad" id="education">
          <h2>Education</h2>
          <ul className="won two">
            <School
              photo="/images/site/uw.webp"
              focus="50% 78%"
              logo="/logos/UW_Logo.webp"
              name="University of Washington"
              degree="B.S. Informatics"
              years="2025 to 2027"
              gpa="3.92"
              honor="Dean's List every quarter"
            />
            <School
              photo="/images/site/grad.webp"
              focus="50% 20%"
              logo="/logos/bellevue-college.webp"
              name="Bellevue College"
              degree="Associate in Arts"
              years="2023 to 2025"
              gpa="3.84"
              honor="High Honors"
            />
          </ul>
        </section>

        <section className="awards pad" id="tools">
          <h2>What I build with</h2>
          <div className="tools">
            {TOOLS.map(([group, tools]) => (
              <Fragment key={group}>
                <h3>{group}</h3>
                <ul>
                  {tools.map(([file, name]) => (
                    <li key={file}>
                      <Tile src={`/images/site/t/${file}.svg`} />
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </div>
        </section>

        <section className="papers pad" id="certificates">
          <h2>Certificates</h2>
          <ul>
            {credentials.map((c) => (
              <li key={c.slug}>
                <A href={`/credential/${c.slug}/`}>
                  <Pic src={c.fallbackImage} max={640} />
                  <b>{c.title}</b>
                  <span className="soft">
                    {c.issuer}, {c.issued}
                  </span>
                </A>
              </li>
            ))}
          </ul>
        </section>

        <Bye>
          <EmailButton />
          <A href={RESUME}>Read my resume</A>
          <A href={LINKEDIN}>
            <Mark of="linkedin" />
            LinkedIn
          </A>
          <A href="/projects/">See my projects</A>
        </Bye>
      </Page>
    </div>
  );
}
