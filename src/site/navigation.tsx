import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router';
import { scrollToId } from './links';
import { has } from './scope';
import { SEO, SITE } from './seo';

const withSlash = (path: string) => (path.endsWith('/') ? path : path + '/').toLowerCase();

function readHash(hash: string) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return ''; // a broken link such as #%
  }
}

/** Keeps the title and search tags right when someone moves between pages. */
export function Head() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const path = withSlash(pathname);
    const seo = SEO[path];
    const built = document.documentElement.dataset.path === path;
    if (first.current && built && seo) {
      first.current = false; // the build already wrote them
      return;
    }
    first.current = false;
    if (/^\/(seo-docs|the-path-growth)\//.test(path)) return; // older pages set their own
    const title = seo?.title ?? 'Page not found · Joseph Davis Chamdani';
    document.title = title;
    const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
    set('meta[name="robots"]', seo ? 'index, follow' : 'noindex');
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', SITE + path);
    if (!seo) return;
    set('meta[name="description"]', seo.description);
    for (const kind of ['meta[property="og:', 'meta[name="twitter:']) {
      set(`${kind}title"]`, seo.title);
      set(`${kind}description"]`, seo.description);
      set(`${kind}image"]`, seo.image);
    }
    set('meta[property="og:url"]', SITE + path);
    set('meta[property="og:type"]', seo.type ?? 'website');
  }, [pathname]);
  return null;
}

/** A thin line at the top while the next page is still loading. */
export function Progress() {
  const location = useLocation();
  const shown = useRef(location.pathname);
  const [on, setOn] = useState(false);
  useLayoutEffect(() => {
    shown.current = location.pathname;
    setOn(false);
  }, [location]);
  useEffect(() => {
    let timer = 0;
    const check = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => window.location.pathname !== shown.current && setOn(true), 150);
    };
    addEventListener('click', check, true);
    addEventListener('popstate', check);
    return () => {
      clearTimeout(timer);
      removeEventListener('click', check, true);
      removeEventListener('popstate', check);
    };
  }, []);
  return <div id="progress" className={on ? 'on' : ''} aria-hidden="true" />;
}

/** Sections of the old home page that are pages now */
const MOVED: Record<string, [path: string, id?: string]> = {
  milestones: ['/experience/'],
  portfolio: ['/projects/'],
  certifications: ['/experience/', 'certificates'],
  awards: ['/experience/', 'awards'],
  blog: ['/blog/'],
};

/** A full page load always has the key "default", so the address is part of it too. */
const placeKey = (location: { key: string; pathname: string }) => `scroll:${location.key}:${location.pathname}`;

/** True for a reload or a real back or forward, not for a typed address or a normal link. */
const isReturn = () => {
  const [load] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return load?.type === 'reload' || load?.type === 'back_forward';
};

/** New pages open at the top. Back and forward return to where you were. */
export function ScrollManager() {
  const location = useLocation();
  const type = useNavigationType();
  const navigate = useNavigate();
  const first = useRef(true);

  useEffect(() => {
    history.scrollRestoration = 'manual';
  }, []);

  // Remember the position of each visited page
  useEffect(() => {
    const key = placeKey(location);
    let timer = 0;
    const save = () => {
      try {
        sessionStorage.setItem(key, String(Math.round(scrollY)));
      } catch {
        // storage is blocked: pages just open at the top
      }
    };
    const later = () => {
      clearTimeout(timer);
      timer = window.setTimeout(save, 120);
    };
    addEventListener('scroll', later, { passive: true });
    addEventListener('pagehide', save);
    return () => {
      clearTimeout(timer);
      removeEventListener('scroll', later);
      removeEventListener('pagehide', save);
    };
  }, [location]);

  useEffect(() => {
    const opened = first.current;
    first.current = false;
    const hash = readHash(location.hash);
    if (location.pathname === '/' && has(MOVED, hash)) {
      const [path, id] = MOVED[hash];
      navigate(path, { replace: true, state: id && { scrollTo: id } });
      return;
    }
    // A link with a # opened this page. Keep the part to scroll to, and clean the address
    if (hash && window.location.hash) {
      history.replaceState({ ...history.state, usr: { scrollTo: hash } }, '', location.pathname + location.search);
    }
    if (type === 'POP' && !hash && (!opened || isReturn())) {
      let y = 0;
      try {
        y = Number(sessionStorage.getItem(placeKey(location)));
      } catch {
        // storage is blocked
      }
      // Never return scrollTo's result: new versions of Chrome give a Promise, and React would call it as a clean-up
      if (y > 0) {
        window.scrollTo({ top: y, behavior: 'instant' });
        return;
      }
      if (opened) return;
    }
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo ?? hash;
    if (!target || !scrollToId(target, 'instant')) window.scrollTo({ top: 0, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);
  return null;
}
