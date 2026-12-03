import { LithaLoader, DEFAULT_OPTIONS } from './loader.js';

export { LithaLoader, DEFAULT_OPTIONS };
export { DRINKS, GLASSES } from './machine.js';
export { DEFAULT_COLORS } from './styles.js';
export { STRINGS, MESSAGES } from './i18n.js';
export { defineLithaLoaderElement } from './element.js';

/** Raccourci : `const loader = createLoader({ drink: 'cappuccino' })`. */
export function createLoader(options) {
  return new LithaLoader(options);
}

/** Affiche un loader le temps d'une promesse : `await brew(fetchData(), { drink: 'lungo' })`. */
export function brew(task, options) {
  return new LithaLoader(options).track(task);
}

export default LithaLoader;
