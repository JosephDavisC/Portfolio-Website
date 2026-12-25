import { Component, type ReactNode } from 'react';
import { track } from '@/lib/track';

const KEY = 'reloaded-at';

/** Once per page, so a file that is really gone shows the message instead of reloading forever.
 * A new release renames the page files, so a tab left open can ask for one that is gone. A reload fetches the new ones. */
function reloadOnce() {
  try {
    const [page, at] = (sessionStorage.getItem(KEY) ?? '').split(' ');
    if (!navigator.onLine || (page === location.pathname && Date.now() - Number(at) < 20000)) return false;
    sessionStorage.setItem(KEY, `${location.pathname} ${Date.now()}`);
  } catch {
    return false; // storage is blocked, so there is no way to stop at one reload
  }
  location.reload();
  return true;
}

const isLoadError = (e: unknown) =>
  /dynamically imported module|importing a module|module script|preload|Loading chunk/i.test(String(e));

interface Props {
  /** The address. A new one gets a fresh try. */
  at?: string;
  /** For extras: show nothing instead of a message. */
  quiet?: boolean;
  children: ReactNode;
}

/** Keeps a problem on one page from leaving an empty screen. */
export class Safety extends Component<Props, { failed: boolean; reloading: boolean; offline: boolean }> {
  state = { failed: false, reloading: false, offline: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    // Any problem gets one reload, which also starts from the page's full HTML
    if (!this.props.quiet && reloadOnce()) return this.setState({ reloading: true });
    track('page-error', { page: location.pathname, error: String(error).slice(0, 120) });
    if (!this.props.quiet) this.setState({ offline: isLoadError(error) });
  }
  componentDidUpdate(before: Props) {
    if (before.at !== this.props.at && this.state.failed) this.setState({ failed: false, reloading: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.quiet || this.state.reloading) return null;
    return (
      <div className="site s-page">
        <main className="pad" style={{ paddingBlock: 'clamp(64px,14vw,180px)' }}>
          <h1>This page didn't load.</h1>
          <p className="sub">{this.state.offline ? 'Check your connection, then try again.' : 'Something broke on this page. Trying again usually fixes it.'}</p>
          <p className="links">
            <button className="btn" onClick={() => location.reload()}>
              Try again
            </button>
            {/* Plain links: they fetch the whole page again */}
            <a href="/">Home</a>
            <a href="/projects/">Projects</a>
            <a href="/experience/">Roles</a>
            <a href="mailto:joseph@joechamdani.com">Email me</a>
          </p>
        </main>
      </div>
    );
  }
}
