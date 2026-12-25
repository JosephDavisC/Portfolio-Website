import type { CSSProperties } from 'react';
import { useParams } from 'react-router';
import credentials from '@/data/credentials.json';
import { A } from '../links';
import { Bye, Clip, Page, pic, Pic, UpNext, Viewer, YouTube, Zoom } from '../parts';
import { isCalm, useScript } from '../scope';
import NotFound from './NotFound';

type Credential = (typeof credentials)[number] & { note?: string; video?: { title: string; url: string; poster?: string; dates?: string } };

function Certificate({ at }: { at: number }) {
  const c = credentials[at] as Credential;
  const next = credentials[(at + 1) % credentials.length];
  const youtube = c.video?.url.match(/youtu\.be\/([\w-]+)/)?.[1];

  // The certificate tilts like paper under the mouse
  const sheet = useScript((scope, el) => {
    if (isCalm() || !matchMedia('(hover:hover)').matches) return;
    const paper = el.firstElementChild as HTMLElement;
    scope.on(el, 'pointermove', (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = 0.5 - (e.clientY - box.top) / box.height;
      paper.style.transform = `rotateY(${x * 9}deg) rotateX(${y * 7}deg)`;
    });
    scope.on(el, 'pointerleave', () => (paper.style.transform = ''));
  });

  return (
    <Page look="s-page" after={<Viewer />}>
      <div className="pad">
        <A here className="back" href="/experience/#certificates">
          All certificates
        </A>
      </div>
      <div className="cert pad">
        <div className="sheet" id="sheet" ref={sheet}>
          <Zoom src={c.fallbackImage} max={1500} alt={`${c.title} certificate from ${c.issuer}`} label="Open the certificate" eager />
        </div>
        <div>
          <h1>{c.title}</h1>
          <p className="soft facts">
            {c.issuer}, {c.issued}
          </p>
          {c.note && <p className="sub">{c.note}</p>}
          <p className="links">
            <A className="btn" href={c.file}>
              Open the PDF
            </A>
          </p>
        </div>
      </div>
      <section className="sec pad">
        <div className="side2">
          <h2>What I did</h2>
          <ul className="did">
            {c.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
      </section>
      {c.video && youtube && (
        <section className="sec pad">
          <h2>{c.video.title.replace(/ [(].*/, '')}</h2>
          <p className="soft sub">23 July to 27 September 2022</p>
          <figure style={{ marginTop: '1.8rem', maxWidth: 1000 }}>
            <YouTube id={youtube} title={c.video.title} />
          </figure>
        </section>
      )}
      {c.video && !youtube && (
        <section className="sec pad">
          <h2>{c.video.title}</h2>
          <figure style={{ marginTop: '1.8rem', maxWidth: 380 } as CSSProperties}>
            <Clip src={c.video.url} ratio="772/1616" label="Play the demo" poster={<Pic src={c.video.poster!} max={800} alt={c.video.title} />} />
          </figure>
        </section>
      )}
      <UpNext href={`/credential/${next.slug}/`} kind="Next certificate" title={next.title} image={pic(next.fallbackImage, 640)} action="Open it" />
      <Bye />
    </Page>
  );
}

export default function CertificatePage() {
  const { slug } = useParams();
  const at = credentials.findIndex((c) => c.slug === slug);
  return at < 0 ? <NotFound /> : <Certificate key={slug} at={at} />;
}
