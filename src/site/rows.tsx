import type { ReactNode } from 'react';
import { track } from '@/lib/track';
import { A } from './links';
import { pic, zoom } from './parts';
import { isCalm, type Scope } from './scope';

/* Rows that open in place, with filters and a photo that follows the mouse. Used by Projects and Experience. */

export interface RowData {
  id: string;
  category: string;
  picture: string;
  logo: string;
  title: string;
  what: string;
  side: string;
  alt: string;
  body: ReactNode;
  links: [href: string, label: string][];
  /** More photos, small under the first one. A click opens them large. */
  photos?: [src: string, caption: string][];
  big?: boolean;
  year?: string;
  place?: string;
}

/** The Cateroute picture is wide, so it is shown whole */
export const listPicture = (folder: 'p' | 'e', id: string) =>
  id === 'cateroute' ? '/images/site/cateroute-views.webp' : `/images/site/${folder}/${id}.webp`;

/** The names the visit counter has always used for these links */
const kindOf = (href: string) =>
  href.startsWith('/') ? 'case-study' : /github\.com/.test(href) ? 'code' : /medium\.com/.test(href) ? 'medium' : 'demo';

const CLOSED = { inert: '' } as object;

export function Row(r: RowData) {
  const size = r.picture.includes('cateroute-views') ? { width: 1480, height: 673 } : { width: 720, height: 450 };
  return (
    <li className={r.big ? 'big' : ''} data-c={r.category} data-p={r.id} data-pic={r.picture} data-y={r.year} data-w={r.place}>
      <h2>
        <button aria-expanded="false" aria-controls={`d-${r.id}`} id={`b-${r.id}`}>
          <img src={r.logo} width={144} height={144} alt="" loading="lazy" decoding="async" />
          <span>
            <span className="t">{r.title}</span>
            <span className="s">{r.what}</span>
          </span>
          <span className="k soft">{r.side}</span>
          <span className="plus" aria-hidden="true" />
        </button>
      </h2>
      <div className="more" id={`d-${r.id}`} role="region" aria-labelledby={`b-${r.id}`} {...CLOSED}>
        <div>
          <div className="in">
            <div>
              <img data-pic={r.picture} {...size} alt={r.alt} decoding="async" />
              {!!r.photos?.length && (
                <p className="thumbs">
                  {r.photos.map(([src, caption]) => {
                    const { src: small, ...box } = pic(src, 320);
                    return (
                      <button
                        key={src}
                        aria-label={`Open photo: ${caption}`}
                        onClick={(e) => zoom(e.currentTarget, pic(src, 1400).src, caption, caption)}
                      >
                        <img data-pic={small} {...box} alt="" decoding="async" />
                      </button>
                    );
                  })}
                </p>
              )}
            </div>
            <div>
              {r.body}
              <p className="links">
                {r.links.map(([href, label]) => (
                  <A key={href} href={href} onClick={() => track('project-link', { project: r.title, kind: kindOf(href) })}>
                    {label}
                  </A>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export function Filters({ names, count }: { names: string[]; count: (name: string) => number }) {
  return (
    <>
      {names.map((name) => (
        <button key={name} data-f={name} aria-pressed={name === 'All'}>
          {name} <span className="soft">{count(name)}</span>
        </button>
      ))}
    </>
  );
}

/** The photo that follows the mouse over a row */
export const Peek = () => <img id="peek" alt="" width={330} height={206} />;

export interface Rows {
  rows: HTMLElement[];
  open(row: HTMLElement, jump?: boolean): void;
  closeAll(): void;
  /** While true, hovering shows no photo */
  busy: boolean;
}

export function runRows(scope: Scope, page: HTMLElement, onFilter: (name: string) => void): Rows {
  const calm = isCalm();
  const rows = [...page.querySelectorAll<HTMLElement>('#list > li')];
  const filters = [...page.querySelectorAll<HTMLElement>('[data-f]')];
  const live = page.querySelector('#live')!;
  const peek = page.querySelector<HTMLImageElement>('#peek')!;

  /* Open one at a time */
  const set = (row: HTMLElement, on: boolean) => {
    row.classList.toggle('open', on);
    row.querySelector('button')!.setAttribute('aria-expanded', String(on));
    const more = row.querySelector<HTMLElement>('.more')!;
    more.inert = !on;
    if (on) more.querySelectorAll<HTMLImageElement>('img[data-pic]:not([src])').forEach((img) => (img.src = img.dataset.pic!));
  };
  /* A row closing above would pull the clicked one off the screen, so keep it where it was until both have settled */
  let held = 0;
  const hold = (row: HTMLElement, top: number) => {
    const mine = ++held;
    const until = performance.now() + (calm ? 0 : 600);
    const keep = () => {
      if (mine !== held || row.hidden) return;
      const by = row.getBoundingClientRect().top - top;
      if (Math.abs(by) > 0.5) scrollBy({ top: by, behavior: 'instant' });
      if (performance.now() < until) scope.frame(keep);
    };
    keep();
  };
  // Anyone who scrolls meanwhile is in charge
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) scope.on(window, type, () => held++, { passive: true });
  const api: Rows = {
    rows,
    busy: false,
    closeAll: () => rows.forEach((r) => set(r, false)),
    open(row, jump) {
      held++;
      const wasOpen = row.classList.contains('open');
      const above = rows.slice(0, rows.indexOf(row)).some((r) => r.classList.contains('open'));
      const top = row.getBoundingClientRect().top;
      api.closeAll();
      if (wasOpen && !jump) return;
      set(row, true);
      hide();
      if (above && !jump) hold(row, top);
      if (jump) scope.wait(() => row.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' }), 60);
    },
  };
  rows.forEach((r) => scope.on(r.querySelector('button')!, 'click', () => api.open(r)));

  /* Filters */
  filters.forEach((b) =>
    scope.on(b, 'click', () => {
      filters.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const name = b.dataset.f!;
      held++;
      let n = 0;
      rows.forEach((r) => {
        r.hidden = name !== 'All' && r.dataset.c !== name;
        set(r, false);
        if (r.hidden) return;
        if (!calm)
          r.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'none' },
            ],
            {
              duration: 260,
              delay: Math.min(n, 8) * 28,
              easing: 'cubic-bezier(.2,.8,.2,1)',
              fill: 'backwards',
            },
          );
        n++;
      });
      live.textContent = `${n} shown`;
      onFilter(name);
    }),
  );

  /* The photo that follows the mouse */
  let wanted: HTMLElement | null = null;
  let [x, y, toX, toY] = [0, 0, 0, 0];
  let on = false;
  let running = false;
  function hide() {
    wanted = null;
    on = false;
    peek.style.opacity = '0';
  }
  const follow = () => {
    x += (toX - x) * 0.17;
    y += (toY - y) * 0.17;
    const tilt = Math.max(-7, Math.min(7, (toX - x) * 0.05));
    peek.style.transform = `translate3d(${x}px,${y}px,0) rotate(${tilt}deg)`;
    if (on || Math.abs(toX - x) > 1) scope.frame(follow);
    else running = false;
  };
  // Beside the mouse, but never over this row's name or date
  const aim = (row: HTMLElement, e: PointerEvent) => {
    const words = document.createRange();
    words.selectNodeContents(row.querySelector('.t')!);
    const min = words.getBoundingClientRect().right + 26;
    const max = row.querySelector('.k')!.getBoundingClientRect().left - 352;
    toX = Math.min(innerWidth - 360, Math.max(min, Math.min(max, e.clientX + 34)));
    toY = e.clientY - 110;
  };
  if (matchMedia('(hover: hover)').matches)
    rows.forEach((row) => {
      const button = row.querySelector('button')!;
      scope.on(button, 'pointerenter', (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        if (row.classList.contains('open') || api.busy) return hide();
        const next = new Image();
        next.src = row.dataset.pic!;
        wanted = row;
        aim(row, e);
        next.decode().then(
          () => {
            if (wanted !== row) return;
            peek.src = next.src;
            peek.style.height = `${Math.round((330 * next.naturalHeight) / next.naturalWidth)}px`;
            peek.style.opacity = '1';
            on = true;
            if (running) return;
            running = true;
            [x, y] = [toX, toY];
            follow();
          },
          () => {},
        );
      });
      scope.on(button, 'pointerleave', hide);
      scope.on(button, 'pointermove', (e: PointerEvent) => aim(row, e));
    });

  /* A link like /projects/#cateroute opens that row */
  const id = history.state?.usr?.scrollTo ?? location.hash.slice(1);
  const hit = id && rows.find((r) => r.dataset.p === id);
  if (hit) {
    api.open(hit, true);
    // Once is enough: a reload or Back should return to where the visitor was
    scope.wait(() => history.replaceState({ ...history.state, usr: null }, ''), 0);
  }
  return api;
}
