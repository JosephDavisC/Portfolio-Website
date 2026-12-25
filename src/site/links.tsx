import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { track } from '@/lib/track';
import { preload } from './routes';

const isFile = (path: string) => /\.\w+$/.test(path.split('/').pop()!);
const slash = (path: string) => (path.endsWith('/') ? path : path + '/');

/** Scrolls to a part of this page. The address stays clean, without a #. */
export function scrollToId(id: string, behavior: ScrollBehavior = 'smooth') {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior });
  return true;
}

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Stay in this tab: the menu, back links, what comes next. Everything else opens a new one. */
  here?: boolean;
}

/** Screen readers read this after a link that opens a new tab. <Page> puts the text on the page. */
const NEW_TAB = { target: '_blank', rel: 'noopener', 'aria-describedby': 'new-tab' };

/** Every link on the site. */
export function A({ href = '', onClick, here, ...rest }: Props) {
  const navigate = useNavigate();
  const [path, id] = href.split('#');
  const tab = here || href.startsWith('mailto:') ? undefined : NEW_TAB;
  if (id !== undefined && (path === '' || (here && path.startsWith('/')))) {
    const go = (e: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      if (path && slash(path) !== slash(location.pathname)) navigate(slash(path), { state: { scrollTo: id } });
      else if (scrollToId(id)) {
        // keyboard users continue from the place they jumped to
        const el = document.getElementById(id)!;
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      }
    };
    return <a {...rest} href={href} onClick={go} />;
  }
  if (here && href.startsWith('/') && !isFile(href)) {
    const soon = () => preload(href);
    return <Link onPointerEnter={soon} onFocus={soon} {...rest} to={slash(href)} onClick={onClick} />;
  }
  const click = href === '/media/resume.pdf' ? () => track('resume-download') : undefined;
  return (
    <a
      {...tab}
      {...rest}
      href={href}
      onClick={(e) => {
        click?.();
        onClick?.(e);
      }}
    />
  );
}
