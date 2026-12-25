import { useRef, useState } from 'react';
import { useParams } from 'react-router';
import episodes from '@/data/episodes.json';
import pages from '@/data/projectPages.json';
import { formatPosted, newestFirst } from '@/lib/episodes';
import { track } from '@/lib/track';
import { A } from '../links';
import { Bye, MiniJoe, Page, Photo, UpNext, Viewer, YouTube, Zoom } from '../parts';
import { has } from '../scope';
import NotFound from './NotFound';

/* The project stories: AI Transfer Evaluation Tool and Joe Builds Things */

const card = (id: string) => ({ src: `/images/site/p/${id}.webp`, width: 720, height: 450 });

const Steps = ({ steps }: { steps: { title: string; body: string }[] }) => (
  <ol className="steps3">
    {steps.map((s) => (
      <li key={s.title}>
        <h3>{s.title}</h3>
        <p>{s.body}</p>
      </li>
    ))}
  </ol>
);

type Person = { name: string; note?: string; url: string; box: number[] };

/** Point at someone to see their name. A click opens their LinkedIn; on a phone the first tap only shows the name. */
function TeamPhoto({ src, alt, caption, people }: { src: string; alt: string; caption: string; people: Person[] }) {
  const [who, setWho] = useState<Person | null>(null);
  const touch = useRef(false);
  return (
    <figure className="crew">
      <div className="frame" onPointerLeave={(e) => e.pointerType === 'mouse' && setWho(null)}>
        <Zoom src={src} max={1600} alt={alt} caption={caption} />
        <div className="people">
          {people.map((p) => {
            const [left, top, width, height] = p.box;
            return (
              <A
                key={p.name}
                href={p.url}
                className={who === p ? 'on' : undefined}
                aria-label={`${p.name}${p.note ? `, ${p.note}` : ''}, on LinkedIn`}
                style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                onPointerDown={(e) => (touch.current = e.pointerType === 'touch')}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setWho(p)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && setWho(p)}
                onBlur={() => setWho(null)}
                onKeyDown={() => (touch.current = false)}
                onClick={(e) => {
                  if (!touch.current || who === p) return;
                  e.preventDefault();
                  setWho(p);
                }}
              >
                <span className="tag">
                  <b>{p.name}</b>
                  {p.note && <span>{p.note}</span>}
                  <span className="f">Tap again for LinkedIn</span>
                </span>
              </A>
            );
          })}
        </div>
      </div>
      <figcaption>
        {caption}. <span className="m">Hover to see who's who.</span>
        <span className="f">Tap a person to see who's who.</span>
      </figcaption>
    </figure>
  );
}

function TransferTool() {
  const p = pages['transfer-tool'];
  const { solution, team } = p;
  const [a, b, c] = team.members.slice(1).map((m) => (
    <A key={m.name} href={m.url}>
      {m.name}
    </A>
  ));
  return (
    <Page look="s-page s-story" after={<Viewer />}>
      <header className="pad">
        <A here className="back" href="/projects/">
          All projects
        </A>
        <div className="head">
          <div>
            <img className="mark" src="/images/site/logo-transfer.webp" width={84} height={84} alt="" />
            <h1>{p.name}</h1>
            <p className="sub">{p.oneLiner}</p>
            <p className="soft facts">{p.badge}. Hackathon project, Nov 2025, team of 4.</p>
            <p className="links">
              {p.links.map((l) => (
                <A key={l.href} className={l.primary ? 'btn' : undefined} href={l.href}>
                  {l.label}
                </A>
              ))}
            </p>
          </div>
          <MiniJoe pose="happy" hello="wave" />
        </div>
      </header>
      <div className="wide pad">
        <YouTube id={p.video.youtubeId} title={p.video.title} label="Play the demo" />
      </div>
      <section className="sec pad">
        <div className="two">
          <div className="body">
            <h2 style={{ marginBottom: '1.3rem' }}>The problem</h2>
            {p.problem.body.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div>
            <h2 style={{ fontSize: '1.6rem' }}>Who it's for</h2>
            <p style={{ marginTop: '.8rem', fontWeight: 500 }}>{p.audience.who}</p>
            <p className="soft" style={{ marginTop: '.8rem' }}>
              {p.audience.why}
            </p>
          </div>
        </div>
      </section>
      <section className="sec pad">
        <h2>What students use today</h2>
        {p.competitors.map((x) => (
          <div className="item" key={x.name}>
            <h3>{x.name}</h3>
            <div>
              <p>
                <b>Does well.</b> {x.good}
              </p>
              <p>
                <b>The gap.</b> {x.gap}
              </p>
              <p className="links" style={{ marginTop: '.8rem' }}>
                <A href={x.source}>Source</A>
              </p>
            </div>
          </div>
        ))}
      </section>
      <section className="sec pad">
        <h2>The solution</h2>
        <p className="big" style={{ marginTop: '1.6rem' }}>
          {solution.insight}
        </p>
        <p style={{ marginTop: '1.6rem', maxWidth: '40em', fontSize: '1.15rem' }}>{solution.feature}</p>
        <Steps steps={solution.steps} />
        <div className="shots">
          {solution.images.map((i) => (
            <Photo key={i.src} src={i.src} alt={i.alt} caption={i.caption} max={1600} />
          ))}
        </div>
      </section>
      <section className="sec pad">
        <h2>What you walk away with</h2>
        {p.outputs.map((x) => (
          <div className="item" key={x.title}>
            <div>
              <h3>{x.title}</h3>
              <p>{x.body}</p>
            </div>
            <Photo src={x.src} alt={x.alt} />
          </div>
        ))}
        <p className="soft" style={{ marginTop: '1rem', maxWidth: '40em' }}>
          {p.scopeNote}
        </p>
      </section>
      <section className="sec pad">
        <h2>Team and result</h2>
        <div style={{ marginTop: '1.8rem' }}>
          <TeamPhoto {...team.photo} />
        </div>
        <div className="two" style={{ marginTop: '2.2rem' }}>
          <p className="about">{team.result}</p>
          <div>
            <p>
              <b>My role.</b> {team.role}
            </p>
            <p style={{ marginTop: '.8rem' }}>
              With {a}, {b} and {c}.
            </p>
          </div>
        </div>
      </section>
      <UpNext
        href="/projects/joe-builds-things/"
        kind="Next project"
        title="Joe Builds Things"
        image={card('joe-builds-things')}
        action="Watch the series"
      />
      <Bye />
    </Page>
  );
}

function JoeBuildsThings() {
  const p = pages['joe-builds-things'];
  const list = newestFirst(episodes['joe-builds-things']);
  return (
    <Page look="s-page s-story" after={<Viewer />}>
      <header className="pad">
        <A here className="back" href="/projects/">
          All projects
        </A>
        <div className="head jbt" style={{ gridTemplateColumns: 'minmax(0,1fr) clamp(220px,30vw,460px)', alignItems: 'center' }}>
          <div>
            <h1>{p.name}</h1>
            <p className="sub">{p.oneLiner}</p>
            <p className="soft facts">
              {p.meta}. {list.length} episodes so far.
            </p>
            <p className="links">
              {p.accounts.map((x) => (
                <A key={x.href} href={x.href}>
                  {x.label} {x.handle}
                </A>
              ))}
            </p>
          </div>
          <Photo src={p.art.src} alt={p.art.alt} eager />
        </div>
      </header>
      <section className="sec pad" style={{ paddingTop: 'clamp(44px,5vw,80px)' }}>
        <h2>Episodes</h2>
        <ol className="eps" reversed>
          {list.map((e) => (
            <li key={e.n}>
              <YouTube
                id={e.youtubeId}
                title={`Ep ${e.n}: ${e.title}`}
                label="Play"
                cover={{ src: e.cover.replace('.jpg', '.webp'), width: 540, height: 960 }}
                alt={e.coverAlt}
                style={{ aspectRatio: '9/16' }}
                labelStyle={{ bottom: 'auto', top: 12, left: 12 }}
                onPlay={() => track('episode-play', { series: p.slug, episode: String(e.n) })}
              />
              <h3>{e.title}</h3>
              <p className="soft">
                Ep {e.n}, {formatPosted(e.posted)}
              </p>
              <p>{e.line}</p>
              <p className="links">
                <A href={`https://www.youtube.com/shorts/${e.youtubeId}`}>YouTube</A>
                <A href={e.tiktok}>TikTok</A>
                <A href={e.instagram}>Instagram</A>
              </p>
            </li>
          ))}
        </ol>
      </section>
      <section className="sec pad">
        <h2>How it's made</h2>
        <p className="sub">{p.howItsMade.intro}</p>
        <Steps steps={p.howItsMade.steps} />
      </section>
      <UpNext
        href="/projects/cateroute/"
        kind="Next project"
        title="Cateroute"
        image={card('cateroute')}
        action="Read the story"
      />
      <Bye />
    </Page>
  );
}

const STORIES: Record<string, () => JSX.Element> = { 'transfer-tool': TransferTool, 'joe-builds-things': JoeBuildsThings };

export default function ProjectStory() {
  const { slug = '' } = useParams();
  const Story = has(STORIES, slug) ? STORIES[slug] : NotFound;
  return <Story key={slug} />;
}
