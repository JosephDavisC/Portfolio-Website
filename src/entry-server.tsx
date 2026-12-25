import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';

export { SEO, SITE } from './site/seo';

/** The full HTML of one page, for the build. */
export function render(path: string) {
  return new Promise<string>((resolve, reject) => {
    let html = '';
    const out = new Writable({
      write(chunk, _encoding, next) {
        html += chunk;
        next();
      },
    });
    out.on('finish', () => resolve(html));
    const { pipe } = renderToPipeableStream(
      <StaticRouter location={path}>
        <App />
      </StaticRouter>,
      { onAllReady: () => pipe(out), onError: reject, progressiveChunkSize: Infinity },
    );
  });
}
