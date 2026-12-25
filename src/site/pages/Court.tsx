import { useRef, type MouseEvent } from 'react';
import { Pic, Zoom } from '../parts';
import { isCalm } from '../scope';
import { Strip } from '../Strip';

/* Rackets and court photos, closed until someone asks for them. Part of "Off the clock" on the home page. */

const shot = (name: string) => `/images/moments/Joseph_Chamdani_${name}.webp`;

const SPORTS: {
  sport: string;
  racket: string;
  picture: string;
  specs: [string, string][];
  photos: [file: string, alt: string][];
}[] = [
  {
    sport: 'Tennis',
    racket: 'Diadem Elevate V3 98',
    picture: '/images/rackets/diadem_elevate.webp',
    specs: [
      ['Weight', '309g, plus 4g of lead tape'],
      ['Lead tape', "1g at 3 o'clock, 1g at 9, 2g at the throat"],
      ['Mains', 'Luxilon 4G 125 at 47 lbs'],
      ['Crosses', 'Wilson NXT 17 at 45 lbs'],
      ['Grip size', '4 3/8'],
    ],
    photos: [
      ['Diadem_Forehand', 'Joseph hitting a forehand'],
      ['Diadem_Slice', 'Joseph hitting a slice'],
      ['Diadem_Slice_Follow_Through', 'Joseph following through on a slice'],
      ['Tennis', 'Joseph playing a forehand'],
      ['Tennis_4', 'Joseph hitting a backhand'],
      ['Tennis_2', 'Joseph playing another forehand'],
      ['Tennis_3', 'Joseph and Denzel on court'],
    ],
  },
  {
    sport: 'Padel',
    racket: 'Babolat Air Viper 2.6',
    picture: '/images/rackets/babolat_air_viper_2026.webp',
    specs: [
      ['Shape', 'Diamond, for power'],
      ['Surface', '3D Spin texture'],
      ['Core', 'X-EVA foam'],
      ['Balance', 'Head-heavy, made to attack'],
    ],
    photos: [
      ['Padel_Forehand', 'Joseph hitting a padel forehand'],
      ['Padel_Backhand', 'Joseph preparing a padel slice'],
      ['Padel_Follow_Through', 'Joseph following through on a padel backhand'],
    ],
  },
];

const EASE = 'cubic-bezier(.2,.8,.2,1)';

/** Each part arrives a little after the one before it */
const arrive = (parts: Iterable<Element>, from: string, wait: number, step: number) =>
  [...parts].forEach((el, i) =>
    el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], {
      duration: 520,
      delay: wait + Math.min(i, 6) * step,
      easing: EASE,
      fill: 'backwards',
    }),
  );

export function Court() {
  const box = useRef<HTMLDivElement>(null);
  const sliding = useRef<Animation | null>(null);

  /* Still a plain <details>, so it opens without this. This only adds the slide, and a second click turns it around. */
  const toggle = (e: MouseEvent<HTMLElement>) => {
    const fold = e.currentTarget.parentElement as HTMLDetailsElement;
    const body = box.current!;
    if (isCalm() || !body.animate) return;
    e.preventDefault();
    const opening = !fold.open || 'shut' in fold.dataset;
    const from = fold.open ? body.offsetHeight : 0;
    sliding.current?.cancel();
    fold.open = true;
    if (opening) delete fold.dataset.shut;
    else fold.dataset.shut = '';
    body.style.overflow = 'hidden';
    const slide = body.animate([{ height: `${from}px` }, { height: `${opening ? body.scrollHeight : 0}px` }], {
      duration: opening ? 520 : 340,
      easing: EASE,
    });
    sliding.current = slide;
    slide.onfinish = () => {
      body.style.overflow = '';
      if (opening) return;
      fold.open = false;
      delete fold.dataset.shut;
    };
    if (!opening || from) return;
    body.querySelectorAll('section').forEach((s, i) => {
      const wait = 60 + i * 110;
      arrive(s.querySelectorAll(':scope > img'), 'translateY(26px) rotate(-9deg)', wait, 0);
      arrive(s.querySelectorAll('h3, h3 + p, dl > div'), 'translateY(14px)', wait + 50, 35);
      arrive(s.querySelectorAll('li'), 'translateX(70px)', wait + 80, 60);
    });
  };

  return (
    <details className="court">
      <summary onClick={toggle}>My rackets and court photos</summary>
      <div ref={box}>
        {SPORTS.map((s) => (
          <section key={s.sport}>
            <Pic src={s.picture} max={700} alt={`${s.racket} racket`} />
            <div>
              <h3>{s.sport}</h3>
              <p>{s.racket}</p>
              <dl>
                {s.specs.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Strip label={`${s.sport} photos`}>
              {s.photos.map(([file, alt]) => (
                <li key={file}>
                  <Zoom src={shot(file)} max={900} alt={alt} caption={alt} />
                </li>
              ))}
            </Strip>
          </section>
        ))}
      </div>
    </details>
  );
}
