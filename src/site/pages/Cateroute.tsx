import type { CSSProperties } from 'react';
import { addJoe, pokeJoe, type Pose } from '../joe';
import { A } from '../links';
import { Footer, JoeFrame, Page, UpNext } from '../parts';
import { afterLoad, isCalm, useScript, type Scope } from '../scope';

/* The rules on the kitchen wall */
const RULES: [guests: string, extra: number][] = [
  ['under 20', 5],
  ['under 50', 10],
  ['50 to 100', 20],
];
const DRINKS: [name: string, share: number][] = [
  ['Pepsi', 0.2],
  ['Diet Pepsi', 0.2],
  ['Ginger Ale', 0.2],
  ['Starry', 0.1],
  ['Diet Starry', 0.1],
  ['Dr Pepper', 0.1],
  ['Diet Dr Pepper', 0.1],
];
const DISHES = ['Plates', 'Cups', 'Forks', 'Napkins'];
const SHEET = [...DISHES, ...DRINKS.map(([name]) => name)];
const ruleFor = (guests: number) => (guests < 20 ? 0 : guests < 50 ? 1 : 2);
const amount = (line: number, guests: number, drinks: number) =>
  line < DISHES.length ? guests + RULES[ruleFor(guests)][1] : Math.round(drinks * DRINKS[line - DISHES.length][1]);

const STEPS = [
  {
    image: '/images/site/cr-check.webp',
    alt: "The client's phone asking: still 120 guests?",
    title: 'Two days before, a check in',
    text: 'Cateroute asks the client to confirm. Yes means it runs as planned. No reply means the manager hears first and follows up.',
  },
  {
    image: '/images/site/cr-approve.webp',
    alt: "The manager's screen, approving a change from 120 to 150 guests",
    title: 'A late change goes to the manager first',
    text: 'Nothing changes for the crew until the manager approves it.',
  },
  {
    image: '/images/site/cr-saw.webp',
    alt: 'A list of who has seen the change to 150 guests',
    title: 'Only the right people hear',
    text: 'Only the people it affects are told. They tap Got it, and the lead sees who saw it.',
  },
  {
    image: '/images/site/cr-ask.webp',
    alt: 'A crew member asking when to be ready, answered from the shift',
    title: 'The crew just asks',
    text: 'On the day, anyone can tap Ask and get the answer from their shift.',
  },
  {
    image: '/images/site/cr-watch.webp',
    alt: "The client's phone showing the order on the way",
    title: 'The client watches it arrive',
    text: 'Packed, on the way, set up. The client follows each step like a food delivery.',
  },
  {
    image: '/images/site/cr-count.webp',
    alt: 'The crew counting what came back, with 2 chafing dishes missing',
    title: 'The crew counts what came back',
    text: 'Anything missing becomes a loss report.',
  },
];

function run(scope: Scope, page: HTMLDivElement) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => page.querySelector<T>('#' + id)!;
  const calm = isCalm();

  // The clip only plays while you can see it
  const clip = $<HTMLVideoElement>('clip');
  if (calm) clip.controls = true;
  else
    afterLoad(scope, () => {
      scope.watch(clip, ([e]) => (e.isIntersecting ? void clip.play().catch(() => {}) : clip.pause()), { threshold: 0.2 });
    });

  // Five people walk in, then find out
  const five = $('five');
  const lost = '/images/site/joe/lost.webp';
  const findOut = () => five.querySelectorAll('img').forEach((img) => (img.src = lost));
  if (calm) {
    five.classList.add('in');
    findOut();
  } else {
    const io = scope.watch(
      five,
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        new Image().src = lost;
        five.classList.add('in');
        scope.wait(() => {
          five.classList.add('oh');
          findOut();
        }, 1750);
      },
      { threshold: 0.6 },
    );
  }

  // The wall rules, worked out live
  const joe = addJoe(scope, $('joe'), { base: 'working', yaw: -0.25, tall: 3.8 });
  pokeJoe(scope, $('joe'), joe, ['coffee', 'happy', 'thinking', 'music']);
  const cells = [...$('sheet').querySelectorAll('b')];
  const work = () => {
    const guests = Number($<HTMLInputElement>('g').value);
    const drinks = Number($<HTMLInputElement>('d').value);
    $('go').textContent = String(guests);
    $('do').textContent = String(drinks);
    [...$('rules').children].forEach((x, i) => x.classList.toggle('hit', i === ruleFor(guests)));
    cells.forEach((c, i) => (c.textContent = String(amount(i, guests, drinks))));
    $('quip').textContent = `${guests} guests in, ${amount(1, guests, drinks)} cups out.`;
    const mood: Pose = guests >= 90 ? 'lost' : guests < 20 ? 'coffee' : 'working';
    joe.base = mood;
  };
  scope.on($('g'), 'input', work);
  scope.on($('d'), 'input', work);
  work();

  // Steps: the picture on the right follows the step you are reading
  const steps = [...$('steps').children];
  const pictures = [...$('look').children];
  scope.watch(
    steps,
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const at = steps.indexOf(e.target);
        [steps, pictures].forEach((all) => all.forEach((x, i) => x.classList.toggle('on', i === at)));
      }),
    { rootMargin: '-49% 0px -49% 0px' },
  );
}

export default function Cateroute() {
  const ref = useScript(run);
  return (
    <div ref={ref}>
      <Page look="s-cateroute">
        <header className="hero pad">
          <div>
            <h1>
              <img src="/images/site/logo-cateroute.svg" alt="" width={56} height={56} />
              Cateroute
            </h1>
            <p className="lead">Software that keeps catering and banquet teams in sync, from the order to cleanup.</p>
            <p className="soft">
              I'm the co-founder, with Juwita Jessica Pangestu. We started in October 2026. It's in early development: the demo
              runs on sample data and we don't have customers yet.
            </p>
            <div className="cta">
              <A className="btn" href="https://prototype.cateroute.com/app">
                Try the demo
              </A>
              <A href="https://cateroute.com">Visit cateroute.com</A>
            </div>
          </div>
          <video
            id="clip"
            src="/images/site/cateroute.mp4"
            poster="/images/site/cateroute-poster.webp"
            width={900}
            height={972}
            muted
            loop
            playsInline
            preload="none"
            aria-label="The Cateroute app following an order: packed, on the way, set up"
          ></video>
        </header>
        <section className="crew pad">
          <h2>Five people showed up to an event that had moved.</h2>
          <p className="soft">
            A client quietly moved their event to another caterer. Nobody passed it on, a crew of five showed up anyway, and about
            30 crew hours were lost.
          </p>
          <div className="five" id="five" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <img
                key={i}
                style={{ '--i': i } as CSSProperties}
                src="/images/site/joe/march.webp"
                width={480}
                height={480}
                alt=""
              />
            ))}
          </div>
        </section>
        <section className="wall pad">
          <h2>The rules live on the kitchen wall</h2>
          <p className="soft">
            One pull sheet takes about 6 minutes to write by hand, and new crew need about 2 weeks to learn the rules. Cateroute
            does the math. Move the sliders.
          </p>
          <div className="calc">
            <div className="paper">
              <b>Forks, plates, cups, napkins</b>
              <dl id="rules">
                {RULES.map(([guests, extra], i) => (
                  <div key={guests} className={i === 1 ? 'hit' : ''}>
                    <dt>{guests}</dt>
                    <dd>count + {extra}</dd>
                  </div>
                ))}
              </dl>
              <b>Soft drinks</b>
              <dl>
                <div>
                  <dt>Pepsi, Diet Pepsi, Ginger Ale</dt>
                  <dd>20% each</dd>
                </div>
                <div>
                  <dt>The other four</dt>
                  <dd>10% each</dd>
                </div>
              </dl>
            </div>
            <div className="ask">
              <label htmlFor="g">
                Guests{' '}
                <output id="go" htmlFor="g">
                  40
                </output>
              </label>
              <input id="g" type="range" min={5} max={100} defaultValue="40" />
              <label htmlFor="d">
                Soft drinks{' '}
                <output id="do" htmlFor="d">
                  20
                </output>
              </label>
              <input id="d" type="range" min={10} max={100} step={10} defaultValue="20" />
              <div className="sheet">
                <dl id="sheet">
                  {SHEET.map((name, i) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>
                        <b>{amount(i, 40, 20)}</b>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <JoeFrame id="joe" pose="working" label="Poke Mini Joe" />
            <p className="quip soft" id="quip" aria-live="polite">
              40 guests in, 50 cups out.
            </p>
          </div>
        </section>
        <section className="flow pad">
          <h2>One event, start to finish</h2>
          <p className="soft">
            Follow one lunch order. Some of these steps are still being built, and every name and number in the pictures is sample
            data.
          </p>
          <div className="steps">
            <ol id="steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className={i ? '' : 'on'}>
                  <img src={s.image} width={960} height={790} alt={s.alt} loading="lazy" decoding="async" />
                  <h3>{s.title}</h3>
                  <p className="soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <div>
              <div className="look" id="look" aria-hidden="true">
                {STEPS.map((s, i) => (
                  <img
                    key={s.title}
                    className={i ? '' : 'on'}
                    src={s.image}
                    width={960}
                    height={790}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="did pad">
          <h2>What I've done so far</h2>
          <dl>
            <div>
              <dt>Put last minute changes first</dt>
              <dd className="soft">
                Crew interviews and my own shifts showed that one missed reprint can mean wrong prep, a rushed resupply and chef
                overtime. A crew survey backed it: 14 of 16 learn the event details at clock-in. So day-of order changes became
                the first thing to build.
              </dd>
            </div>
            <div>
              <dt>Built the AI that reads the printed order</dt>
              <dd className="soft">
                It turns a printed event order into a draft, and a person reviews it. It reached 100% field accuracy on 12 sample
                orders in staging.
              </dd>
            </div>
            <div>
              <dt>Worked the shifts</dt>
              <dd className="soft">
                Both founders work event shifts at a university caterer, and one grew up in her family's hotel business.
              </dd>
            </div>
            <div>
              <dt>Made with</dt>
              <dd className="soft">Next.js, TypeScript, Supabase and Claude</dd>
            </div>
          </dl>
        </section>
        <UpNext
          href="/experience/whitespace/"
          kind="Next project"
          title="AI sales training at Whitespace"
          action="Read the story"
          image={{ src: '/images/site/p/ai-sales-training-at-whitespace.webp', width: 720, height: 450 }}
        />
        <p className="more pad" id="contact">
          <A here href="/projects/">All projects</A>
          <A href="mailto:joseph@joechamdani.com">Email me</A>
        </p>
        <Footer />
      </Page>
    </div>
  );
}
