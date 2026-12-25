import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { initOutboundTracking, initPageTracking } from '@/lib/track';
import App from './App';
import { preload } from './site/routes';

initOutboundTracking();
initPageTracking();

const html = document.documentElement;
const root = document.getElementById('root')!;
const path = location.pathname.replace(/\/?$/, '/');
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// The build writes each page's full HTML. If this file holds another page (an unknown address, or an
// older page), start clean instead.
if (html.dataset.path === path) {
  // If the page's code can't be fetched, its full HTML and normal links simply stay on screen
  void preload(path).then((ok) => ok && hydrateRoot(root, app));
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
html.classList.remove('other-page');
