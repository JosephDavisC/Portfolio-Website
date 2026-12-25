import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Head, Progress, ScrollManager } from './site/navigation';
import { Safety } from './site/Safety';
import { routes } from './site/routes';
import './site/css/all.css';

interface Private {
  routes: { path: string; Page: ComponentType }[];
  Chat: ComponentType | null;
}
// This file is not in the repository. Without it, the site simply has no chat button.
const extra = Object.values(import.meta.glob<Private>('./private.tsx', { eager: true }))[0];

const LegacyShell = lazy(() => import('./legacy/LegacyShell'));
const EasterEggs = lazy(() => import('./components/shared/EasterEggs'));
const older = [{ path: '/seo-docs', Page: lazy(() => import('./pages/SeoDocs')) as ComponentType }, ...(extra?.routes ?? [])];

/** The chat button and the hidden extras wait until the page is ready, so they never slow it down. */
function Later() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let id = 0;
    const idle = () => {
      id = window.requestIdleCallback
        ? requestIdleCallback(() => setReady(true), { timeout: 3000 })
        : window.setTimeout(() => setReady(true), 1500);
    };
    if (document.readyState === 'complete') idle();
    else addEventListener('load', idle, { once: true });
    return () => {
      removeEventListener('load', idle);
      if (window.cancelIdleCallback) cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);
  if (!ready) return null;
  const Chat = extra?.Chat;
  return (
    <Safety quiet>
      <Suspense fallback={null}>
        <LegacyShell>
          <EasterEggs />
          {Chat && <Chat />}
        </LegacyShell>
      </Suspense>
    </Safety>
  );
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <ThemeProvider>
      <Progress />
      <Head />
      <Safety at={pathname}>
        <Suspense fallback={null}>
          <Routes>
            {routes.map(({ path, Page }) => (
              <Route key={path} path={path} element={<Page />} />
            ))}
            {older.map(({ path, Page }) => (
              <Route
                key={path}
                path={path}
                element={
                  <LegacyShell>
                    <Page />
                  </LegacyShell>
                }
              />
            ))}
          </Routes>
          <ScrollManager />
        </Suspense>
      </Safety>
      <Later />
    </ThemeProvider>
  );
}
