// Mini Joe, live. One 3D scene shared by every spot on the page: each spot is a small canvas,
// and only the ones on screen are drawn. joe.ts loads this only where it can run smoothly.
import { createAvatar } from '../lib/avatar3d.js';

/** Built in small steps, with a rest between them, so the page never freezes. */
export async function createMiniJoe(THREE, rest) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    rad = Math.PI / 180,
    clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(1);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.NoToneMapping;
  gl.setClearColor(0, 0);
  await rest();
  const scene = new THREE.Scene(),
    pm = new THREE.PMREMGenerator(gl);
  scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.34;
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#E6D9C6', 0.8));
  const key = new THREE.DirectionalLight('#FFF6EA', 1.3);
  key.position.set(-2.5, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 4, bottom: -1, near: 0.5, far: 12 });
  scene.add(key);
  const rim = new THREE.DirectionalLight('#BFD8FF', 1.2);
  rim.position.set(3, 3, -4);
  scene.add(rim);
  await rest();
  const av = createAvatar(THREE, { shadow: false });
  av.group.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  scene.add(av.group);
  await rest();
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40);
  // legs get a hip to swing from
  const stand = av.group.getObjectByName('legs-standing'),
    kids = [...stand.children],
    hips = [0, 1].map((i) => {
      const h = new THREE.Group();
      h.position.y = 0.55;
      stand.add(h);
      kids.slice(i * 3, i * 3 + 3).forEach((k) => {
        k.position.y -= 0.55;
        h.add(k);
      });
      return h;
    });
  // a racket for the right hand
  const arm = av.group.getObjectByName('arm-right'),
    hand = av.group.getObjectByName('arm-right-hand'),
    racket = new THREE.Group();
  {
    const m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }),
      add = (g, c, y, sy = 1) => {
        const o = new THREE.Mesh(g, m(c));
        o.position.y = y;
        o.scale.y = sy;
        o.castShadow = true;
        racket.add(o);
        return o;
      };
    add(new THREE.CylinderGeometry(0.045, 0.05, 0.5, 14), '#F3F6FB', 0.2);
    add(new THREE.TorusGeometry(0.3, 0.035, 12, 44), '#5B5BD6', 0.82, 1.22);
    const st = new THREE.MeshBasicMaterial({ color: '#E9EEF7' });
    for (let i = -3; i <= 3; i++) {
      const w = Math.sqrt(1 - (i / 4) ** 2) * 0.58,
        a = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, w * 1.2, 4), st),
        b = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, w, 4), st);
      a.position.set(i * 0.073, 0.82, 0);
      b.rotation.z = Math.PI / 2;
      b.position.set(0, 0.82 + i * 0.09, 0);
      racket.add(a, b);
    }
    arm.add(racket);
  }
  const L0 = [-0.66, 0.62, 0.08],
    R0 = [0.66, 0.62, 0.08],
    s = Math.sin;
  // Every act returns where the hands, head and body want to be at time t (seconds since it began)
  const ACTS = {
    idle: (t) => ({ l: [-0.66, 0.62 + s(t * 1.9) * 0.015, 0.08], r: [0.66, 0.62 + s(t * 1.9) * 0.015, 0.08], tilt: s(t * 0.8) * 2 }),
    wave: (t) => {
      const a = 0.5 + s(t * 9) * 0.36;
      return { l: L0, r: [0.5 + s(a) * 0.86, 1.13 + Math.cos(a) * 0.86, 0.14], tilt: -6 + s(t * 4.5) * 2 };
    },
    happy: (t) => ({
      l: [-0.95, 1.6 + s(t * 12) * 0.12, 0.18],
      r: [0.95, 1.6 + s(t * 12) * 0.12, 0.18],
      tilt: s(t * 6) * 5,
      face: 'happy',
      lift: Math.abs(s(t * 6)) * 0.3,
    }),
    thinking: (t) => ({ l: [-0.3, 0.86, 0.42], r: [0.2, 1.48 + s(t * 3) * 0.02, 0.62], tilt: 9 + s(t * 1.5) * 3, still: 1 }),
    music: (t) => ({
      l: [-0.62, 0.74 + s(t * 7) * 0.05, 0.3],
      r: [0.62, 0.74 - s(t * 7) * 0.05, 0.3],
      tilt: s(t * 3.5) * 10,
      nod: Math.abs(s(t * 3.5)) * 6,
      face: 'happy',
      lift: Math.abs(s(t * 3.5)) * 0.04,
      preset: 'music',
    }),
    coffee: (t) => {
      const c = t % 4.2,
        sip = c > 1.2 && c < 2.7 ? s(((c - 1.2) / 1.5) * Math.PI) : 0;
      return {
        l: L0,
        r: [0.3 - sip * 0.16, 0.98 + sip * 0.52, 0.55 + sip * 0.18],
        nod: -sip * 9,
        face: c > 2.7 ? 'happy' : 'main',
        cupTilt: sip * 0.75,
        preset: 'coffee',
        still: sip,
      };
    },
    lost: (t) => ({
      l: [-0.78, 0.95 + s(t * 8) * 0.05, 0.45],
      r: [0.95, 1.25 + s(t * 8) * 0.05, 0.3],
      tilt: s(t * 7) * 7,
      face: 'shock',
      preset: 'lost',
      side: -0.2,
    }),
    working: (t) => ({
      l: [-0.22, 0.98 + Math.max(0, s(t * 17)) * 0.05, 0.62],
      r: [0.22, 0.98 + Math.max(0, s(t * 17 + 2)) * 0.05, 0.62],
      nod: 9,
      preset: 'working',
      still: 0.7,
    }),
    swing: (t) => {
      const k = clamp(t / 0.42, 0, 1),
        e = k * k * (3 - 2 * k);
      return {
        l: [-0.8, 0.95, 0.35],
        r: [0.92 + s(k * Math.PI) * 0.12, 0.72 + e * 0.8, -0.42 + e * 0.85],
        yaw: 0.6 - e * 0.95,
        tilt: -4,
        racket: 1,
        face: t > 0.4 ? 'happy' : 'main',
        lift: s(k * Math.PI) * 0.14,
        fast: 1,
      };
    },
    held: (t) => ({
      l: [-1.0, 1.55 + s(t * 15) * 0.16, 0.1],
      r: [1.0, 1.55 - s(t * 15) * 0.16, 0.1],
      tilt: s(t * 9) * 9,
      face: 'shock',
      kick: 1,
    }),
  };
  let dead = false;
  const views = [],
    mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  let run = false,
    last = 0,
    drawn = 0,
    level = 0,
    cap = 1.5,
    ready = false,
    seenF = 0,
    slowF = 0,
    cost = 0;
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    },
    { passive: true },
  );
  const wake = () => {
    if (ready && !run && views.some((v) => v.on)) {
      run = true;
      last = 0;
      requestAnimationFrame(frame);
    }
  };
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => {
        const v = views.find((v) => v.c === e.target);
        if (v) {
          v.on = e.isIntersecting;
          if (v.on && v.seen) v.seen();
        }
      });
      wake();
    },
    { rootMargin: '40px' },
  );
  function draw(v, dt, now) {
    const box = v.c.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(devicePixelRatio || 1, cap),
      w = Math.round(v.w * dpr),
      h = Math.round(v.h * dpr);
    if (v.c.width !== w || v.c.height !== h) {
      v.c.width = w;
      v.c.height = h;
    }
    // walking wins over everything while he is actually moving
    const step = v.phase - v.was;
    v.was = v.phase;
    v.speed += (clamp(step / dt / 9, -1, 1) - v.speed) * (1 - Math.exp(-dt * 9));
    const go = Math.min(1, Math.abs(v.speed) * 1.6);
    const name = v.until > now ? v.act : v.base;
    if (name !== v.name) {
      v.name = name;
      v.t0 = now;
      v.pop = 1;
    }
    const walking = go > 0.12,
      march = name === 'march',
      a = walking || march ? { l: L0, r: R0 } : ACTS[name]((now - v.t0) / 1000),
      stride = march ? 1 : go;
    const ph = march ? now / 105 : v.phase,
      sw = s(ph) * stride;
    let l = a.l,
      r = a.r;
    if (walking || march) {
      l = [-0.64, 0.66, 0.08 + sw * 0.42];
      r = [0.64, 0.66, 0.08 - sw * 0.42];
    }
    const free = 1 - (a.still || 0) * 0.8,
      dx = clamp((mouse.x - box.left - box.width / 2) / 520, -1, 1),
      dy = clamp((mouse.y - box.top - box.height * 0.35) / 520, -1, 1);
    const want = [
      ...l,
      ...r,
      a.tilt || 0,
      walking ? 0 : dx * 30 * free,
      (a.nod || 0) + (walking ? 0 : dy * 16 * free),
      (a.lift || 0) + Math.abs(sw) * 0.05,
      (walking ? Math.sign(v.speed) * 0.72 : march ? 0.75 : (a.yaw ?? v.yaw)) + v.spin,
      a.side || 0,
    ];
    const f = 1 - Math.exp(-dt * (a.fast ? 30 : 13));
    v.p = v.p ? v.p.map((x, i) => x + (want[i] - x) * f) : want;
    const p = v.p;
    if (!v.drag) v.spin += (0 - v.spin) * (1 - Math.exp(-dt * 3));
    v.pop *= Math.exp(-dt * 9);
    v.blink = now > v.next ? 1 : 0;
    if (now > v.next + 130) v.next = now + 2200 + Math.random() * 2600;
    const shown = walking || march ? 'neutral' : a.preset || 'neutral';
    av.set({
      pose: shown,
      blink: v.blink,
      lift: p[9],
      scale: 1 - v.pop * 0.09,
      steam: now / 1000,
      override: {
        lh: V(p[0], p[1], p[2]),
        rh: V(p[3], p[4], p[5]),
        tilt: p[6],
        turn: p[7],
        nod: p[8],
        face: (walking ? v.mood : a.face) || 'main',
        cupTilt: a.cupTilt,
      },
    });
    av.group.rotation.y = p[10];
    racket.visible = !!a.racket;
    racket.position.y = hand.position.y;
    const kick = a.kick ? s(now / 60) * 0.7 : 0;
    hips[0].rotation.x = -sw * 0.75 + kick;
    hips[1].rotation.x = sw * 0.75 - kick;
    const H = v.tall,
      dist = H / 2 / Math.tan(12 * rad);
    cam.aspect = w / h;
    cam.position.set(p[11], H / 2 - 0.1, dist);
    cam.lookAt(p[11], H / 2 - 0.1, 0);
    cam.updateProjectionMatrix();
    const cv = gl.domElement;
    if (cv.width < w || cv.height < h) gl.setSize(Math.max(cv.width, w), Math.max(cv.height, h), false);
    gl.setViewport(0, 0, w, h);
    gl.setScissor(0, 0, w, h);
    gl.setScissorTest(true);
    gl.render(scene, cam);
    const x = v.c.getContext('2d');
    x.clearRect(0, 0, w, h);
    x.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
    if (!v.live) {
      v.live = true;
      v.c.parentElement.classList.add('live');
    }
  }
  // Slow acts are drawn 30 times a second, fast ones on every frame. If the computer still can't keep up, drop quality, then stop.
  const fast = (v) =>
    v.drag || Math.abs(v.spin) > 0.02 || Math.abs(v.speed) > 0.04 || v.phase !== v.was || v.name === 'swing' || v.name === 'held';
  function guard(gap, ms) {
    if (gap < 250) {
      seenF++;
      if (gap > 42) slowF++;
      cost += ms;
    }
    if (seenF < 40) return;
    const bad = slowF / seenF > 0.3 || cost / seenF > 12;
    seenF = slowF = cost = 0;
    if (!bad) return;
    if (++level === 1) {
      cap = 1;
      key.castShadow = false;
      seenF = -8;
    } else {
      views.length = 0;
      io.disconnect();
      ready = false;
      dead = true;
      gl.dispose();
      gl.forceContextLoss();
      api.onslow?.();
    }
  }
  let prev = 0;
  function frame(now) {
    const on = views.filter((v) => v.on);
    if (!on.length) {
      run = false;
      prev = 0;
      return;
    }
    const gap = prev ? now - prev : 16;
    prev = now;
    let ms = 0;
    if (now - drawn > 30 || on.some(fast)) {
      const dt = clamp((now - last) / 1000 || 0.016, 0.004, 0.06),
        t0 = performance.now();
      last = drawn = now;
      for (const v of on) draw(v, dt, now);
      ms = performance.now() - t0;
    }
    guard(gap, ms);
    if (ready) requestAnimationFrame(frame);
    else run = false;
  }
  const api = {
    onslow: null,
    // Takes over a view that is showing pictures (see shared.js). The picture stays until the first 3D frame is drawn.
    add(holder, v) {
      if (dead) return;
      const c = holder.querySelector('canvas'),
        d = {
          c,
          until: 0,
          act: '',
          name: '',
          t0: 0,
          phase: 0,
          was: v.phase || 0,
          speed: 0,
          yaw: -0.18,
          spin: 0,
          pop: 0,
          next: performance.now() + 1800,
          blink: 0,
          tall: 3.9,
          on: false,
          w: 1,
          h: 1,
        };
      for (const k in d) if (v[k] === undefined || k === 'c' || k === 'on') v[k] = d[k];
      v.ro = new ResizeObserver(() => {
        v.w = c.clientWidth;
        v.h = c.clientHeight;
      });
      v.ro.observe(c);
      v.w = c.clientWidth;
      v.h = c.clientHeight;
      v.wake = wake;
      views.push(v);
      io.observe(c);
    },
    // Called when a page closes
    remove(v) {
      const i = views.indexOf(v);
      if (i >= 0) views.splice(i, 1);
      v.ro?.disconnect();
      if (v.c) io.unobserve(v.c);
    },
    // Compiles in the background, so the page never freezes
    start: async () => {
      cam.position.set(0, 1.85, 9);
      racket.visible = true;
      av.group.traverse((o) => {
        o.frustumCulled = false;
      });
      if (gl.compileAsync) await gl.compileAsync(scene, cam);
      ready = true;
      wake();
    },
  };
  return api;
}
