import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MutableRefObject, ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useTheme } from '@/contexts/ThemeContext';
import { addJoe, pokeJoe, type JoeView, type Pose } from './joe';
import { A } from './links';
import { Mark } from './Mark';
import pictures from './pictures.json';
import { useScript } from './scope';

const PICTURES = pictures as unknown as Record<string, [string, number, number]>;
export const RESUME = '/media/resume.pdf';
export const LINKEDIN = 'https://www.linkedin.com/in/joseph-chamdani';
export const EMAIL = 'joseph@joechamdani.com';

/* ---------- Page ---------- */

const MENU = [
  ['Projects', '/projects/'],
  ['Roles', '/experience/'],
  ['Blog', '/blog/'],
];

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();
  // The server does not know the theme, so the label waits for the browser
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const label = ready ? `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode` : 'Switch between light and dark mode';
  return (
    <button id="theme" aria-label={label} title={label} onClick={toggleTheme}>
      <svg className="to-light" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
      </svg>
      <span className="to-light">Light</span>
      <svg className="to-dark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2z" />
      </svg>
      <span className="to-dark">Dark</span>
    </button>
  );
}

/** True once the page has scrolled further than `far` screens. */
function useScrolled(far: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const check = () => setPast(scrollY > innerHeight * far);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, [far]);
  return past;
}

/**
 * The round buttons float over the page. Where there is no empty margin for them (see base.css), they step aside
 * while you read down and come back when you scroll up, reach the end, or sit at the top with nothing to cover.
 */
function useStepAside() {
  useEffect(() => {
    const root = document.documentElement;
    let last = scrollY;
    const covers = () => {
      const x = innerWidth - 40;
      return [20, 40, 60].some((up) =>
        [x - 20, x, x + 20].some((at) =>
          document.elementsFromPoint(at, innerHeight - up).some((el) => {
            // A row as wide as the page can still be tapped anywhere else
            const control = el.closest<HTMLElement>('main :is(a, button, input)');
            return control && control.offsetWidth < innerWidth * 0.6;
          }),
        ),
      );
    };
    const check = () => {
      const y = scrollY;
      const end = y + innerHeight > root.scrollHeight - 60;
      if (y < 40) root.toggleAttribute('data-aside', !end && covers());
      else if (end) root.removeAttribute('data-aside');
      else if (Math.abs(y - last) < 8) return;
      else root.toggleAttribute('data-aside', y > last);
      last = y;
    };
    check();
    const later = setTimeout(check, 1200); // fonts and pictures have settled
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => {
      clearTimeout(later);
      removeEventListener('scroll', check);
      removeEventListener('resize', check);
      root.removeAttribute('data-aside');
    };
  }, []);
}

/** Back to the top. Sits right above the chat button. */
function Up() {
  const show = useScrolled(0.8);
  useStepAside();
  const go = () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
    // The button is about to hide, so keyboard users continue from the top
    document.querySelector<HTMLElement>('.site .menu .name')?.focus({ preventScroll: true });
  };
  return (
    <button className={show ? 'totop on' : 'totop'} aria-label="Back to top" title="Back to top" onClick={go}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
      </svg>
    </button>
  );
}

function Nav() {
  const moved = useScrolled(0.01);
  const { pathname } = useLocation();
  // Certificates live on the Roles page
  const section = pathname.replace('/credential/', '/experience/');
  return (
    <nav className={moved ? 'menu pad moved' : 'menu pad'} aria-label="Main">
      <A here className="name" href="/" aria-label="Joseph Davis Chamdani, home">
        <img width={640} height={640} decoding="async" src="/Logo_Joseph.webp" alt="" />
        <span>Joseph Davis Chamdani</span>
      </A>
      {MENU.map(([name, href]) => (
        <A here key={href} href={href} aria-current={section.startsWith(href.slice(0, -1)) ? 'page' : undefined}>
          {name}
        </A>
      ))}
      <A href="#contact">Contact</A>
      <ThemeButton />
    </nav>
  );
}

/** `look` names the style sheets a page uses, for example "s-page s-list". */
export function Page({ look, children, after }: { look: string; children: ReactNode; after?: ReactNode }) {
  return (
    <div className={`site ${look}`}>
      <A className="skip" href="#main">
        Skip to content
      </A>
      <Nav />
      <main id="main">{children}</main>
      <span id="new-tab" hidden>
        Opens in a new tab
      </span>
      {after}
      <Up />
    </div>
  );
}

/** My other pages, at the very end of every page */
export const Social = () => (
  <>
    <A href="https://www.instagram.com/josephdavisc/">Instagram</A>
    <A href="https://devpost.com/joseph-chamdani">Devpost</A>
    <A href="https://medium.com/@joseph.chamdani">Medium</A>
    <A href="https://freelance.joechamdani.com">Freelance</A>
    <A href="https://status.joechamdani.com">Site status</A>
  </>
);

export const Footer = () => (
  <footer className="pad">
    <span>Seattle, by way of Jakarta</span>
    <Social />
  </footer>
);

/** The end of most pages. Extra links go in as children. */
export function Bye({ title = 'Want to build something?', children }: { title?: string; children?: ReactNode }) {
  return (
    <>
      <section className="bye pad" id="contact">
        <h2>{title}</h2>
        {children ?? (
          <>
            <EmailButton />
            <A href={RESUME}>Read my resume</A>
            <A href={LINKEDIN}>
              <Mark of="linkedin" />
              LinkedIn
            </A>
          </>
        )}
      </section>
      <Footer />
    </>
  );
}

export const EmailButton = ({ plain }: { plain?: boolean }) => (
  <A className={plain ? undefined : 'btn'} href={`mailto:${EMAIL}`}>
    Email me
  </A>
);

/** What comes next: one big card with a photo and a button. */
export function UpNext(p: { href: string; kind: string; title: string; image: Picture; action: string }) {
  return (
    <A here className="upnext" href={p.href}>
      <img key={p.image.src} src={p.image.src} width={p.image.width} height={p.image.height} alt="" loading="lazy" decoding="async" />
      <span className="in">
        <span className="soft">{p.kind}</span>
        <b>{p.title}</b>
        <span className="btn">{p.action}</span>
      </span>
    </A>
  );
}

/** Read out by screen readers when a filter changes the list. */
export const Live = () => (
  <p
    id="live"
    aria-live="polite"
    style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}
  />
);

/* ---------- Mini Joe ---------- */

/** The markup only. The page's own script brings him to life. */
export function JoeFrame({ id, className = 'mj', pose, label }: { id?: string; className?: string; pose: Pose; label?: string }) {
  const inside = (
    <>
      <img src={`/images/site/joe/${pose}.webp`} width={480} height={480} alt="" />
      <canvas />
    </>
  );
  return label ? (
    <button className={className} id={id} aria-label={label}>
      {inside}
    </button>
  ) : (
    <div className={className} id={id} aria-hidden="true">
      {inside}
    </div>
  );
}

/** Mini Joe at the top of a page: says hello once, then waits to be poked. */
export function MiniJoe({
  pose,
  hello,
  yaw = -0.2,
  id = 'joe',
  joe,
  pokes = ['happy', 'coffee', 'music', 'thinking'],
}: {
  pose: Pose;
  hello?: Pose;
  yaw?: number;
  id?: string;
  joe?: MutableRefObject<JoeView | null>;
  pokes?: Pose[];
}) {
  const ref = useScript<HTMLButtonElement>((scope, el) => {
    let greeted = !hello;
    const view = addJoe(scope, el, {
      base: pose,
      yaw,
      tall: 3.8,
      seen(v) {
        if (greeted) return;
        greeted = true;
        v.play(hello!, 2400);
      },
    });
    pokeJoe(scope, el, view, pokes);
    if (joe) joe.current = view;
  });
  return (
    <button className="mj" id={id} aria-label="Poke Mini Joe" ref={ref}>
      <img src={`/images/site/joe/${pose}.webp`} width={480} height={480} alt="" />
      <canvas />
    </button>
  );
}

/* ---------- Pictures and videos ---------- */

export interface Picture {
  src: string;
  width: number;
  height: number;
}

/** The small WebP copy of a picture, no wider than `max`. New pictures: node scripts/site-pictures.js */
export function pic(src: string, max: number): Picture {
  const hit = PICTURES[`${src}@${max}`];
  if (!hit) throw new Error(`No small copy of ${src} at ${max}. Run: node scripts/site-pictures.js`);
  return { src: hit[0], width: hit[1], height: hit[2] };
}

export function Pic({ src, max = 1400, alt = '', eager }: { src: string; max?: number; alt?: string; eager?: boolean }) {
  const load = eager ? ({ fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const);
  return <img {...pic(src, max)} alt={alt} decoding="async" {...load} />;
}

type Opened = { src: string; alt: string; caption?: string; from: HTMLElement };
let openPhoto: ((p: Opened) => void) | null = null;

/** Photos open large in this window. Put one on each page that has photos. */
export function Viewer({ id, label = 'Photo' }: { id?: string; label?: string }) {
  const [photo, setPhoto] = useState<Opened | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    openPhoto = setPhoto;
    return () => {
      openPhoto = null;
    };
  }, []);
  useEffect(() => {
    if (!photo) return;
    ref.current!.showModal();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ref.current!.firstElementChild!.animate(
      [
        { opacity: 0, transform: 'scale(.97)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }, [photo]);
  if (!photo) return null;
  return (
    <dialog
      id={id}
      ref={ref}
      aria-label={label}
      onClick={(e) => (e.target as Element).tagName !== 'IMG' && ref.current!.close()}
      onClose={() => {
        photo.from.focus({ preventScroll: true });
        setPhoto(null);
      }}
    >
      <div>
        <img src={photo.src} alt={photo.alt} />
        {photo.caption && <p>{photo.caption}</p>}
      </div>
      <button className="x">Close</button>
    </dialog>
  );
}
export function zoom(from: HTMLElement, src: string, alt: string, caption?: string) {
  openPhoto?.({ src, alt, caption, from });
}

export function Zoom({
  src,
  max,
  alt,
  caption,
  eager,
  label,
}: {
  src: string;
  max: number;
  alt: string;
  caption?: string;
  eager?: boolean;
  label?: string;
}) {
  return (
    <button
      className="zoom"
      aria-label={label ?? `Open photo: ${alt}`}
      onClick={(e) => zoom(e.currentTarget, pic(src, max).src, alt, caption)}
    >
      <Pic src={src} max={max} alt={alt} eager={eager} />
    </button>
  );
}

export function Photo({
  src,
  alt,
  caption,
  max = 1400,
  eager,
  href,
  className,
}: {
  src: string;
  alt: string;
  caption?: string;
  max?: number;
  eager?: boolean;
  /** Opens this address instead of the large photo */
  href?: string;
  className?: string;
}) {
  const { width, height } = pic(src, max);
  return (
    <figure className={className} style={{ '--r': (width / height).toFixed(3) } as CSSProperties}>
      {href ? (
        <A className="zoom" href={href}>
          <Pic src={src} max={max} alt={alt} eager={eager} />
        </A>
      ) : (
        <Zoom {...{ src, max, alt, caption, eager }} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Loads YouTube only when someone presses play. */
export function YouTube({
  id,
  title,
  label = 'Play the video',
  cover,
  alt = title,
  style,
  labelStyle,
  onPlay,
}: {
  id: string;
  title: string;
  label?: string;
  cover?: Picture;
  alt?: string;
  style?: CSSProperties;
  labelStyle?: CSSProperties;
  onPlay?: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <div className="yt" style={style}>
        <iframe
          ref={(f) => f?.focus()}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  const image = cover ?? { src: `/images/site/a/yt-${id}.webp`, ...COVER_SIZE };
  return (
    <button
      className="yt"
      style={style}
      onClick={() => {
        setPlaying(true);
        onPlay?.();
      }}
    >
      <img {...image} alt={alt} loading="lazy" decoding="async" />
      <span style={labelStyle}>{label}</span>
    </button>
  );
}
const COVER_SIZE = { width: 1280, height: 720 };

/** A video file that loads when someone presses play. */
export function Clip({ src, ratio, label, poster }: { src: string; ratio: string; label: string; poster: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  if (playing) return <video className="yt" src={src} controls autoPlay playsInline ref={(v) => v?.focus()} />;
  return (
    <button className="yt" style={{ aspectRatio: ratio }} onClick={() => setPlaying(true)}>
      {poster}
      <span>{label}</span>
    </button>
  );
}
