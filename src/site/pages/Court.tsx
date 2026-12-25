import { Pic, Zoom } from '../parts';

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

export const Court = () => (
  <details className="court">
    <summary>My rackets and court photos</summary>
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
        <ul aria-label={`${s.sport} photos`}>
          {s.photos.map(([file, alt]) => (
            <li key={file}>
              <Zoom src={shot(file)} max={900} alt={alt} caption={alt} />
            </li>
          ))}
        </ul>
      </section>
    ))}
  </details>
);
