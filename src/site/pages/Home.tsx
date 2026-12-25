import { Fragment, useState, type CSSProperties } from 'react';
import articles from '@/data/articles.json';
import { A } from '../links';
import { Mark } from '../Mark';
import { JoeFrame, Page, Social, Viewer } from '../parts';
import { useScript } from '../scope';
import { Court } from './Court';
import { runHome } from './homeScript';

/** Plain text, and the phrases that show a photo */
const STORY: (string | [phrase: string])[] = [
  "I'm ",
  ['Joseph'],
  '. I moved to the States ',
  ['by myself at 15'],
  ', won ',
  ['a Claude hackathon'],
  ', shipped AI features ',
  ['at Whitespace'],
  ", and now I'm building ",
  ['Cateroute'],
  '.',
];
const BELIEF =
  'I build technology that augments human judgment instead of replacing it. Trust in an AI system does not come from a high confidence score. It comes from clear boundaries, honest limits, and behavior people can predict.';

const vars = (v: Record<string, string>) => v as CSSProperties;

/** Words that rise in one by one. `from` is how many came before. */
const Words = ({ text, from }: { text: string; from: number }) => (
  <>
    {text.split(/(\s+)/).map((w, i, all) =>
      !w ? null : /^\s+$/.test(w) ? (
        ' '
      ) : (
        <span key={i} className="w">
          <i style={vars({ '--n': String(from + all.slice(0, i).filter((x) => x.trim()).length) })}>{w}</i>
        </span>
      ),
    )}
  </>
);
const wordsIn = (text: string) => text.split(/\s+/).filter(Boolean).length;

function Story() {
  let words = 0;
  let phrase = 0;
  return (
    <>
      {STORY.map((part, i) => {
        const text = typeof part === 'string' ? part : part[0];
        const from = words;
        words += wordsIn(text);
        if (typeof part === 'string') return <Words key={i} text={text} from={from} />;
        const index = phrase++;
        return (
          <span key={i} role="button" tabIndex={0} className="ph" data-s={index} aria-pressed={index === 0}>
            <Words text={text} from={from} />
          </span>
        );
      })}
    </>
  );
}

/** Whole sentences from recommendations, word for word */
const QUOTES = [
  {
    text: 'I have no doubt he will be a valuable part of any team he joins.',
    name: 'Stevien Washington',
    role: 'Co-Founder, Whitespace',
    photo: '/Milestones/Whitespace/people/stevien-washington.webp',
  },
  {
    text: 'But what really makes working with Joseph rewarding is his reliability and positive energy.',
    name: 'Abraham Guan',
    role: 'Data Science, UC Berkeley',
    photo: '/images/testimonials/abraham-guan.webp',
  },
  {
    text: 'Despite the different time zone, Jo consistently delivers exceptional work and adds great value to the team.',
    name: 'Arfiki Kenan',
    role: 'Direct Manager, Sector',
    photo: '/images/testimonials/arfiki-kenan.webp',
  },
];

function Quotes() {
  const [at, setAt] = useState(0);
  const q = QUOTES[at];
  return (
    <figure>
      <blockquote id="q" aria-live="polite">
        <Words key={at} text={`\u201C${q.text}\u201D`} from={0} />
      </blockquote>
      <cite>
        {/* One picture each: Safari can keep showing the last person when a single picture changes its address */}
        <span className="faces">
          {QUOTES.map((one, i) => (
            <img key={one.photo} className={i === at ? 'on' : undefined} src={one.photo} alt="" loading="lazy" />
          ))}
        </span>
        <span id="qa">
          {q.name}
          <br />
          <span className="soft">{q.role}</span>
        </span>
      </cite>
      <button className="next" id="next" onClick={() => setAt((at + 1) % QUOTES.length)}>
        Hear from someone else
      </button>
    </figure>
  );
}

export default function Home() {
  const ref = useScript(runHome);
  return (
    <div ref={ref}>
      <Page look="s-home" after={<Viewer />}>
        <section className="hero pad">
          <div>
            <h1 id="story">
              <Story />
            </h1>
            <p className="sub soft">
              I sit between product and engineering. I graduate from UW Informatics in June 2027, and I'm looking for AI product
              and product manager roles.
            </p>
            <div className="cta">
              <A className="btn" href="#work">
                See my work
              </A>
              <A href="/media/resume.pdf">Read my resume</A>
            </div>
            <JoeFrame id="heroj" className="mj heroj" pose="idle" label="Say hi to Mini Joe" />
          </div>
          <div className="stage" id="stage">
            <figure className="on">
              <img
                width={800}
                height={1200}
                decoding="async"
                fetchPriority="high"
                src="/Joseph_Chamdani.webp"
                alt="Joseph Chamdani in Seattle"
                style={{ objectPosition: '50% 10%' }}
              />
            </figure>
            <figure>
              <img
                width={1000}
                height={1333}
                decoding="async"
                data-src="/images/site/shirt.webp"
                alt="Joseph holding a school shirt signed by his Highscope friends"
                style={{ objectPosition: '50% 15%' }}
              />
              <figcaption>Leaving Jakarta, with a shirt my friends signed</figcaption>
            </figure>
            <figure>
              <img
                width={524}
                height={680}
                decoding="async"
                data-src="/images/site/win.webp"
                alt="Joseph and his team after winning the UW Claude Hackathon"
                style={{ objectPosition: '50% 50%' }}
              />
              <figcaption>First place, UW Claude Hackathon</figcaption>
            </figure>
            <figure>
              <img
                width={1000}
                height={1333}
                decoding="async"
                data-src="/images/site/ws-office.webp"
                alt="Joseph and two teammates at the Whitespace Solutions office"
                style={{ objectPosition: '50% 60%' }}
              />
              <figcaption>Last day at the Whitespace office</figcaption>
            </figure>
            <figure>
              <video
                id="clip"
                src="/images/site/cateroute.mp4"
                data-poster="/images/site/cateroute-poster.webp"
                muted
                loop
                playsInline
                preload="none"
                aria-label="The Cateroute app following an order: packed, on the way, set up"
              ></video>
              <div className="card" id="card">
                <img width={700} height={220} decoding="async" data-src="/images/site/cateroute-wordmark.webp" alt="Cateroute" />
              </div>
              <figcaption>What I'm building now</figcaption>
            </figure>
          </div>
        </section>
        <section className="prod pad" id="work">
          <h2>Products I've built</h2>
          <div className="panels" id="panels">
            <article className="panel on">
              <img
                loading="lazy"
                width={1480}
                height={673}
                decoding="async"
                src="/images/site/cateroute-views.webp"
                alt=""
                style={{ objectPosition: '50% 50%' }}
              />
              <button aria-label="Show Cateroute"></button>
              <img loading="lazy" className="logo side" src="/images/site/logo-cateroute.svg" alt="" width={56} height={56} />
              <span className="tab" aria-hidden="true">
                Cateroute
              </span>
              <div className="body">
                <div>
                  <img loading="lazy" className="logo" src="/images/site/logo-cateroute.svg" alt="" width={56} height={56} />
                  <h3>Cateroute</h3>
                  <p className="role">Co-Founder, 2026 to now</p>
                </div>
                <div>
                  <p>
                    It keeps catering and banquet teams in sync, from the order to cleanup, for caterers, hotels and venues. I
                    build it with my co-founder, Juwita Jessica Pangestu.
                  </p>
                  <div className="links">
                    <A href="/projects/cateroute/">Read the story</A>
                    <A href="https://prototype.cateroute.com/app">Try the demo</A>
                  </div>
                </div>
              </div>
            </article>
            <article className="panel">
              <img
                loading="lazy"
                width={1200}
                height={1180}
                decoding="async"
                src="/images/site/ws-team.webp"
                alt=""
                style={{ objectPosition: '50% 18%' }}
              />
              <button aria-label="Show Whitespace"></button>
              <img loading="lazy" className="logo side" src="/images/site/logo-whitespace.svg" alt="" width={56} height={56} />
              <span className="tab" aria-hidden="true">
                Whitespace
              </span>
              <div className="body">
                <div>
                  <img loading="lazy" className="logo" src="/images/site/logo-whitespace.svg" alt="" width={56} height={56} />
                  <h3>AI sales training at Whitespace</h3>
                  <p className="role">AI Product Intern, 2026</p>
                </div>
                <div>
                  <p>
                    I compared 4 competing platforms, which informed a company-wide repositioning. I built the semantic search,
                    and triaged 30+ defects before the first live enterprise deployment.
                  </p>
                  <div className="links">
                    <A href="/experience/whitespace/">Read the story</A>
                  </div>
                </div>
              </div>
            </article>
            <article className="panel">
              <img
                loading="lazy"
                width={1150}
                height={520}
                decoding="async"
                src="/images/site/win-wide.webp"
                alt=""
                style={{ objectPosition: '50% 20%' }}
              />
              <button aria-label="Show AI Transfer Tool"></button>
              <img loading="lazy" className="logo side" src="/images/site/logo-transfer.webp" alt="" width={56} height={56} />
              <span className="tab" aria-hidden="true">
                Transfer Tool
              </span>
              <div className="body">
                <div>
                  <img loading="lazy" className="logo" src="/images/site/logo-transfer.webp" alt="" width={56} height={56} />
                  <h3>AI Transfer Evaluation Tool</h3>
                  <p className="role">Hackathon winner, 2025</p>
                </div>
                <div>
                  <p>
                    Transfer students can see how their credits move to UW in seconds, using Claude Vision and 157+ verified
                    equivalencies.
                  </p>
                  <div className="links">
                    <A href="/projects/transfer-tool/">Read the case study</A>
                    <A href="https://transfer.joechamdani.cloud/">Try it</A>
                  </div>
                </div>
              </div>
            </article>
            <article className="panel">
              <img
                loading="lazy"
                width={1600}
                height={1000}
                decoding="async"
                src="/images/portfolio/personal-dashboard.webp"
                alt=""
                style={{ objectPosition: '0 0' }}
              />
              <button aria-label="Show Personal Dashboard"></button>
              <img loading="lazy" className="logo side" src="/images/site/logo-dashboard.webp" alt="" width={56} height={56} />
              <span className="tab" aria-hidden="true">
                Dashboard
              </span>
              <div className="body">
                <div>
                  <img loading="lazy" className="logo" src="/images/site/logo-dashboard.webp" alt="" width={56} height={56} />
                  <h3>Personal Dashboard</h3>
                  <p className="role">Open source, 2026</p>
                </div>
                <div>
                  <p>
                    My calendar, tasks, shifts and job hunt on one screen. Built in 15 days, and I've used it every day since
                    February 2026.
                  </p>
                  <div className="links">
                    <A href="/blog/personal-dashboard/">How I built it</A>
                    <A href="https://dashboard-demo.joechamdani.com">Open the demo</A>
                  </div>
                </div>
              </div>
            </article>
          </div>
          <p style={{ marginTop: '1.4rem', fontWeight: '500' }}>
            <A data-b="" href="/projects/">
              See all my projects
            </A>
          </p>
        </section>
        <section className="lit pad">
          <p id="lit">
            {BELIEF.split(' ').map((w, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span>{w}</span>
              </Fragment>
            ))}
          </p>
        </section>
        <section className="trip" id="story2" data-ride="">
          <div className="pin">
            <div className="head pad">
              <h2>How I got here</h2>
              <p className="soft">Jakarta to Seattle, with one very bad exam score on the way.</p>
            </div>
            <div className="track" id="track">
              <figure>
                <img
                  loading="lazy"
                  width={1000}
                  height={1130}
                  decoding="async"
                  src="/images/site/devnet.webp"
                  alt="The founding team of the Developer Network club in Jakarta"
                />
                <figcaption>
                  <b>I started my school's first tech club</b>
                  <span className="soft">Developer Network, Highscope Indonesia</span>
                </figcaption>
              </figure>
              <figure>
                <div className="score">1 out of 5</div>
                <figcaption>
                  <b>My AP Computer Science score</b>
                  <span className="soft">
                    Everyone thought I was crazy for taking it so early. It taught me not to be afraid of trying.
                  </span>
                </figcaption>
              </figure>
              <figure className="tall">
                <img
                  loading="lazy"
                  width={1000}
                  height={1333}
                  decoding="async"
                  src="/images/site/shirt.webp"
                  alt="Joseph holding a shirt signed by his friends"
                />
                <figcaption>
                  <b>Then I moved to Seattle at 15</b>
                  <span className="soft">My friends and mentors signed my shirt before I left</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  loading="lazy"
                  width={1000}
                  height={750}
                  decoding="async"
                  src="/images/site/website.webp"
                  alt="Joseph and two friends giving a thumbs up at a late night coding session"
                />
                <figcaption>
                  <b>Tech club officer in my first week</b>
                  <span className="soft">I coded the club's website in one all-nighter at Abraham's house</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  loading="lazy"
                  width={1200}
                  height={670}
                  decoding="async"
                  src="/images/site/bchacks.webp"
                  alt="The BC Hacks 2024 team"
                />
                <figcaption>
                  <b>We ran BC Hacks 2024</b>
                  <span className="soft">One of the most rewarding things I've helped organize</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  loading="lazy"
                  width={1000}
                  height={632}
                  decoding="async"
                  src="/images/site/grad.webp"
                  alt="Joseph at his Bellevue College graduation making a peace sign"
                />
                <figcaption>
                  <b>Graduated from Bellevue College</b>
                  <span className="soft">Two years after moving here alone</span>
                </figcaption>
              </figure>
              <figure>
                <img
                  loading="lazy"
                  width={1000}
                  height={750}
                  decoding="async"
                  src="/images/site/uw.webp"
                  alt="Joseph outside Mary Gates Hall at UW"
                />
                <figcaption>
                  <b>Picked UW, because it felt like home</b>
                  <span className="soft">
                    Informatics, class of 2027. <A href="/blog/my-journey/">Read the whole story</A>
                  </span>
                </figcaption>
              </figure>
            </div>
            <div className="road" aria-hidden="true">
              <i id="roadfill"></i>
              <JoeFrame id="walker" pose="idle" />
              <span>Jakarta</span>
              <span>Seattle</span>
            </div>
          </div>
        </section>
        <section className="break pad" id="breaker">
          <JoeFrame id="joe2" className="mj joe2" pose="idle" label="Poke Mini Joe" />
          <div className="toy" id="toy" role="img" aria-label="Go on, try to break it">
            {['Go on, try', 'to break it.'].map((line) => (
              <span key={line} className="ln" aria-hidden="true">
                {[...line].map((c, i) => (c === ' ' ? '\u00a0' : <span key={i}>{c}</span>))}
              </span>
            ))}
          </div>
          <div className="row">
            <button className="btn" id="smash">
              Break it
            </button>
            <p className="soft" id="count" aria-live="polite">
              That's how I work: research what people actually do, build it, then test it until it survives someone else using it.
            </p>
          </div>
        </section>
        <section className="roles pad" id="roles">
          <div>
            <h2>Where I learned it</h2>
            <ul id="list">
              <li style={vars({ '--i': '0' })} data-p="cateroute-views">
                <span className="soft">2026 to now</span>
                <img src="/images/site/logo-cateroute.svg" alt="" width={144} height={144} loading="lazy" decoding="async" />
                <b>
                  <A href="/projects/cateroute/">Cateroute</A>
                </b>
                <span className="soft">Co-Founder</span>
              </li>
              <li style={vars({ '--i': '1' })} data-p="ws-office">
                <span className="soft">2026</span>
                <img src="/images/site/logo-whitespace.svg" alt="" width={144} height={144} loading="lazy" decoding="async" />
                <b>
                  <A href="/experience/whitespace/">Whitespace Solutions</A>
                </b>
                <span className="soft">AI Product Intern</span>
              </li>
              <li style={vars({ '--i': '2' })} data-p="sector">
                <span className="soft">2025 to 2026</span>
                <img src="/images/site/l/sector.webp" alt="" width={144} height={144} loading="lazy" decoding="async" />
                <b>
                  <A href="/experience/sector/">Sector</A>
                </b>
                <span className="soft">AI Research &amp; Development</span>
              </li>
              <li style={vars({ '--i': '3' })} data-p="stockbit">
                <span className="soft">2024</span>
                <img src="/images/site/l/stockbit.webp" alt="" width={144} height={144} loading="lazy" decoding="async" />
                <b>
                  <A href="/experience/stockbit/">Stockbit / Bibit</A>
                </b>
                <span className="soft">AI Engineer</span>
              </li>
              <li style={vars({ '--i': '4' })} data-p="bc">
                <span className="soft">2024 to 2025</span>
                <img src="/images/site/l/bctech.webp" alt="" width={144} height={144} loading="lazy" decoding="async" />
                <b>
                  <A href="/experience/#bctech">BC Tech Club</A>
                </b>
                <span className="soft">President</span>
              </li>
            </ul>
            <p style={{ marginTop: '.8rem' }}>
              <A data-b="" href="/experience/">
                See all 11 roles
              </A>
            </p>
          </div>
          <Quotes />
        </section>
        <section className="off pad">
          <div>
            <h2>Off the clock</h2>
            <p className="soft">
              Tennis keeps me grounded. Coffee keeps me sharp. I also make a comedy series about a college student and his overly
              helpful AI sidekick.
            </p>
            <p>
              <A href="/projects/joe-builds-things/">Watch Joe Builds Things</A>
            </p>
            <p id="say" aria-live="polite">
              Throw the photos around, or tap one. Mini Joe plays along.
            </p>
          </div>
          <div className="pile" id="pile">
            <figure
              data-do="padel"
              role="button"
              tabIndex={0}
              aria-label="Serve a ball: Joseph hitting a padel forehand"
              style={vars({ '--i': '0', '--x': '36%', '--y': '3%', '--w': '54%', '--a': '3/2', '--r': '3deg' })}
            >
              <img
                loading="lazy"
                width={1000}
                height={667}
                decoding="async"
                src="/images/site/padel.webp"
                alt="Joseph hitting a padel forehand"
                draggable={false}
              />
            </figure>
            <figure
              data-do="tennis"
              role="button"
              tabIndex={0}
              aria-label="Serve a ball: Joseph hitting a slice on a tennis court"
              style={vars({ '--i': '1', '--x': '3%', '--y': '8%', '--w': '38%', '--a': '1/1', '--r': '-5deg' })}
            >
              <img
                loading="lazy"
                width={800}
                height={804}
                decoding="async"
                src="/images/site/slice.webp"
                alt="Joseph hitting a slice on a tennis court"
                draggable={false}
              />
            </figure>
            <figure
              data-do="show"
              role="button"
              tabIndex={0}
              aria-label="Play a clip: Voxel Joe and his robot sidekick from Joe Builds Things"
              style={vars({ '--i': '2', '--x': '58%', '--y': '46%', '--w': '37%', '--a': '1/1', '--r': '5deg' })}
            >
              <img
                loading="lazy"
                width={800}
                height={800}
                decoding="async"
                src="/images/site/duo.webp"
                alt="Voxel Joe and his robot sidekick from Joe Builds Things"
                draggable={false}
              />
              <video src="/images/site/jbt.mp4" muted playsInline preload="none"></video>
            </figure>
            <figure
              data-do="coffee"
              role="button"
              tabIndex={0}
              aria-label="Coffee break: A latte in a blue cup"
              style={vars({ '--i': '3', '--x': '27%', '--y': '49%', '--w': '31%', '--a': '4/5', '--r': '-3deg' })}
            >
              <img
                loading="lazy"
                width={700}
                height={871}
                decoding="async"
                src="/images/site/coffee.webp"
                alt="A latte in a blue cup"
                draggable={false}
              />
            </figure>
            <figure
              className="cut"
              id="pilejoe"
              style={vars({ '--i': '4', '--x': '0%', '--y': '55%', '--w': '29%', '--a': '1', '--r': '0deg' })}
            >
              <JoeFrame pose="idle" />
            </figure>
            <button id="ball" aria-label="Hit the ball">
              <svg viewBox="0 0 54 54" aria-hidden="true">
                <circle cx="27" cy="27" r="26" fill="#D8F03A"></circle>
                <path d="M6 11c13 7 13 25 0 32M48 11c-13 7-13 25 0 32" fill="none" stroke="#fff" strokeWidth="3.4"></path>
              </svg>
            </button>
          </div>
          <Court />
        </section>
        <section className="latest pad">
          <h2>Latest stories</h2>
          <ul>
            {articles.slice(0, 3).map((a) => (
              <li key={a.id}>
                <A href={a.hasFullArticle ? `/blog/${a.id}/` : a.externalLinks![0].url}>
                  <span className="cover">
                    <img src={`/images/site/a/cover-${a.id}.webp`} width={960} height={600} alt="" loading="lazy" decoding="async" />
                  </span>
                  <h3>{a.title}</h3>
                  <span className="soft">
                    {a.date}, {a.readTime}
                    {!a.hasFullArticle && ', on Medium'}
                  </span>
                </A>
              </li>
            ))}
          </ul>
          <A href="/blog/">See all {articles.length} stories</A>
        </section>
        <img id="peek" alt="" width={270} height={200} decoding="async" />
        <section className="end pad" id="contact">
          <h2>
            Want to build
            <br />
            something?
          </h2>
          <div className="in">
            <button className="btn" id="copy">
              Copy my email
            </button>
            <A href="mailto:joseph@joechamdani.com">joseph@joechamdani.com</A>
            <A data-b="" href="https://www.linkedin.com/in/joseph-chamdani">
              <Mark of="linkedin" />
              LinkedIn
            </A>
            <A data-b="" href="https://github.com/JosephDavisC">
              <Mark of="github" />
              GitHub
            </A>
            <A data-b="" href="https://www.instagram.com/joebuildthings/">
              Joe Builds Things
            </A>
          </div>
          <p className="also">
            <Social />
          </p>
          <p className="hint">Mini Joe is ticklish. Poke him.</p>
          <JoeFrame id="bigjoe" className="mj joe" pose="idle" label="Poke Mini Joe" />
          <footer>
            <span>Seattle, by way of Jakarta</span>
          </footer>
        </section>
      </Page>
    </div>
  );
}
