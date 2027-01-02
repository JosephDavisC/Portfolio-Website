import { useState } from 'react';
import { useParams } from 'react-router';
import articles from '@/data/articles.json';
import { track } from '@/lib/track';
import * as BcHacks from '../articles/BcHacks';
import * as MyJourney from '../articles/MyJourney';
import * as PersonalDashboard from '../articles/PersonalDashboard';
import * as SslRenewal from '../articles/SslRenewal';
import { ARTICLES } from '../extras';
import { addJoe } from '../joe';
import { A } from '../links';
import { Mark } from '../Mark';
import { Bye, JoeFrame, MiniJoe, Page, Photo, UpNext, Viewer } from '../parts';
import { has, isCalm, useScript } from '../scope';
import { cover } from './Blog';
import NotFound from './NotFound';

const BODIES: Record<string, typeof MyJourney> = {
  'personal-dashboard': PersonalDashboard,
  'ssl-renewal-quietly-died': SslRenewal,
  'my-journey': MyJourney,
  'bc-hacks-2024': BcHacks,
};
const FULL = articles.filter((a) => a.hasFullArticle);

function CopyLink({ url, onCopy }: { url: string; onCopy: () => void }) {
  const [text, setText] = useState('Copy the link');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setText('Copied');
    } catch {
      setText(url);
    }
    setTimeout(() => setText('Copy the link'), 2200);
    onCopy();
  };
  return (
    <button
      className="copy"
      aria-live="polite"
      onClick={copy}
      style={{ textDecoration: 'underline', textUnderlineOffset: '.22em', textDecorationThickness: '1px', fontWeight: 500 }}
    >
      <Mark of={text === 'Copied' ? 'done' : 'link'} />
      {text}
    </button>
  );
}

function Story({ id }: { id: string }) {
  const at = FULL.findIndex((a) => a.id === id);
  const a = FULL[at] as (typeof FULL)[number] & {
    thumbnailHref?: string;
    externalLinks?: { url: string; text: string }[];
  };
  const next = FULL[(at + 1) % FULL.length];
  const { default: Body, headings } = BODIES[id];
  const contents = a.externalLinks?.length ? [...headings, ['related-resources', 'Related Resources']] : headings;
  const url = `https://joechamdani.com/blog/${id}/`;
  const share = (method: string) => track('article-share', { article: id, method });

  // Mini Joe walks down the contents while you read
  const ref = useScript((scope, page) => {
    const joeEl = page.querySelector<HTMLElement>('#railjoe')!;
    const links = [...page.querySelectorAll<HTMLAnchorElement>('.rail a')];
    const heads = links.map((x) => document.getElementById(x.hash.slice(1))!);
    const body = page.querySelector('.prose')!;
    const line = page.querySelector<HTMLElement>('#line')!;
    const joe = addJoe(scope, joeEl, { base: 'idle', yaw: 0.25, tall: 3.9 });
    let current = -1;
    let queued = false;
    const update = () => {
      queued = false;
      const mark = innerHeight * 0.36;
      const box = body.getBoundingClientRect();
      let n = 0;
      heads.forEach((h, i) => {
        if (h.getBoundingClientRect().top < mark) n = i;
      });
      line.style.transform = `scaleX(${Math.min(1, Math.max(0, (mark - box.top) / (box.height || 1)))})`;
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 4 && box.bottom > 0) n = heads.length - 1;
      if (n !== current) {
        links[current]?.removeAttribute('aria-current');
        links[n].setAttribute('aria-current', 'true');
        joeEl.style.transform = `translateY(${links[n].offsetTop}px)`;
        current = n;
      }
      if (!isCalm()) joe.phase = scrollY / 26;
    };
    scope.on(
      window,
      'scroll',
      () => {
        if (queued) return;
        queued = true;
        scope.frame(update);
      },
      { passive: true },
    );
    scope.on(window, 'resize', update);
    update();
  });

  return (
    <div ref={ref}>
      <Page look="s-page" after={<Viewer />}>
        <div id="line" aria-hidden="true" />
        <article>
          <header className="pad">
            <A here className="back" href="/blog/">
              All stories
            </A>
            <div className="head">
              <div>
                <h1>{a.title}</h1>
                <p className="soft facts">
                  By Joseph Davis Chamdani. {[a.date, a.readTime, a.location].filter(Boolean).join(', ')}
                </p>
              </div>
              <MiniJoe {...ARTICLES[id]} hello={ARTICLES[id].hello ?? 'wave'} />
            </div>
          </header>
          <div className="read pad">
            <nav className="rail" aria-label="In this story">
              <JoeFrame id="railjoe" pose="idle" />
              <ol>
                {contents.map(([anchor, title]) => (
                  <li key={anchor}>
                    <A href={`#${anchor}`}>{title}</A>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="prose">
              <Photo
                className="top"
                src={`/${a.thumbnail}`}
                max={1600}
                alt={a.thumbnailAlt!}
                href={a.thumbnailHref ?? a.externalLinks?.[0]?.url}
                eager
              />
              <Body />
              {a.externalLinks?.length > 0 && (
                <>
                  <h2 id="related-resources">Related Resources</h2>
                  <ul>
                    {a.externalLinks!.map((x) => (
                      <li key={x.url}>
                        <A href={x.url}>{x.text}</A>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="links">
                <CopyLink url={url} onCopy={() => share('copy')} />
                <A href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} onClick={() => share('linkedin')}>
                  <Mark of="linkedin" />
                  Share on LinkedIn
                </A>
                <A here href="/blog/">All stories</A>
              </p>
            </div>
          </div>
        </article>
        <UpNext href={`/blog/${next.id}/`} kind="Next story" title={next.title} image={cover(next.id)} action="Read it" />
        <Bye />
      </Page>
    </div>
  );
}

export default function Article() {
  const { slug = '' } = useParams();
  return has(BODIES, slug) ? <Story key={slug} id={slug} /> : <NotFound />;
}
