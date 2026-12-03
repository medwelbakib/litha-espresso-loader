/** Textes de l'interface, par langue. `{drink}` est remplacé par le nom de la boisson. */
export const STRINGS = {
  fr: {
    loading: 'Préparation de votre {drink}…',
    ready: 'Votre {drink} est prêt !',
    error: 'Oups ! Le café a débordé.',
    enjoy: 'Déguster',
    close: 'Fermer',
    soundOn: 'Activer le son',
    soundOff: 'Couper le son',
    progress: 'Progression de la préparation',
    indeterminate: 'Chargement en cours',
    display: { idle: '···', ready: 'PRÊT', error: 'ERR' },
    drinks: {
      espresso: 'espresso',
      lungo: 'café long',
      cappuccino: 'cappuccino',
      latte: 'latte macchiato',
      chocolate: 'chocolat chaud'
    }
  },
  en: {
    loading: 'Brewing your {drink}…',
    ready: 'Your {drink} is ready!',
    error: 'Oops! The coffee overflowed.',
    enjoy: 'Enjoy',
    close: 'Close',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    progress: 'Brewing progress',
    indeterminate: 'Loading',
    display: { idle: '···', ready: 'READY', error: 'ERR' },
    drinks: {
      espresso: 'espresso',
      lungo: 'lungo',
      cappuccino: 'cappuccino',
      latte: 'latte macchiato',
      chocolate: 'hot chocolate'
    }
  }
};

/** Messages humoristiques affichés pendant l'attente. */
export const MESSAGES = {
  fr: [
    'Mouture des grains en cours…',
    'Torréfaction aux granulés de bois…',
    'Le voilier-cargo accoste avec vos données…',
    'Pression à 9 bars, patience à 100 %…',
    'On tasse le café, pas vos requêtes…',
    'Nos serveurs prennent un petit noir…',
    "Chauffe de l'eau à 92 °C…",
    'Faites couler le café, pas les performances !',
    'Un développeur sans café est un bug en devenir…',
    'Réveil des octets endormis…',
    "Ajout d'une pincée de RSE…",
    'Compilation des arômes…',
    'Mise en cache de la crema…',
    'Détartrage des pipelines…'
  ],
  en: [
    'Grinding the beans…',
    'Roasting over wood pellets…',
    'The sailing cargo ship is docking with your data…',
    '9 bars of pressure, 100 % patience…',
    'Tamping the coffee, not your requests…',
    'Our servers are on a coffee break…',
    'Heating water to 92 °C…',
    'Let the coffee flow, not the performance!',
    'A developer without coffee is a bug waiting to happen…',
    'Waking up sleepy bytes…',
    'Caching the crema…',
    'Compiling the aromas…',
    'Descaling the pipelines…'
  ]
};

export function getStrings(lang) {
  return STRINGS[lang] || STRINGS[String(lang).slice(0, 2)] || STRINGS.fr;
}

export function getMessages(lang) {
  return MESSAGES[lang] || MESSAGES[String(lang).slice(0, 2)] || MESSAGES.fr;
}
