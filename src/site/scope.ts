import { useEffect, useRef } from 'react';

/** Everything a page starts (listeners, timers, observers, animation frames) ends when the visitor leaves it. */
export class Scope {
  dead = false;
  private abort = new AbortController();
  private ends: (() => void)[] = [];

  on(target: EventTarget, type: string, fn: (e: any) => void, options: AddEventListenerOptions = {}) {
    target.addEventListener(type, fn, { ...options, signal: this.abort.signal });
  }
  wait(fn: () => void, ms: number) {
    return window.setTimeout(() => !this.dead && fn(), ms);
  }
  every(fn: () => void, ms: number) {
    const id = window.setInterval(fn, ms);
    this.onEnd(() => clearInterval(id));
  }
  frame(fn: (now: number) => void) {
    return requestAnimationFrame((now) => !this.dead && fn(now));
  }
  watch(el: Element | Element[], fn: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    const io = new IntersectionObserver(fn, options);
    [el].flat().forEach((x) => io.observe(x));
    this.onEnd(() => io.disconnect());
    return io;
  }
  onEnd(fn: () => void) {
    this.ends.push(fn);
  }
  end() {
    this.dead = true;
    this.abort.abort();
    this.ends.forEach((fn) => fn());
  }
}

/** Runs a script on a page's markup once it is on screen, and cleans up after it. */
export function useScript<T extends HTMLElement = HTMLDivElement>(run: (scope: Scope, el: T) => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const scope = new Scope();
    // The page is complete without its script, so a failure here must never take the page down
    try {
      run(scope, ref.current!);
    } catch (error) {
      console.error(error);
    }
    return () => scope.end();
    // The markup never changes, so the script runs once per visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

/** True when the visitor asked their device for less motion. */
export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs now if the page has finished loading, or as soon as it has. */
export function afterLoad(scope: Scope, fn: () => void, delay = 0) {
  if (document.readyState === 'complete') scope.wait(fn, delay);
  else scope.on(window, 'load', () => scope.wait(fn, delay), { once: true });
}

/** Own keys only, so an address like /blog/constructor/ is not mistaken for a page. */
export const has = (list: object, key: string) => Object.prototype.hasOwnProperty.call(list, key);
