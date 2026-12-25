import { lazy, type ComponentType } from 'react';

type Load = () => Promise<{ default: ComponentType }>;

/** Public pages. Each loads only when someone opens it. */
const PAGES: [path: string, load: Load][] = [
  ['/', () => import('./pages/Home')],
  ['/projects', () => import('./pages/Projects')],
  ['/projects/cateroute', () => import('./pages/Cateroute')],
  ['/projects/:slug', () => import('./pages/stories')],
  ['/experience', () => import('./pages/Experience')],
  ['/experience/:slug', () => import('./pages/Role')],
  ['/credential/:slug', () => import('./pages/Certificate')],
  ['/blog', () => import('./pages/Blog')],
  ['/blog/:slug', () => import('./pages/Article')],
  ['*', () => import('./pages/NotFound')],
];

export const routes = PAGES.map(([path, load]) => ({ path, Page: lazy(load) }));

/** Starts loading a page before the click, when someone points at its link. Tells whether it worked. */
export function preload(address: string): Promise<boolean> {
  const path = address.replace(/\/$/, '') || '/';
  const parent = path.slice(0, path.lastIndexOf('/')) + '/:slug';
  const hit = PAGES.find(([p]) => p === path) ?? PAGES.find(([p]) => p === parent);
  if (!hit) return Promise.resolve(true);
  return hit[1]().then(
    () => true,
    () => false,
  );
}
