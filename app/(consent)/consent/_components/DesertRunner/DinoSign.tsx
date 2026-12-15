import styles from './DesertRunner.module.css';

// A separate SVG keeps the roadside lights animating even when the game loop is stopped.
const letters = [
  'M 11 40 V 16 H 26 L 32 22 V 34 L 26 40 Z M 18 34 H 23 L 25 32 V 24 L 23 22 H 18 Z',
  'M 36 16 H 54 V 22 H 48 V 34 H 54 V 40 H 36 V 34 H 42 V 22 H 36 Z',
  'M 59 40 V 16 H 66 L 74 29 V 16 H 81 V 40 H 74 L 66 27 V 40 Z',
  'M 86 35 V 21 L 91 16 H 104 L 109 21 V 35 L 104 40 H 91 Z M 93 33 H 102 V 23 H 93 Z',
];

const bulbs = ['#ff4565', '#ffc537', '#55eafe', '#ff96d5', '#79ff82'];

export default function DinoSign() {
  return (
    <div className={ styles.landmark }>
      <svg viewBox="0 0 120 54" role="img" aria-label="DINO Christmas sign">
        <defs>
          <clipPath id="dino-letters">
            { letters.map(path => <path key={ path } d={ path } clipRule="evenodd" />) }
          </clipPath>
        </defs>
        <path d="M 25 45 V 54 M 95 45 V 54" stroke="#44435c" strokeWidth="5" />
        <rect x="4" y="8" width="112" height="40" rx="5" fill="#092e32" stroke="#712041" strokeWidth="3" />
        <rect x="4" y="8" width="112" height="40" rx="5" fill="none" stroke="#ffdfa0" />
        { letters.map((path, i) => (
          <path key={ path } d={ path } fillRule="evenodd" fill={ i % 2 ? '#12ac76' : '#e72042' } stroke="#fff4d0" strokeWidth="1.5" />
        )) }
        <g clipPath="url(#dino-letters)">
          <path d="M 10 28 H 135" stroke="#fff" strokeOpacity=".25" strokeDasharray="3 6" strokeWidth="25" transform="skewX(-22) translate(8 0)" />
          <path className={ styles.shine } d="M 0 13 H 10 L -5 43 H -15 Z M 13 13 H 16 L 1 43 H -2 Z" fill="#fff" fillOpacity=".78" />
        </g>
        { [11, 44].map(y => (
          <g key={ y }>
            { Array.from({ length: 21 }, (_, i) => (
              <circle key={ i } className={ styles.bulb } cx={ 8 + i * 5.2 } cy={ y + (i % 2) } r="1.45" fill={ bulbs[i % bulbs.length] } />
            )) }
          </g>
        )) }
        <g transform="rotate(-16 16 14)">
          <path d="M 2 10 Q 11 -9 24 14 H 7 L 8 8 Z" fill="#f63146" stroke="#ae1637" />
          <path d="M 6 13 H 26 V 17 H 6 Z" fill="#fff9ed" />
          <circle cx="2.5" cy="10" r="3" fill="#fff9ed" />
        </g>
      </svg>
    </div>
  );
}
