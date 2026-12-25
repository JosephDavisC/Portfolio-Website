// Mini Joe starts as a picture that changes pose, which works on any computer and any wifi.
// The 3D version takes over later, and only where it can run smoothly.
import { Scope, isCalm } from './scope';

export type Pose = 'idle' | 'wave' | 'happy' | 'thinking' | 'music' | 'coffee' | 'lost' | 'working' | 'swing' | 'held' | 'march';

export interface JoeOptions {
  base?: Pose;
  /** Which way he faces, in radians */
  yaw?: number;
  /** How much height the camera sees. Smaller is closer. */
  tall?: number;
  /** Runs each time he comes on screen */
  seen?: (joe: JoeView) => void;
}

export interface JoeView {
  holder: HTMLElement;
  /** The pose he returns to */
  base: Pose;
  /** Walking distance. Changing it makes him walk. */
  phase: number;
  /** A pose he strikes for a moment */
  play(act: Pose, ms?: number): void;
  sync(): void;
  near?: boolean;
  live?: boolean;
  until: number;
  mood?: string;
  wake?: (() => void) | null;
  drag?: boolean;
  spin?: number;
  [key: string]: any;
}

type Live = {
  add(holder: HTMLElement, v: JoeView): void;
  remove(v: JoeView): void;
  start(): Promise<void>;
  onslow: (() => void) | null;
};

const THREE_FILE = '/vendor/three/three-avatar-0.186.1.min.js';
const views = new Set<JoeView>();
let live: Live | null = null;
let asked = false;
let lastScroll = 0;

/** Puts Mini Joe in a holder that has a picture and a canvas in it. */
export function addJoe(scope: Scope, holder: HTMLElement, options: JoeOptions = {}): JoeView {
  const img = holder.querySelector('img')!;
  const calm = isCalm();
  let base: Pose = options.base ?? 'idle';
  let shown = '';
  let phase = 0;
  let resting = 0;
  let walking = 0;

  const show = () => {
    if (scope.dead || v.live || (calm && !v.act)) return;
    const pose = v.until > performance.now() ? v.act : base;
    if (pose === shown) return;
    shown = pose;
    const next = new Image();
    next.src = `/images/site/joe/${pose}.webp`;
    const swap = () => {
      if (shown !== pose || v.live) return;
      img.src = next.src;
      if (calm) return;
      holder.classList.remove('pop');
      void holder.offsetWidth; // restarts the animation
      holder.classList.add('pop');
    };
    next.decode().then(swap, swap);
  };

  const v: JoeView = {
    yaw: options.yaw,
    tall: options.tall,
    holder,
    act: '',
    until: 0,
    get base() {
      return base;
    },
    set base(pose) {
      if (pose === base) return;
      base = pose;
      show();
    },
    get phase() {
      return phase;
    },
    set phase(x) {
      if (x === phase) return;
      phase = x;
      if (!v.live && !calm) {
        holder.classList.add('walks');
        clearTimeout(walking);
        walking = scope.wait(() => holder.classList.remove('walks'), 160);
      }
      v.wake?.();
    },
    play(act, ms = 2200) {
      v.act = v.name = act;
      v.t0 = performance.now();
      v.until = v.t0 + ms;
      v.pop = 1;
      clearTimeout(resting);
      resting = scope.wait(show, ms + 20);
      show();
      v.wake?.();
    },
    sync() {
      shown = '';
      show();
    },
  };
  if (options.seen) v.seen = () => options.seen!(v);

  scope.watch(
    holder,
    (entries) => {
      for (const e of entries) {
        v.near = e.isIntersecting;
        if (!e.isIntersecting) continue;
        if (!shown) show();
        if (!v.live) v.seen?.();
        wantLive();
      }
    },
    { rootMargin: '80px' },
  );
  views.add(v);
  if (live) live.add(holder, v);
  scope.onEnd(() => {
    views.delete(v);
    live?.remove(v);
  });
  return v;
}

/** Point at him and he greets you, poke him to change pose, drag him to spin (3D only). */
export function pokeJoe(scope: Scope, el: HTMLElement, v: JoeView, poses: Pose[]) {
  let turn = 0;
  let from: number | null = null;
  let moved = 0;
  scope.on(el, 'pointerenter', (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || isCalm() || from !== null || v.until > performance.now()) return;
    v.play(v.base === 'wave' ? 'happy' : 'wave', 1500);
  });
  scope.on(el, 'pointerdown', (e: PointerEvent) => {
    from = e.clientX;
    moved = 0;
    v.drag = true;
    el.setPointerCapture(e.pointerId);
    v.wake?.();
  });
  scope.on(el, 'pointermove', (e: PointerEvent) => {
    if (from === null) return;
    moved += Math.abs(e.movementX);
    v.spin = Math.max(-6.3, Math.min(6.3, (e.clientX - from) / 70));
  });
  const drop = () => {
    from = null;
    v.drag = false;
  };
  scope.on(el, 'pointerup', drop);
  scope.on(el, 'pointercancel', drop);
  scope.on(el, 'click', () => {
    if (moved < 9) v.play(poses[turn++ % poses.length], 3000);
  });
}

/** Can this computer and this connection take the 3D? Add ?joe=3d or ?joe=pictures to an address to choose. */
function canRunLive() {
  const choice = new URLSearchParams(location.search).get('joe');
  if (choice === '3d') return true;
  if (choice === 'pictures' || isCalm()) return false;
  try {
    if (sessionStorage.joePictures) return false;
  } catch {
    // storage is blocked: carry on
  }
  const nav = navigator as any;
  if (nav.connection?.saveData || /2g|3g/.test(nav.connection?.effectiveType ?? '')) return false;
  if (nav.deviceMemory < 4 || nav.hardwareConcurrency < 4) return false;
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu);
}

const whenIdle = (fn: () => void) =>
  window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 700);
/** True while a section that moves with the scroll is on screen. Nothing heavy may start there. */
const inRide = () => {
  const box = document.querySelector('[data-ride]')?.getBoundingClientRect();
  return !!box && box.top < innerHeight && box.bottom > 0;
};
const notScrolling = () =>
  new Promise<void>((done) => {
    const check = () => (performance.now() - lastScroll > 600 && !inRide() ? done() : setTimeout(check, 250));
    check();
  });

function wantLive() {
  if (asked || isCalm()) return;
  asked = true;
  addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
  if (document.readyState === 'complete') whenIdle(goLive);
  else addEventListener('load', () => setTimeout(() => whenIdle(goLive), 300), { once: true });
}

const rest = () => new Promise<void>((done) => whenIdle(done)).then(notScrolling);

async function goLive() {
  await notScrolling();
  if (!canRunLive()) return;
  try {
    const [THREE, { createMiniJoe }] = await Promise.all([
      import(/* @vite-ignore */ new URL(THREE_FILE, location.origin).href),
      import('./miniJoe3d.js'),
    ]);
    const api = (await createMiniJoe(THREE, rest)) as Live;
    // Too slow after all: back to pictures, and remember that for this visit
    api.onslow = () => {
      live = null;
      try {
        sessionStorage.joePictures = 1;
      } catch {
        // storage is blocked: carry on
      }
      views.forEach((v) => {
        v.live = false;
        v.wake = null;
        v.holder.classList.remove('live');
        v.sync();
      });
    };
    live = api;
    views.forEach((v) => api.add(v.holder, v));
    await notScrolling();
    await api.start();
  } catch (error) {
    live = null;
    console.warn('Mini Joe stays a picture', error);
  }
}
