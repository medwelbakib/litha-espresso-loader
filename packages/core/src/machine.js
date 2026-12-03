/** Bas du verre (axe Y du viewBox SVG 0 0 200 240). */
export const GLASS_BOTTOM = 202;

/** Formes de verre disponibles. */
export const GLASSES = {
  short: { top: 162, topHalf: 21, bottomHalf: 16 },
  tall: { top: 138, topHalf: 27, bottomHalf: 21 }
};

/**
 * Boissons : forme du verre + couches de liquide (de bas en haut).
 * `color` est le nom d'une couleur du thème, ou une couleur CSS.
 * `portion` = part de la hauteur de remplissage (somme = 1).
 */
export const DRINKS = {
  espresso: { glass: 'short', crema: true, layers: [{ color: 'coffee', portion: 1 }] },
  lungo: { glass: 'tall', crema: true, layers: [{ color: 'coffee', portion: 1 }] },
  cappuccino: {
    glass: 'tall',
    layers: [
      { color: 'coffee', portion: 0.35 },
      { color: 'milk', portion: 0.38 },
      { color: 'foam', portion: 0.27 }
    ]
  },
  latte: {
    glass: 'tall',
    layers: [
      { color: 'milk', portion: 0.5 },
      { color: 'coffee', portion: 0.25 },
      { color: 'foam', portion: 0.25 }
    ]
  },
  chocolate: {
    glass: 'tall',
    layers: [
      { color: 'chocolate', portion: 0.8 },
      { color: 'foam', portion: 0.2 }
    ]
  }
};

export function resolveDrink(drink) {
  if (drink && typeof drink === 'object') {
    return { glass: 'tall', crema: false, ...drink, layers: drink.layers || DRINKS.lungo.layers };
  }
  return DRINKS[drink] || DRINKS.espresso;
}

/** Couleur d'une couche : nom de thème -> variable CSS, sinon couleur brute. */
export function layerColor(name) {
  return /^[a-z]+$/i.test(name) && !['white', 'black', 'transparent'].includes(name)
    ? `var(--litha-${name})`
    : name;
}

/** Contour du verre (trapèze aux coins inférieurs arrondis). */
export function glassPath(g, inset = 0) {
  const cx = 100;
  const top = g.top + inset;
  const bottom = GLASS_BOTTOM - inset;
  const t = g.topHalf - inset;
  const b = g.bottomHalf - inset;
  const r = Math.max(1, 4 - inset);
  return (
    `M${cx - t} ${top}L${cx - b} ${bottom - r}Q${cx - b} ${bottom} ${cx - b + r} ${bottom}` +
    `L${cx + b - r} ${bottom}Q${cx + b} ${bottom} ${cx + b} ${bottom - r}L${cx + t} ${top}`
  );
}

/** Hauteur utile de remplissage (on laisse un peu de marge sous le bord). */
export function fillHeight(g) {
  return (GLASS_BOTTOM - 2 - g.top) * 0.86;
}

/** Surface ondulée du liquide (2 périodes de plus que la largeur, pour défiler en boucle). */
function wavePath() {
  let d = 'M50 0';
  for (let x = 50; x < 170; x += 20) d += ` Q${x + 5} -2 ${x + 10} 0 Q${x + 15} 2 ${x + 20} 0`;
  return d + ' L170 7 L50 7 Z';
}
const WAVE = wavePath();

/** Gabarit SVG de la machine. `id` rend les références (clipPath) uniques. */
export function machineSVG(id) {
  return `
<svg class="machine" viewBox="0 0 200 240" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="clip-${id}"><path class="glass-inner"/></clipPath>
    <linearGradient id="body-${id}" x1="0" x2="1">
      <stop offset="0" stop-color="var(--litha-primary-dark)"/>
      <stop offset=".35" stop-color="var(--litha-primary)"/>
      <stop offset="1" stop-color="var(--litha-primary-dark)"/>
    </linearGradient>
    <linearGradient id="metal-${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#8c8f94"/>
      <stop offset=".5" stop-color="#e6e8ea"/>
      <stop offset="1" stop-color="#8c8f94"/>
    </linearGradient>
  </defs>

  <!-- trémie à grains -->
  <path d="M66 20 L72 4 H128 L134 20 Z" fill="rgba(255,255,255,.25)" stroke="var(--litha-primary-dark)" stroke-width="2"/>
  <g class="beans" fill="var(--litha-bean)">
    <g transform="rotate(-20 84 15)"><ellipse cx="84" cy="15" rx="5" ry="3.4"/></g>
    <g transform="rotate(15 96 13)"><ellipse cx="96" cy="13" rx="5" ry="3.4"/></g>
    <g transform="rotate(-8 108 15.5)"><ellipse cx="108" cy="15.5" rx="5" ry="3.4"/></g>
    <g transform="rotate(25 119 14)"><ellipse cx="119" cy="14" rx="5" ry="3.4"/></g>
  </g>

  <!-- corps -->
  <rect x="30" y="20" width="140" height="188" rx="14" fill="url(#body-${id})" stroke="rgba(255,255,255,.14)" stroke-width="1.5"/>
  <path d="M44 20 H156 A14 14 0 0 1 170 34 V54 H30 V34 A14 14 0 0 1 44 20 Z" fill="var(--litha-primary-dark)"/>
  <text x="100" y="40" text-anchor="middle" class="brand">LITHA</text>
  <text x="100" y="50" text-anchor="middle" class="brand-sub">ESPRESSO</text>

  <!-- écran -->
  <rect x="58" y="60" width="84" height="22" rx="4" fill="#120b08" stroke="var(--litha-accent)" stroke-opacity=".5"/>
  <text x="100" y="75.5" text-anchor="middle" class="display">···</text>

  <!-- boutons -->
  <circle cx="70" cy="96" r="5" class="led"/>
  <circle cx="100" cy="96" r="7" fill="var(--litha-accent)"/>
  <circle cx="100" cy="96" r="3" fill="var(--litha-primary-dark)" opacity=".5"/>
  <circle cx="130" cy="96" r="5" fill="#6b5a50"/>

  <!-- niche -->
  <rect x="46" y="110" width="108" height="96" rx="8" fill="var(--litha-primary-dark)"/>
  <rect x="46" y="110" width="108" height="96" rx="8" fill="none" stroke="rgba(255,255,255,.08)"/>

  <!-- groupe + bec -->
  <rect x="76" y="110" width="48" height="10" rx="2" fill="url(#metal-${id})"/>
  <rect x="94" y="120" width="12" height="8" rx="2" fill="url(#metal-${id})"/>

  <!-- écoulement -->
  <line class="stream" x1="100" y1="128" x2="100" y2="128"/>
  <g class="drops"><circle cx="100" cy="131" r="1.9"/><circle cx="100" cy="131" r="1.5"/></g>

  <!-- verre -->
  <g class="glass">
    <path class="glass-body" fill="rgba(255,255,255,.12)"/>
    <g clip-path="url(#clip-${id})" class="liquid"></g>
    <g clip-path="url(#clip-${id})" class="fx">
      <g class="wave-g"><path class="wave" d="${WAVE}"/></g>
      <g class="bubbles"><circle cx="91" cy="199" r="1.4"/><circle cx="104" cy="199" r="1"/><circle cx="110" cy="199" r="1.3"/><circle cx="97" cy="199" r=".9"/></g>
    </g>
    <path class="glass-outline" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2" stroke-linejoin="round"/>
    <line class="glass-shine" stroke="rgba(255,255,255,.55)" stroke-width="2.5" stroke-linecap="round"/>
  </g>

  <!-- vapeur -->
  <g class="steam" fill="none" stroke="var(--litha-steam)" stroke-width="3" stroke-linecap="round">
    <path d="M-10 0 c-6 -8 6 -14 0 -22 c-6 -8 6 -14 0 -22"/>
    <path d="M0 -4 c-6 -8 6 -14 0 -22 c-6 -8 6 -14 0 -22"/>
    <path d="M10 0 c-6 -8 6 -14 0 -22 c-6 -8 6 -14 0 -22"/>
  </g>

  <!-- cœur de vapeur quand le café est prêt -->
  <g class="heart-g"><path class="heart" d="M0 7 C-13 -2 -8 -14 0 -6 C8 -14 13 -2 0 7 Z"/></g>

  <!-- égouttoir -->
  <rect x="22" y="202" width="156" height="14" rx="5" fill="var(--litha-primary-dark)"/>
  <path d="M40 209 H160" stroke="#000" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="34" y="216" width="18" height="8" rx="2" fill="var(--litha-primary-dark)"/>
  <rect x="148" y="216" width="18" height="8" rx="2" fill="var(--litha-primary-dark)"/>
</svg>`;
}
