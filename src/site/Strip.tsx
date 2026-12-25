import { useEffect, useRef, type PointerEvent as Press, type ReactNode } from 'react';
import { isCalm } from './scope';

/* A row of photos wider than its space. Swipe it, drag it, use the arrows, or grab the line under it. */

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={back ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'} />
  </svg>
);

export function Strip({ label, children }: { label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ul = list.current!;
    const [prev, next] = box.current!.querySelectorAll<HTMLButtonElement>('.arrow');
    const draw = () => {
      const room = ul.scrollWidth - ul.clientWidth;
      box.current!.classList.toggle('fits', room < 2);
      if (room < 2) return;
      const size = ul.clientWidth / ul.scrollWidth;
      line.current!.style.setProperty('--size', String(size));
      line.current!.style.setProperty('--at', String((ul.scrollLeft / room) * (1 / size - 1)));
      // aria-disabled, so the keyboard doesn't lose its place at the end
      prev.setAttribute('aria-disabled', String(ul.scrollLeft < 2));
      next.setAttribute('aria-disabled', String(ul.scrollLeft > room - 2));
    };
    const size = new ResizeObserver(draw);
    size.observe(ul);
    // The row gets wider as its photos load
    for (const li of ul.children) size.observe(li);
    ul.addEventListener('scroll', draw, { passive: true });
    draw();
    return () => {
      size.disconnect();
      ul.removeEventListener('scroll', draw);
    };
  }, []);

  const go = (way: 1 | -1) => {
    const ul = list.current!;
    const start = ul.getBoundingClientRect().left;
    const lefts = [...ul.children].map((li) => li.getBoundingClientRect().left - start);
    const by = way > 0 ? lefts.find((x) => x > 4) : lefts.filter((x) => x < -4).pop();
    ul.scrollBy({ left: by ?? way * ul.clientWidth, behavior: isCalm() ? 'instant' : 'smooth' });
  };

  /** Follows the mouse until it lets go. Touch keeps the browser's own swipe. */
  const drag = (e: Press, speed: () => number) => {
    if (e.button) return;
    const ul = list.current!;
    const { clientX, pointerId } = e;
    const from = ul.scrollLeft;
    let moved = false;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== pointerId) return;
      const by = m.clientX - clientX;
      if (!moved && Math.abs(by) < 6) return;
      moved = true;
      ul.classList.add('held');
      ul.scrollLeft = from + by * speed();
    };
    const drop = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', drop);
      ul.classList.remove('held');
      if (!moved) return;
      // Letting go over a photo is not a click on it
      const stop = (c: Event) => {
        c.stopPropagation();
        c.preventDefault();
      };
      addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', stop, true), 0);
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
  };

  return (
    <div className="strip" ref={box}>
      <ul
        ref={list}
        aria-label={label}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => e.pointerType === 'mouse' && drag(e, () => -1)}
      >
        {children}
      </ul>
      <div className="ctl">
        <div
          className="line"
          ref={line}
          aria-hidden="true"
          onPointerDown={(e) => {
            const ul = list.current!;
            const r = e.currentTarget.getBoundingClientRect();
            const thumb = e.currentTarget.firstElementChild!.getBoundingClientRect();
            // A press beside the handle brings it there first
            if (e.clientX < thumb.left || e.clientX > thumb.right)
              ul.scrollLeft = ((e.clientX - r.left) / r.width) * ul.scrollWidth - ul.clientWidth / 2;
            drag(e, () => ul.scrollWidth / r.width);
          }}
        >
          <i />
        </div>
        <button className="arrow" aria-label={`Previous, ${label}`} onClick={() => go(-1)}>
          <Arrow back />
        </button>
        <button className="arrow" aria-label={`Next, ${label}`} onClick={() => go(1)}>
          <Arrow />
        </button>
      </div>
    </div>
  );
}
