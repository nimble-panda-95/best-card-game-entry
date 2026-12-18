// All artwork is drawn here as inline SVG: family shapes, card motifs,
// hanging lanterns and the stall keepers themselves. No image files.

const ICON_PATHS = {
  blade: 'M6 26 L24 4 L27 3 L26 7 L11 27 L7 29 Z M5 21 L10 26 L7 29 L3 25 Z',
  shield: 'M16 3 L27 7 V16 C27 23 22 27 16 29 C10 27 5 23 5 16 V7 Z',
  swirl: 'M16 4 a12 12 0 1 1 -8.5 20.5 a8.5 8.5 0 1 0 12 -12 a5 5 0 1 1 -7 7',
  lantern: 'M12 3 h8 M16 3 v3 M9 8 h14 M9 24 h14 M16 24 v3 M12 29 h8 M10 8 c-3 5 -3 11 0 16 M22 8 c3 5 3 11 0 16 M16 8 v16',
  flame: 'M16 3 C19 9 24 12 24 19 a8 8 0 1 1 -16 0 C8 13 12 10 13 6 C14 9 15 10 16 11 C15 8 15 5 16 3 Z',
  heart: 'M16 27 C6 19 4 13 7 8 C10 4 15 5 16 9 C17 5 22 4 25 8 C28 13 26 19 16 27 Z',
  arrow: 'M16 3 L26 15 H19 V29 H13 V15 H6 Z',
  energy: 'M16 3 C20 10 23 14 23 19 a7 7 0 1 1 -14 0 C9 14 12 10 16 3 Z',
  deck: 'M8 5 h13 a2 2 0 0 1 2 2 v18 H10 a2 2 0 0 1 -2 -2 Z M5 9 v16 a2 2 0 0 0 2 2 h1',
};

export function icon(name, size = 20, colour = 'currentColor') {
  const path = ICON_PATHS[name] || ICON_PATHS.swirl;
  const strokeOnly = name === 'swirl' || name === 'lantern' || name === 'deck';
  const paint = strokeOnly
    ? `fill="none" stroke="${colour}" stroke-width="2.4" stroke-linecap="round"`
    : `fill="${colour}"`;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><path d="${path}" ${paint}/></svg>`;
}

// A simple bold motif per card, drawn in the card's art window.
const MOTIFS = {
  fist: '<path d="M34 78 V46 a7 7 0 0 1 14 0 V34 a7 7 0 0 1 14 0 v6 a7 7 0 0 1 12 4 q6 4 4 14 q-2 20 -22 20 Z"/><path d="M50 20 q8 -12 4 -18 q10 8 6 18 q-2 8 -10 0" opacity=".85"/>',
  bamboo: '<rect x="42" y="14" width="13" height="64" rx="6"/><path d="M42 34 h13 M42 56 h13" stroke="#fff8" stroke-width="4"/><path d="M55 26 q18 -12 24 -4 q-14 10 -24 4 M42 46 q-18 -10 -24 -2 q14 9 24 2"/>',
  twigs: '<path d="M28 76 L58 30 M40 78 L66 40 M24 62 L52 34" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M62 22 q8 -12 4 -18 q10 8 6 18 q-2 8 -10 0" />',
  crane: '<path d="M18 58 Q44 30 84 22 L58 48 L82 62 L48 60 L34 76 L36 58 Z"/>',
  flask: '<path d="M44 14 h12 M47 14 v16 L34 62 a8 8 0 0 0 8 12 h16 a8 8 0 0 0 8 -12 L53 30 V14"/><path d="M38 54 h24 l5 10 a6 6 0 0 1 -6 8 H39 a6 6 0 0 1 -6 -8 Z" opacity=".55"/>',
  fan: '<path d="M50 78 L16 34 a44 44 0 0 1 68 0 Z"/><path d="M50 78 L30 30 M50 78 L50 24 M50 78 L70 30" stroke="#fff9" stroke-width="3" fill="none"/>',
  sparks: '<path d="M30 14 l5 16 16 5 -16 5 -5 16 -5 -16 -16 -5 16 -5 Z"/><path d="M70 44 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4 Z"/>',
  dragon: '<path d="M16 66 q26 -34 52 -30 q-8 8 -4 16 q14 -4 20 -16 q4 26 -18 36 q-28 12 -50 -6 Z"/><circle cx="70" cy="34" r="4" fill="#fff"/>',
  mallet: '<rect x="26" y="16" width="48" height="26" rx="7"/><rect x="45" y="40" width="10" height="40" rx="4" transform="rotate(14 50 60)"/>',
  skewer: '<path d="M26 78 L78 18" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="62" cy="34" r="11"/><circle cx="48" cy="48" r="11"/><circle cx="35" cy="62" r="10"/>',
  crackers: '<rect x="24" y="22" width="13" height="34" rx="5"/><rect x="44" y="16" width="13" height="34" rx="5"/><rect x="64" y="24" width="13" height="34" rx="5"/><path d="M30 22 q-4 -10 4 -14 M50 16 q0 -10 8 -12 M70 24 q4 -10 12 -10" stroke-width="4" fill="none" stroke-linecap="round"/>',
  kettle: '<path d="M28 44 a22 20 0 0 1 44 0 l4 22 a8 8 0 0 1 -8 10 H32 a8 8 0 0 1 -8 -10 Z"/><path d="M72 48 l14 -8 -4 16 Z M36 30 a14 10 0 0 1 28 0" fill="none" stroke-width="6"/>',
  mirror: '<circle cx="50" cy="40" r="26"/><circle cx="50" cy="40" r="17" opacity=".45"/><rect x="45" y="64" width="10" height="18" rx="4"/>',
  screen: '<rect x="18" y="16" width="64" height="58" rx="4"/><path d="M39 16 v58 M61 16 v58 M18 38 h64" stroke="#fff8" stroke-width="4" fill="none"/>',
  coals: '<circle cx="34" cy="62" r="14"/><circle cx="58" cy="66" r="16"/><circle cx="72" cy="52" r="11"/><path d="M48 44 q6 -14 0 -26 q14 12 10 26 q-3 10 -10 0" opacity=".8"/>',
  blaze: '<path d="M50 8 q16 22 26 34 a26 24 0 1 1 -52 0 q8 -14 16 -22 q2 10 8 14 q-4 -14 2 -26 Z"/>',
  smoke: '<circle cx="36" cy="58" r="16" opacity=".75"/><circle cx="58" cy="48" r="20" opacity=".55"/><circle cx="72" cy="64" r="13" opacity=".8"/>',
  chalk: '<path d="M26 74 L70 24" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M62 20 l14 2 -6 12 Z"/>',
  wind: '<path d="M14 36 h44 a10 10 0 1 0 -10 -12 M10 52 h58 a10 10 0 1 1 -10 12 M16 68 h30" stroke-width="7" fill="none" stroke-linecap="round"/>',
  hands: '<path d="M30 78 V44 a6 6 0 0 1 12 0 V34 a6 6 0 0 1 12 0 v10 a6 6 0 0 1 12 0 v18 q0 16 -18 16 Z"/>',
  flame: '<path d="M50 10 q14 20 22 30 a22 20 0 1 1 -44 0 q6 -12 14 -20 q2 8 6 12 q-2 -12 2 -22 Z"/>',
  ward: '<path d="M50 12 l30 10 v24 q0 22 -30 32 q-30 -10 -30 -32 V22 Z"/><path d="M50 30 v30 M38 42 h24" stroke="#fff9" stroke-width="5" fill="none"/>',
  festival: '<path d="M8 18 q42 18 84 0" stroke-width="4" fill="none"/><circle cx="26" cy="34" r="10"/><circle cx="50" cy="40" r="11"/><circle cx="74" cy="34" r="10"/><path d="M26 44 v10 M50 51 v10 M74 44 v10" stroke-width="4"/>',
  tea: '<path d="M22 44 h52 q0 26 -26 26 q-26 0 -26 -26 Z"/><path d="M74 48 q14 2 10 12 q-3 8 -14 6" fill="none" stroke-width="6"/><path d="M40 32 q4 -8 0 -14 M56 32 q4 -8 0 -14" stroke-width="5" fill="none" stroke-linecap="round"/>',
  heart: '<path d="M50 78 C24 60 18 44 28 32 C37 22 49 26 50 36 C51 26 63 22 72 32 C82 44 76 60 50 78 Z"/>',
  stone: '<path d="M30 20 h40 l-6 12 H36 Z M42 32 h16 v14 H42 Z M32 46 h36 l-8 14 H40 Z M44 60 h12 v16 H44 Z"/>',
  carp: '<path d="M14 50 q24 -26 52 -18 l20 -14 q-4 16 2 32 q-6 16 -2 32 l-20 -14 q-28 8 -52 -18 Z"/><circle cx="36" cy="44" r="4" fill="#fff"/>',
};

export function motif(name, colour) {
  const body = MOTIFS[name] || MOTIFS.flame;
  return `<svg class="motif" viewBox="0 0 100 90" aria-hidden="true"><g fill="${colour}" stroke="${colour}">${body}</g></svg>`;
}

// One hanging paper lantern with a soft glow, tinted per stall.
export function lantern(colour, size = 54, glyph = '') {
  return `<svg class="lantern" width="${size}" height="${size * 1.35}" viewBox="0 0 60 81" aria-hidden="true">
    <line x1="30" y1="0" x2="30" y2="10" stroke="#3a2c1c" stroke-width="2"/>
    <rect x="22" y="9" width="16" height="5" rx="2" fill="#5a4020"/>
    <ellipse cx="30" cy="38" rx="24" ry="25" fill="${colour}"/>
    <ellipse cx="30" cy="38" rx="24" ry="25" fill="url(#lanternGlow)"/>
    <path d="M12 24 q18 8 36 0 M8 38 h44 M12 52 q18 -8 36 0" stroke="#0003" stroke-width="2" fill="none"/>
    <text x="30" y="46" text-anchor="middle" font-size="17" font-weight="700" fill="#fff8e6">${glyph}</text>
    <rect x="22" y="62" width="16" height="5" rx="2" fill="#5a4020"/>
    <path d="M30 67 v9 M25 67 v7 M35 67 v7" stroke="#c93b2e" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

export function lanternDefs() {
  return `<svg width="0" height="0" style="position:absolute"><defs>
    <radialGradient id="lanternGlow" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="#fff6d8" stop-opacity=".95"/>
      <stop offset="55%" stop-color="#ffd98a" stop-opacity=".35"/>
      <stop offset="100%" stop-color="#ff9d3c" stop-opacity="0"/>
    </radialGradient>
  </defs></svg>`;
}

// A stall keeper portrait: robe, face, hat and prop, tinted per enemy.
export function keeper(enemy) {
  const c = enemy.hue;
  const hats = {
    bun: '<circle cx="100" cy="26" r="13" fill="#4a3428"/><path d="M66 52 a34 30 0 0 1 68 0 Z" fill="#4a3428"/>',
    cap: '<path d="M64 50 a36 30 0 0 1 72 0 Z" fill="#39513c"/><rect x="60" y="48" width="80" height="8" rx="4" fill="#2c4030"/>',
    twins: '<circle cx="66" cy="34" r="14" fill="#33304a"/><circle cx="134" cy="34" r="14" fill="#33304a"/><path d="M66 54 a34 30 0 0 1 68 0 Z" fill="#33304a"/>',
    band: '<path d="M64 52 a36 32 0 0 1 72 0 Z" fill="#2e2a26"/><rect x="62" y="42" width="76" height="13" rx="6" fill="#c93b2e"/><path d="M138 48 q16 4 14 20" stroke="#c93b2e" stroke-width="7" fill="none" stroke-linecap="round"/>',
    crown: '<path d="M66 48 l6 -26 14 16 14 -24 14 24 14 -16 6 26 Z" fill="#e9b949"/><circle cx="100" cy="34" r="6" fill="#c93b2e"/>',
  };
  const props = {
    steamer: '<ellipse cx="152" cy="150" rx="34" ry="12" fill="#c9a06a"/><rect x="118" y="150" width="68" height="20" rx="6" fill="#b98d54"/><ellipse cx="152" cy="132" rx="30" ry="10" fill="#d8b47e"/><path d="M138 118 q4 -8 0 -14 M154 118 q4 -8 0 -14" stroke="#fff9" stroke-width="4" fill="none" stroke-linecap="round"/>',
    teapot: '<path d="M128 142 a24 20 0 0 1 48 0 l3 18 a8 8 0 0 1 -8 9 h-38 a8 8 0 0 1 -8 -9 Z" fill="#5d7d63"/><path d="M176 146 l18 -10 -5 18 Z" fill="#5d7d63"/><path d="M140 128 a12 9 0 0 1 24 0" stroke="#46614c" stroke-width="6" fill="none"/>',
    kite: '<path d="M158 92 l26 30 -26 34 -26 -34 Z" fill="#d86a8a"/><path d="M158 92 v64 M132 122 h52" stroke="#fff8" stroke-width="3"/><path d="M158 156 q-8 18 4 30" stroke="#e9e2d0" stroke-width="3" fill="none"/>',
    wok: '<path d="M112 140 a42 30 0 0 0 84 0 Z" fill="#3a3a40"/><rect x="188" y="132" width="30" height="8" rx="4" fill="#2c2c30"/><path d="M136 128 q6 -12 0 -22 M158 128 q6 -12 0 -22" stroke="#ffb37a" stroke-width="5" fill="none" stroke-linecap="round"/>',
    lantern: '<line x1="164" y1="86" x2="164" y2="104" stroke="#5a4020" stroke-width="4"/><ellipse cx="164" cy="132" rx="27" ry="29" fill="#e9b949"/><ellipse cx="164" cy="132" rx="27" ry="29" fill="url(#lanternGlow)"/><path d="M164 162 v14" stroke="#c93b2e" stroke-width="4" stroke-linecap="round"/>',
  };
  return `<svg class="keeper" viewBox="0 0 220 210" aria-hidden="true">
    <ellipse cx="104" cy="200" rx="72" ry="10" fill="#0006"/>
    <path d="M52 206 q4 -78 30 -104 h44 q26 26 30 104 Z" fill="${c}"/>
    <path d="M82 102 l22 34 22 -34 l-8 -6 h-28 Z" fill="#fff3dd"/>
    <path d="M52 206 q4 -78 30 -104 l10 6 q-22 30 -26 98 Z" fill="#0002"/>
    <circle cx="100" cy="66" r="34" fill="#f2c79b"/>
    ${hats[enemy.hat] || ''}
    <circle cx="87" cy="66" r="4" fill="#2c2118"/><circle cx="113" cy="66" r="4" fill="#2c2118"/>
    <path d="M80 56 q7 -5 14 -1 M106 55 q7 -4 14 1" stroke="#2c2118" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M90 84 q10 7 20 0" stroke="#8a4b2d" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <circle cx="74" cy="78" r="6" fill="#e89a7a88"/><circle cx="126" cy="78" r="6" fill="#e89a7a88"/>
    ${props[enemy.prop] || ''}
  </svg>`;
}

// The player: a young lantern duelist with a fan of cards.
export function duelist() {
  return `<svg class="keeper" viewBox="0 0 220 210" aria-hidden="true">
    <ellipse cx="104" cy="200" rx="72" ry="10" fill="#0006"/>
    <path d="M52 206 q4 -78 30 -104 h44 q26 26 30 104 Z" fill="#31567d"/>
    <path d="M82 102 l22 34 22 -34 l-8 -6 h-28 Z" fill="#f6ead2"/>
    <path d="M52 206 q4 -78 30 -104 l10 6 q-22 30 -26 98 Z" fill="#0002"/>
    <circle cx="100" cy="66" r="34" fill="#f2c79b"/>
    <path d="M64 58 a36 34 0 0 1 72 0 l0 -6 a36 30 0 0 0 -72 0 Z" fill="#26222e"/>
    <circle cx="100" cy="26" r="10" fill="#26222e"/>
    <path d="M100 16 v-8" stroke="#d99a26" stroke-width="4" stroke-linecap="round"/>
    <circle cx="87" cy="66" r="4" fill="#2c2118"/><circle cx="113" cy="66" r="4" fill="#2c2118"/>
    <path d="M80 56 q7 -5 14 -1 M106 55 q7 -4 14 1" stroke="#2c2118" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M91 83 q9 6 18 0" stroke="#8a4b2d" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-18 160 150)"><rect x="140" y="112" width="40" height="58" rx="6" fill="#c93b2e" stroke="#f6ead2" stroke-width="3"/></g>
    <g transform="rotate(0 164 150)"><rect x="144" y="106" width="40" height="58" rx="6" fill="#1f7a8c" stroke="#f6ead2" stroke-width="3"/></g>
    <g transform="rotate(18 168 150)"><rect x="148" y="112" width="40" height="58" rx="6" fill="#d99a26" stroke="#f6ead2" stroke-width="3"/></g>
  </svg>`;
}

// Card back pattern for the foe's hand and the draw pile.
export function cardBack() {
  return `<svg class="cardback-art" viewBox="0 0 100 140" aria-hidden="true">
    <rect x="4" y="4" width="92" height="132" rx="10" fill="#4a2350"/>
    <rect x="11" y="11" width="78" height="118" rx="7" fill="none" stroke="#d99a26" stroke-width="2.4"/>
    <ellipse cx="50" cy="66" rx="24" ry="27" fill="#d99a26"/>
    <ellipse cx="50" cy="66" rx="24" ry="27" fill="url(#lanternGlow)"/>
    <path d="M32 52 q18 8 36 0 M27 66 h46 M32 80 q18 -8 36 0" stroke="#7a4d08" stroke-width="2.2" fill="none"/>
    <path d="M50 93 v14 M43 93 v10 M57 93 v10" stroke="#c93b2e" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
