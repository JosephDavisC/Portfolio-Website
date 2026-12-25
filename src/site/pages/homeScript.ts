import { addJoe, pokeJoe, type Pose } from '../joe';
import { afterLoad, isCalm, type Scope } from '../scope';
import { track } from '@/lib/track';

export function runHome(scope: Scope, page: HTMLDivElement) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => page.querySelector<T>('#' + id)!;
  const calm = isCalm();
  const { on, wait, frame } = {
    on: scope.on.bind(scope),
    wait: scope.wait.bind(scope),
    frame: scope.frame.bind(scope),
  };
  const joe = {
    hero: addJoe(scope, $('heroj'), { base: 'wave', yaw: 0.2, tall: 3.7 }),
    walk: addJoe(scope, $('walker'), { base: 'wave', yaw: 0.25, tall: 3.75 }),
    two: addJoe(scope, $('joe2'), { base: 'music' }),
    pile: addJoe(scope, $('pilejoe').firstElementChild as HTMLElement, { base: 'idle', yaw: 0.25 }),
    big: addJoe(scope, $('bigjoe'), { yaw: -0.2, tall: 3.8, seen: (v) => v.play('wave', 4200) }),
  };
  pokeJoe(scope, $('heroj'), joe.hero, ['happy', 'music', 'coffee']);
  pokeJoe(scope, $('joe2'), joe.two, ['lost', 'happy', 'thinking']);
  pokeJoe(scope, $('bigjoe'), joe.big, ['happy', 'coffee', 'music', 'working', 'lost', 'wave']);
  scope.every(() => {
    if (joe.big.near && !document.hidden && joe.big.until < performance.now()) joe.big.play('wave', 2400);
  }, 9000);

  heroPhotos();
  panels();
  letters();
  journey();
  pile();
  roles();

  /* Each phrase shows its photo. It plays once by itself, then waits for you. */
  function heroPhotos() {
    const figures = [...$('stage').children] as HTMLElement[];
    const phrases = [...page.querySelectorAll<HTMLElement>('.ph')];
    const poses: Pose[] = ['wave', 'march', 'happy', 'thinking', 'working'];
    const clip = $<HTMLVideoElement>('clip');
    const card = $('card');
    let current = 0;
    let timers: number[] = [];
    let cardTimer = 0;
    const play = () => clip.play().catch(() => {});
    const press = (i: number) => phrases.forEach((p) => p.setAttribute('aria-pressed', String(Number(p.dataset.s) === i)));
    function show(i: number) {
      joe.hero.base = poses[i];
      press(i);
      if (i === current) return;
      figures.forEach((f) => f.classList.remove('was'));
      figures[current].classList.replace('on', 'was');
      figures[i].classList.remove('was');
      void figures[i].offsetWidth;
      figures[i].classList.add('on');
      current = i;
      clearTimeout(cardTimer);
      clip.pause();
      if (i !== 4) return;
      if (calm) return void card.classList.add('up');
      // The name first, then the app
      card.classList.add('reset');
      card.classList.remove('up');
      void card.offsetWidth;
      card.classList.remove('reset');
      clip.currentTime = 0;
      cardTimer = wait(() => {
        card.classList.add('up');
        if (current === 4) play();
      }, 1700);
    }
    const stop = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    phrases.forEach((p) => {
      const go = () => {
        stop();
        show(Number(p.dataset.s));
      };
      on(p, 'pointerenter', go);
      on(p, 'focus', go);
      on(p, 'click', go);
    });
    press(0);
    if (!calm) timers = [1, 2, 3, 4, 0].map((s, i) => wait(() => show(s), 2200 + i * 2100 + (i > 3 ? 3400 : 0)));
    scope.watch($('stage'), ([e]) => {
      if (!e.isIntersecting) {
        stop();
        clip.pause();
      } else if (current === 4 && !calm && card.classList.contains('up')) play();
    });
    // The other photos load after the page is ready
    afterLoad(scope, () => {
      page.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((img) => (img.src = img.dataset.src!));
      clip.poster = clip.dataset.poster!;
    });
  }

  /* Panels open only when the mouse really moves, never because the page scrolled under it */
  function panels() {
    let lastScroll = -1000;
    on(window, 'scroll', () => (lastScroll = performance.now()), { passive: true });
    const all = [...page.querySelectorAll<HTMLElement>('.panel')];
    const open = (p: HTMLElement) => all.forEach((x) => x.classList.toggle('on', x === p));
    all.forEach((p) => {
      const button = p.querySelector('button')!;
      on(button, 'click', () => open(p));
      on(button, 'focus', () => open(p));
      let timer = 0;
      on(p, 'pointermove', (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || timer || p.classList.contains('on')) return;
        if (!(e.movementX || e.movementY) || performance.now() - lastScroll < 200) return;
        timer = wait(() => {
          timer = 0;
          open(p);
        }, 25);
      });
      on(p, 'pointerleave', () => {
        clearTimeout(timer);
        timer = 0;
      });
    });
  }

  /* Breakable letters: pushed by the pointer, pulled home by a spring */
  function letters() {
    const toy = $('toy');
    const all = [...toy.querySelectorAll<HTMLElement>('.ln>span')].map((el) => ({
      el,
      x: 0,
      y: 0,
      r: 0,
      vx: 0,
      vy: 0,
      vr: 0,
      homeX: 0,
      homeY: 0,
    }));
    let origin = [0, 0];
    let pointer: [number, number] | null = null;
    let running = false;
    let hits = 0;
    let loose = 0;
    const measure = () => {
      all.forEach((o) => {
        o.homeX = o.el.offsetLeft + o.el.offsetWidth / 2;
        o.homeY = o.el.offsetTop + o.el.offsetHeight / 2;
      });
      origin = [toy.offsetLeft, toy.offsetTop];
    };
    function step() {
      let moving = false;
      loose = Math.max(0, loose - 1);
      const pull = loose ? 0 : 0.055;
      const drag = loose ? 0.985 : 0.86;
      for (const o of all) {
        if (pointer) {
          const dx = o.homeX + o.x - pointer[0];
          const dy = o.homeY + o.y - pointer[1];
          const far = Math.hypot(dx, dy) || 1;
          if (far < 130) {
            const push = (1 - far / 130) * 9;
            o.vx += (dx / far) * push;
            o.vy += (dy / far) * push;
            o.vr += (dx / far) * push * 0.35;
          }
        }
        if (loose) o.vy += 0.5;
        o.vx = (o.vx - o.x * pull) * drag;
        o.vy = (o.vy - o.y * pull) * drag;
        o.vr = (o.vr - o.r * pull) * drag;
        o.x += o.vx;
        o.y += o.vy;
        o.r += o.vr;
        if (Math.abs(o.x) + Math.abs(o.y) + Math.abs(o.r) + Math.abs(o.vx) + Math.abs(o.vy) > 0.15) moving = true;
        else o.x = o.y = o.r = 0;
        o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`;
      }
      if (moving || pointer || loose) frame(step);
      else running = false;
    }
    const kick = () => {
      if (running || calm) return;
      running = true;
      measure();
      frame(step);
    };
    on(toy, 'pointermove', (e: PointerEvent) => {
      const box = toy.getBoundingClientRect();
      pointer = [e.clientX - box.left + origin[0], e.clientY - box.top + origin[1]];
      kick();
    });
    on(toy, 'pointerleave', () => (pointer = null));
    let cheer = 0;
    on($('smash'), 'click', () => {
      hits++;
      joe.two.play('lost', 2300);
      clearTimeout(cheer);
      cheer = wait(() => joe.two.play('happy', 1300), 2300);
      $('count').textContent = hits === 1 ? 'Survived 1 hit. Try again.' : `Survived ${hits} hits. Still standing.`;
      if (calm) return;
      loose = 34;
      all.forEach((o) => {
        o.vx += (Math.random() - 0.5) * 34;
        o.vy += -Math.random() * 17;
        o.vr += (Math.random() - 0.5) * 24;
      });
      kick();
    });
  }

  /* The belief lights up word by word, and the journey slides sideways, both tied to the scroll.
     Sizes are measured once and on resize. While you scroll, the page reads one number and eases toward it. */
  function journey() {
    const belief = $('lit');
    const words = [...belief.children];
    const trip = $('story2');
    const strip = $('track');
    const walker = $('walker');
    const wide = matchMedia('(min-width:861px) and (min-height:560px)');
    const moods: Pose[] = ['wave', 'lost', 'wave', 'working', 'happy', 'happy', 'wave'];
    let stops = [0];
    let walkerWidth = 110;
    let distance = 0;
    let height = 1;
    let width = 1;
    let gap = 20;
    let now = 0;
    let goal = 0;
    let last = 0;
    let going = false;
    let lit = -1;
    let first = true;
    if (calm) {
      trip.style.height = 'auto';
      strip.style.cssText = 'flex-wrap:wrap;width:auto';
      (trip.firstElementChild as HTMLElement).style.cssText = 'position:static;height:auto;padding-block:40px 104px';
    }
    function measure() {
      width = document.documentElement.clientWidth;
      height = innerHeight;
      gap = parseFloat(getComputedStyle(strip).paddingLeft);
      if (!calm && wide.matches) {
        distance = Math.max(0, strip.offsetWidth - width);
        trip.style.height = `${height + distance * 0.85}px`;
      } else {
        distance = 0;
        if (!calm) {
          trip.style.height = '';
          strip.style.transform = '';
        }
      }
      walkerWidth = walker.offsetWidth;
      const span = wide.matches ? distance : strip.scrollWidth - strip.clientWidth || 1;
      stops = ([...strip.children] as HTMLElement[]).map((f) =>
        Math.min(1, Math.max(0, (f.offsetLeft + f.offsetWidth / 2 - width / 2) / span)),
      );
      aim();
      // Only the first time. Later a photo may finish loading mid-scroll, and jumping to the goal would show as a stutter.
      if (first || calm) now = goal;
      first = false;
      paint();
      if (now !== goal) wake();
    }
    function paint() {
      if (calm) return;
      if (wide.matches) strip.style.transform = `translate3d(${-now * distance}px,0,0)`;
      $('roadfill').style.transform = `scaleX(${now})`;
      walker.style.transform = `translate3d(${gap * 0.4 + now * (width - gap * 0.8 - walkerWidth)}px,0,0)`;
      joe.walk.phase = (now * (wide.matches ? distance * 0.75 : width * 2.2)) / 26;
      let near = 0;
      stops.forEach((s, i) => {
        if (Math.abs(s - now) < Math.abs(stops[near] - now)) near = i;
      });
      joe.walk.base = moods[near];
      joe.walk.mood = near === 1 ? 'shock' : near > 3 ? 'happy' : 'main';
    }
    function aim() {
      const box = belief.getBoundingClientRect();
      const t = (height * 0.86 - box.top) / (box.height + height * 0.34);
      const n = calm ? words.length : Math.max(0, Math.min(words.length, Math.ceil(t * words.length)));
      if (n !== lit) {
        lit = n;
        words.forEach((w, i) => w.classList.toggle('on', i < n));
      }
      goal = wide.matches
        ? distance && -trip.getBoundingClientRect().top / (distance * 0.85)
        : strip.scrollLeft / (strip.scrollWidth - strip.clientWidth || 1);
      goal = Math.min(1, Math.max(0, goal));
    }
    function glide(ms: number) {
      const dt = Math.min(50, ms - last || 16);
      last = ms;
      aim();
      now += (goal - now) * (1 - Math.exp(-dt / 85));
      if (Math.abs(goal - now) < 0.0002) now = goal;
      paint();
      if (now !== goal) frame(glide);
      else going = false;
    }
    const wake = () => {
      if (going) return;
      going = true;
      last = 0;
      frame(glide);
    };
    on(window, 'scroll', wake, { passive: true });
    on(strip, 'scroll', wake, { passive: true });
    on(window, 'resize', measure);
    const sizes = new ResizeObserver(measure);
    sizes.observe(strip);
    scope.onEnd(() => sizes.disconnect());
    afterLoad(scope, measure);
    measure();
  }

  /* Photos can be thrown: they glide, slow down and bounce off the edges of the pile */
  function pile() {
    const box = $('pile');
    const tell = (text: string) => ($('say').textContent = text);
    let top = 10;
    let cups = 0;

    box.querySelectorAll<HTMLElement>('figure').forEach((f) => {
      const isJoe = f.id === 'pilejoe';
      let [startX, startY, dx, dy, vx, vy, far, lastTime, flying] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      let held = false;
      let edge = { left: 0, right: 0, top: 0, bottom: 0 };
      const put = () => {
        f.style.setProperty('--dx', dx + 'px');
        f.style.setProperty('--dy', dy + 'px');
      };
      const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
      const findEdges = () => {
        edge = {
          left: -f.offsetLeft - f.offsetWidth * 0.3,
          right: box.clientWidth - f.offsetLeft - f.offsetWidth * 0.7,
          top: -f.offsetTop - f.offsetHeight * 0.3,
          bottom: box.clientHeight - f.offsetTop - f.offsetHeight * 0.75,
        };
      };
      const fly = () => {
        vx *= 0.94;
        vy *= 0.94;
        dx += vx;
        dy += vy;
        if (dx < edge.left || dx > edge.right) {
          dx = clamp(dx, edge.left, edge.right);
          vx *= -0.55;
        }
        if (dy < edge.top || dy > edge.bottom) {
          dy = clamp(dy, edge.top, edge.bottom);
          vy *= -0.55;
        }
        put();
        if (Math.hypot(vx, vy) > 0.25) flying = frame(fly);
        else f.classList.remove('fly');
      };
      on(f, 'pointerdown', (e: PointerEvent) => {
        held = true;
        far = 0;
        cancelAnimationFrame(flying);
        f.setPointerCapture(e.pointerId);
        startX = e.clientX - dx;
        startY = e.clientY - dy;
        vx = vy = 0;
        lastTime = e.timeStamp;
        f.style.zIndex = String(++top);
        f.classList.add('held');
        if (isJoe) joe.pile.base = 'held';
      });
      on(f, 'pointermove', (e: PointerEvent) => {
        if (!held) return;
        const nextX = e.clientX - startX;
        const nextY = e.clientY - startY;
        const k = 16 / Math.max(4, e.timeStamp - lastTime);
        lastTime = e.timeStamp;
        vx = vx * 0.5 + (nextX - dx) * k * 0.5;
        vy = vy * 0.5 + (nextY - dy) * k * 0.5;
        far += Math.abs(nextX - dx) + Math.abs(nextY - dy);
        dx = nextX;
        dy = nextY;
        put();
      });
      const drop = (e: PointerEvent) => {
        if (!held) return;
        held = false;
        f.classList.remove('held');
        if (isJoe) {
          joe.pile.base = 'idle';
          joe.pile.play('happy', 1300);
        }
        if (e.type === 'pointerup' && far < 8) return act(f);
        if (e.timeStamp - lastTime > 90) vx = vy = 0;
        const speed = Math.hypot(vx, vy);
        const slow = speed > 42 ? 42 / speed : 1;
        vx *= slow;
        vy *= slow;
        findEdges();
        if (calm) {
          dx = clamp(dx, edge.left, edge.right);
          dy = clamp(dy, edge.top, edge.bottom);
          put();
        } else {
          f.classList.add('fly');
          fly();
        }
      };
      on(f, 'pointerup', drop);
      on(f, 'pointercancel', drop);
      on(f, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        act(f);
      });
      // Screen readers and voice control send only a click
      on(f, 'click', (e: MouseEvent) => e.detail === 0 && act(f));
    });

    // Tap a photo and something happens
    function act(f: HTMLElement) {
      const what = f.dataset.do;
      if (what === 'coffee') {
        cups++;
        tell(cups === 1 ? 'Latte or iced americano, please.' : `Cup number ${cups}.`);
        joe.pile.play('coffee', 4200);
      } else if (what === 'show') {
        const video = f.querySelector('video')!;
        const go = video.paused;
        f.classList.toggle('playing', go);
        if (!go) return video.pause();
        video.currentTime = 0;
        video.play().catch(() => {});
        video.onended = () => f.classList.remove('playing');
        tell('Joe Builds Things, episode 1.');
        joe.pile.play('working', 7900);
      } else if (what) {
        tell(what === 'tennis' ? 'Right-handed, one-handed backhand. Keep the ball up.' : 'Padel counts too. Keep the ball up.');
        joe.pile.play('swing', 900);
        serve(f);
      }
    }

    // The ball: hit it before it lands. Three bounces and the rally is over.
    const ball = $('ball');
    let rally: { x: number; y: number; vx: number; vy: number; hits: number; drops: number; turn: number; t: number } | null =
      null;
    let best = 0;
    function serve(f: HTMLElement) {
      if (calm) return;
      const a = box.getBoundingClientRect();
      const b = f.getBoundingClientRect();
      const fresh = !rally;
      rally = {
        x: b.left + b.width / 2 - a.left,
        y: b.top + b.height / 2 - a.top,
        vx: (Math.random() - 0.5) * 260,
        vy: -760,
        hits: 0,
        drops: 0,
        turn: 0,
        t: 0,
      };
      ball.classList.add('on');
      if (fresh) frame(roll);
    }
    function roll(ms: number) {
      const r = rally;
      if (!r) return;
      const dt = Math.min(0.03, (ms - (r.t || ms)) / 1000);
      r.t = ms;
      const right = box.clientWidth - 27;
      const floor = box.clientHeight - 27;
      r.vy += 1250 * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.turn += r.vx * dt * 1.6;
      if (r.x < 27 || r.x > right) {
        r.x = Math.min(right, Math.max(27, r.x));
        r.vx *= -0.8;
      }
      if (r.y > floor) {
        r.y = floor;
        r.vy *= -0.62;
        r.vx *= 0.8;
        if (++r.drops >= 3) {
          best = Math.max(best, r.hits);
          tell(
            r.hits
              ? `${r.hits} in a row.${r.hits === best && r.hits > 2 ? ' New best.' : ''} Tap the court to go again.`
              : 'Click the ball before it lands. Tap the court to go again.',
          );
          if (r.hits >= 5) track('tennis-rally', { hits: String(r.hits) });
          joe.pile.play(r.hits > 2 ? 'happy' : 'thinking', 1800);
          rally = null;
          ball.classList.remove('on');
          return;
        }
      }
      ball.style.transform = `translate3d(${r.x}px,${r.y}px,0) rotate(${r.turn}deg)`;
      frame(roll);
    }
    const hit = (vy: number) => {
      rally!.vy = vy;
      rally!.drops = 0;
      rally!.hits++;
      tell(`${rally!.hits} in a row.`);
      if (rally!.hits === 5) dispatchEvent(new Event('tennis-rally')); // rains tennis balls, see EasterEggs
      joe.pile.play('swing', 800);
    };
    on(ball, 'pointerdown', (e: PointerEvent) => {
      if (!rally) return;
      e.preventDefault();
      e.stopPropagation();
      rally.vx = (rally.x - (e.clientX - box.getBoundingClientRect().left)) * 9 + (Math.random() - 0.5) * 160;
      hit(-720 - Math.random() * 90);
    });
    // Keyboard
    on(ball, 'click', (e: MouseEvent) => e.detail === 0 && rally && hit(-760));

    const io = scope.watch(
      box,
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        box.classList.add('seen');
        wait(() => box.classList.add('ready'), 1500);
      },
      { threshold: 0.05 },
    );
  }

  /* Lines draw in, and a photo follows the mouse over a role */
  function roles() {
    const list = $('list');
    const peek = $<HTMLImageElement>('peek');
    const rows = [...list.querySelectorAll<HTMLElement>('li')];
    const photo = (row: HTMLElement) => `/images/site/${row.dataset.p}.webp`;
    const hovers = matchMedia('(hover: hover)').matches;
    const io = scope.watch(
      list,
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        list.classList.add('seen');
        if (hovers) rows.forEach((row) => (new Image().src = photo(row)));
      },
      { threshold: 0.35 },
    );
    let [x, y, toX, toY] = [0, 0, 0, 0];
    let peeking = false;
    const follow = () => {
      x += (toX - x) * 0.16;
      y += (toY - y) * 0.16;
      peek.style.transform = `translate(${x}px,${y}px) rotate(${Math.max(-7, Math.min(7, (toX - x) * 0.05))}deg)`;
      if (peeking || Math.abs(toX - x) > 1) frame(follow);
    };
    rows.forEach((row) =>
      on(row, 'pointerenter', (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const wide = row.dataset.p === 'cateroute-views';
        peek.src = photo(row);
        peek.style.width = wide ? '330px' : '';
        peek.style.height = wide ? '150px' : '';
        peek.style.opacity = '1';
        if (peeking) return;
        peeking = true;
        x = e.clientX + 30;
        y = e.clientY - 100;
        follow();
      }),
    );
    on(list, 'pointermove', (e: PointerEvent) => {
      toX = Math.min(innerWidth - peek.offsetWidth - 20, e.clientX + 30);
      toY = e.clientY - 100;
    });
    on(list, 'pointerleave', () => {
      peeking = false;
      peek.style.opacity = '0';
    });
    const copy = $('copy');
    on(copy, 'click', async () => {
      try {
        await navigator.clipboard.writeText('joseph@joechamdani.com');
        copy.textContent = 'Copied';
        joe.big.play('happy', 1800);
      } catch {
        copy.textContent = 'joseph@joechamdani.com';
      }
      wait(() => (copy.textContent = 'Copy my email'), 2000);
    });
  }
}
