import { useParams } from 'react-router';
import experiences from '@/data/experiences.json';
import { ROLES, when } from '../extras';
import { A } from '../links';
import { Bye, Clip, MiniJoe, Page, Photo, pic, Pic, UpNext, Viewer, YouTube } from '../parts';
import { has } from '../scope';
import NotFound from './NotFound';

const DATA = experiences as Record<string, any>;
const ORDER = Object.keys(DATA);

function Video({ v }: { v: any }) {
  const youtube = v.videoUrl.match(/youtu\.be\/([\w-]+)/)?.[1];
  const { width, height } = pic(v.thumbnail, 1400);
  const ratio = (width / height).toFixed(3);
  const poster = <Pic src={v.thumbnail} max={1400} alt={v.title} />;
  return (
    <section className="sec pad">
      <h2>{v.title}</h2>
      <p className="soft sub">{v.description}</p>
      <figure style={{ marginTop: '1.8rem', maxWidth: 1100 }}>
        {v.videoSrc ? (
          <Clip src={v.videoSrc} ratio={ratio} label="Play the demo" poster={poster} />
        ) : youtube ? (
          <YouTube id={youtube} title={v.title} />
        ) : (
          <A className="yt" style={{ aspectRatio: ratio }} href={v.videoUrl}>
            {poster}
            <span>Watch the cutscene</span>
          </A>
        )}
      </figure>
    </section>
  );
}

function Role({ slug }: { slug: string }) {
  const x = DATA[slug];
  const extra = ROLES[slug];
  const next = DATA[ORDER[(ORDER.indexOf(slug) + 1) % ORDER.length]];
  const [place, work] = x.location.split(' · ');
  const team: { image: string; caption: string; href?: string }[] = [
    ...(x.teamPhoto ? [x.teamPhoto] : []),
    ...(x.gallery ?? []),
    ...(extra.photo ? [{ image: extra.photo[0], caption: extra.photo[1] }] : []),
  ];
  const photos = team.map((p) => (
    <Photo key={p.image} src={p.image} alt={p.caption} caption={p.caption} max={1200} href={p.href} />
  ));
  return (
    <Page look="s-page" after={<Viewer />}>
      <header className="pad">
        <A here className="back" href="/experience/">
          All roles
        </A>
        <div className="head">
          <div>
            <img
              className="mark"
              src={extra.logo ?? `/images/site/l/${slug}.webp`}
              width={84}
              height={84}
              alt={`${x.company} logo`}
            />
            <h1>
              {x.role} at {x.company}
            </h1>
            <p className="soft facts">
              {when(x.duration)}. {place}, {work.toLowerCase()}.
            </p>
            {x.website && (
              <p className="links">
                <A href={x.website}>Visit {x.company}</A>
              </p>
            )}
          </div>
          <MiniJoe pose={extra.pose} hello="wave" />
        </div>
      </header>
      <section className="sec pad" style={{ paddingTop: 'clamp(36px,4.6vw,72px)' }}>
        <div className="two">
          <div>
            <p className="about">{x.description}</p>
            {/* A single photo sits under the text, so the facts beside it never leave a gap */}
            {team.length === 1 && photos}
          </div>
          <dl className="spec">
            {x.impact.map((i: any) => (
              <div key={i.metric}>
                <dt>{i.metric}</dt>
                <dd>{i.value}</dd>
              </div>
            ))}
            <div>
              <dt>Made with</dt>
              <dd style={{ fontSize: '1.08rem', fontWeight: 500, lineHeight: 1.4 }}>{x.technologies.join(', ')}</dd>
            </div>
          </dl>
        </div>
      </section>
      {team.length > 1 && (
        <section className="sec pad" aria-label="The team" style={{ paddingTop: 'clamp(40px,5vw,80px)' }}>
          <div className="team">{photos}</div>
        </section>
      )}
      <section className="sec pad">
        <div className="side2">
          <h2>What I did</h2>
          <ul className="did">
            {x.highlights.map((h: string) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      </section>
      {x.products?.length > 0 && (
        <section className="sec pad">
          <h2>{x.products.length > 1 ? 'Products I built' : (extra.productsTitle ?? 'The product I built')}</h2>
          {x.products.map((p: any) => (
            <div className="item" key={p.name}>
              <div>
                <h3>{p.name}</h3>
                <p className="soft">{p.status}</p>
              </div>
              <div>
                {p.description.split('\n\n').map((t: string) => (
                  <p key={t}>{t}</p>
                ))}
                <p className="soft">Made with {p.tech.join(', ')}</p>
                {p.link && (
                  <p className="links">
                    <A href={p.link}>Watch the game</A>
                  </p>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
      {x.videoDemo && <Video v={x.videoDemo} />}
      {x.researchPapers?.length > 0 && (
        <section className="sec pad">
          <h2>Research papers</h2>
          {x.researchPapers.map((p: any) => (
            <div className="item" key={p.title}>
              <div>
                <h3>{p.title}</h3>
                <p className="soft">
                  {p.status} {p.date}
                </p>
              </div>
              <div>
                <p>{p.description}</p>
                <p className="links" style={{ marginTop: '.9rem' }}>
                  <A href={p.link}>Read the full report</A>
                </p>
                {p.linkedinPosts.length > 0 && (
                  <div className="strip">
                    {p.linkedinPosts.map((l: any) => (
                      <A key={l.link} href={l.link}>
                        <Pic src={l.image} max={420} alt={`LinkedIn post: ${l.title}`} />
                        {l.title}
                      </A>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
      {x.testimonials?.length > 0 && (
        <section className="sec pad">
          <h2>What they said</h2>
          {x.testimonials.map((t: any) => (
            <blockquote className="say" key={t.author}>
              <p>“{t.quote}”</p>
              <footer>
                {t.image && <Pic src={t.image} max={320} />}
                <span>
                  <b>
                    <A href={t.linkedin}>{t.author}</A>
                  </b>
                  {t.role}, {t.company}
                </span>
              </footer>
            </blockquote>
          ))}
        </section>
      )}
      <UpNext
        href={`/experience/${next.slug}/`}
        kind="Next role"
        title={`${next.role} at ${next.company}`}
        image={{ src: `/images/site/e/${next.slug.replace('-', '')}.webp`, width: 720, height: 450 }}
        action="See what I did"
      />
      <Bye />
    </Page>
  );
}

export default function RolePage() {
  const { slug = '' } = useParams();
  return has(DATA, slug) ? <Role key={slug} slug={slug} /> : <NotFound />;
}
