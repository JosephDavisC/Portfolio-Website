import type { ReactNode } from 'react';
import articles from '@/data/articles.json';
import { addJoe, pokeJoe, type Pose } from '../joe';
import { A } from '../links';
import { Bye, EmailButton, JoeFrame, LINKEDIN, Live, Page } from '../parts';
import { Filters } from '../rows';
import { isCalm, useScript } from '../scope';

type Article = (typeof articles)[number] & { author?: string; externalLinks?: { url: string; text: string }[] };
const [NEWEST, ...OLDER] = articles as Article[];

const MOODS: Record<string, Pose> = { All: 'wave', AI: 'thinking', Education: 'working', Hackathon: 'happy' };

export const cover = (id: string) => ({ src: `/images/site/a/cover-${id}.webp`, width: 960, height: 600 });

function Post({ a, lead }: { a: Article; lead?: boolean }) {
  const details = `${a.date}, ${a.readTime}${a.author ? `. By ${a.author}` : ''}${a.hasFullArticle ? '' : ', on Medium'}`;
  const words = (
    <>
      <h2>{a.title}</h2>
      <p className="soft">{a.preview}</p>
      <p>{details}</p>
    </>
  );
  const load = lead ? ({ fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const);
  const card = (inside: ReactNode) => (
    <A className={lead ? 'post lead' : 'post'} data-t={lead ? a.tags.join() : undefined} href={a.hasFullArticle ? `/blog/${a.id}/` : a.externalLinks![0].url}>
      <span className="cover">
        <img {...cover(a.id)} alt="" decoding="async" {...load} />
      </span>
      {inside}
    </A>
  );
  return lead ? card(<span style={{ display: 'block' }}>{words}</span>) : <li data-t={a.tags.join()}>{card(words)}</li>;
}

export default function Blog() {
  const ref = useScript((scope, page) => {
    const holder = page.querySelector<HTMLElement>('#joe')!;
    let greeted = false;
    const joe = addJoe(scope, holder, {
      base: 'coffee',
      yaw: -0.2,
      tall: 3.8,
      seen(v) {
        if (!greeted) v.play('wave', 2400);
        greeted = true;
      },
    });
    pokeJoe(scope, holder, joe, ['happy', 'coffee', 'music', 'thinking']);

    const posts = [...page.querySelectorAll<HTMLElement>('#posts [data-t]')];
    const list = page.querySelector<HTMLElement>('.posts')!;
    const filters = [...page.querySelectorAll<HTMLElement>('[data-f]')];
    filters.forEach((b) =>
      scope.on(b, 'click', () => {
        const name = b.dataset.f!;
        let n = 0;
        filters.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        posts.forEach((p) => {
          p.hidden = name !== 'All' && !p.dataset.t!.split(',').includes(name);
          if (p.hidden) return;
          if (!isCalm())
            p.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
              duration: 280,
              delay: n * 40,
              easing: 'cubic-bezier(.2,.8,.2,1)',
              fill: 'backwards',
            });
          n++;
        });
        if (name === 'All') delete list.dataset.n;
        else list.dataset.n = '1';
        page.querySelector('#live')!.textContent = `${n} stories`;
        joe.play(MOODS[name], 2400);
      }),
    );
  });
  return (
    <div ref={ref}>
      <Page look="s-page s-list" after={<Live />}>
        <header className="pad">
          <div className="head keep">
            <div>
              <h1 style={{ fontSize: 'clamp(3.6rem,8.6vw,8.4rem)' }}>Blog</h1>
              <p className="soft sub">Stories, experiences, and lessons learned along the way.</p>
              <div className="bar" role="group" aria-label="Filter stories">
                <Filters
                  names={['All', 'AI', 'Education', 'Hackathon']}
                  count={(name) => articles.filter((a) => name === 'All' || a.tags.includes(name)).length}
                />
              </div>
            </div>
            <JoeFrame id="joe" pose="coffee" label="Poke Mini Joe" />
          </div>
        </header>
        <div className="pad" id="posts">
          <Post a={NEWEST} lead />
          <ul className="posts">
            {OLDER.map((a) => (
              <Post key={a.id} a={a} />
            ))}
          </ul>
        </div>
        <Bye title="New stories land here first">
          <A className="btn" href={LINKEDIN}>
            Follow on LinkedIn
          </A>
          <A href="/rss.xml">RSS</A>
          <EmailButton plain />
        </Bye>
      </Page>
    </div>
  );
}
