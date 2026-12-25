import { addJoe, pokeJoe } from '../joe';
import { A } from '../links';
import { JoeFrame, Page } from '../parts';
import { isCalm, useScript } from '../scope';

export default function NotFound() {
  // He walks to wherever you point or tap, and shrugs when he gets there
  const ref = useScript((scope, page) => {
    const el = page.querySelector<HTMLElement>('#joe')!;
    const room = page.querySelector<HTMLElement>('#lost')!;
    const joe = addJoe(scope, el, { base: 'lost', yaw: 0, tall: 3.8 });
    pokeJoe(scope, el, joe, ['thinking', 'lost', 'wave']);
    const max = () => room.clientWidth - el.offsetWidth;
    const put = () => (el.style.transform = `translateX(${x}px)`);
    let x = Math.min(max(), innerWidth * 0.6);
    let to = x;
    let walking = false;
    put();
    const walk = () => {
      const left = to - x;
      if (Math.abs(left) < 2) {
        walking = false;
        joe.base = 'lost';
        el.classList.remove('left');
        return;
      }
      const step = Math.sign(left) * Math.min(5.5, Math.abs(left) * 0.08 + 0.6);
      el.classList.toggle('left', step < 0);
      x += step;
      joe.phase += step / 9;
      put();
      scope.frame(walk);
    };
    const call = (e: PointerEvent) => {
      if (isCalm()) return;
      const target = Math.max(0, Math.min(max(), e.clientX - el.offsetWidth / 2));
      if (Math.abs(target - x) < el.offsetWidth * 0.5 && !walking) return;
      to = target;
      if (walking) return;
      walking = true;
      joe.base = 'march';
      walk();
    };
    scope.on(room, 'pointermove', (e: PointerEvent) => e.pointerType === 'mouse' && call(e));
    scope.on(room, 'pointerdown', call);
    scope.on(window, 'resize', () => {
      x = to = Math.min(x, max());
      put();
    });
  });
  return (
    <div ref={ref}>
      <Page look="s-page">
        <section className="lost" id="lost">
          <div className="pad" style={{ paddingTop: 'clamp(24px,5vw,72px)' }}>
            <h1>Ace not found.</h1>
            <p className="sub">This page doesn't exist. Mini Joe is looking for it too.</p>
            <p className="links">
              <A here className="btn" href="/">
                Take me home
              </A>
              <A here href="/projects/">Projects</A>
              <A here href="/experience/">Roles</A>
              <A here href="/blog/">Blog</A>
            </p>
          </div>
          <div className="ground" />
          <JoeFrame id="joe" pose="lost" label="Poke Mini Joe" />
        </section>
        <span id="contact" />
      </Page>
    </div>
  );
}
