export type DrinkName = 'espresso' | 'lungo' | 'cappuccino' | 'latte' | 'chocolate';

export interface DrinkLayer {
  /** Nom de couleur du thème (coffee, milk, foam, chocolate…) ou couleur CSS. */
  color: string;
  /** Part de la hauteur de remplissage (la somme des couches vaut 1). */
  portion: number;
}

export interface CustomDrink {
  name?: string;
  glass?: 'short' | 'tall';
  crema?: boolean;
  layers: DrinkLayer[];
}

export interface LithaColors {
  primary?: string;
  primaryDark?: string;
  accent?: string;
  coffee?: string;
  crema?: string;
  milk?: string;
  foam?: string;
  chocolate?: string;
  bean?: string;
  steam?: string;
  surface?: string;
  text?: string;
  muted?: string;
  backdrop?: string;
  font?: string;
  [key: string]: string | undefined;
}

export type LoaderState = 'idle' | 'pending' | 'loading' | 'finishing' | 'ready' | 'error';
export type LoaderEvent = 'show' | 'progress' | 'ready' | 'error' | 'hide';

export interface LoaderEventDetail {
  loader: LithaLoader;
  progress?: number;
  message?: string;
}

export interface LithaLoaderOptions {
  drink?: DrinkName | CustomDrink;
  lang?: 'fr' | 'en' | string;
  title?: string | null;
  readyTitle?: string | null;
  /** Tableau de messages, false pour aucun, null pour les messages humoristiques par défaut. */
  messages?: string[] | false | null;
  messageInterval?: number;
  colors?: LithaColors;
  theme?: 'auto' | 'light' | 'dark';
  sound?: boolean;
  soundToggle?: boolean;
  autoClose?: number | false;
  dismissible?: boolean;
  delay?: number;
  indeterminateDuration?: number;
  reducedMotion?: 'auto' | boolean;
  /** Estimated time remaining (« ≈ 4 s ») in real-progress mode. Default true. */
  showEta?: boolean;
  /** Background tab: tab title « ☕ … ready! » and auto-close postponed until the user comes back. Default true. */
  notifyTitle?: boolean;
  /** Vibrate (mobile) when ready. Default false. */
  haptics?: boolean;
  floatingBeans?: boolean;
  lockScroll?: boolean;
  container?: HTMLElement | null;
  /** Rendu dans `container`, non modal (pas de voile plein écran, ni focus ni blocage du scroll). */
  inline?: boolean;
  zIndex?: number | null;
  onShow?: (e: LoaderEventDetail) => void;
  onProgress?: (e: LoaderEventDetail) => void;
  onReady?: (e: LoaderEventDetail) => void;
  onError?: (e: LoaderEventDetail) => void;
  onHide?: (e: LoaderEventDetail) => void;
}

export declare const DEFAULT_OPTIONS: Required<LithaLoaderOptions>;
export declare const DEFAULT_COLORS: Required<LithaColors>;
export declare const DRINKS: Record<DrinkName, CustomDrink>;
export declare const GLASSES: Record<'short' | 'tall', { top: number; topHalf: number; bottomHalf: number }>;
export declare const STRINGS: Record<string, Record<string, unknown>>;
export declare const MESSAGES: Record<string, string[]>;

export declare class LithaLoader {
  constructor(options?: LithaLoaderOptions);
  readonly options: LithaLoaderOptions;
  readonly state: LoaderState;
  /** Progression 0–100, ou null en mode indéterminé. */
  readonly progress: number | null;
  readonly isVisible: boolean;
  /** Estimated seconds remaining in real-progress mode, or null. */
  readonly eta: number | null;
  /** Élément hôte (shadow DOM) une fois construit. */
  readonly element: HTMLElement | null;

  show(opts?: { progress?: number }): this;
  setProgress(value: number): this;
  setIndeterminate(): this;
  setMessage(text: string | null): this;
  setDrink(drink: DrinkName | CustomDrink): this;
  setSound(on: boolean): this;
  update(options: LithaLoaderOptions): this;
  done(message?: string): Promise<void>;
  fail(message?: string): this;
  hide(): Promise<void>;
  track<T>(task: Promise<T> | ((loader: LithaLoader) => Promise<T>), opts?: { hideOnError?: boolean }): Promise<T>;
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  on(event: LoaderEvent, fn: (e: LoaderEventDetail) => void): () => void;
  off(event: LoaderEvent, fn: (e: LoaderEventDetail) => void): this;
  destroy(): void;

  /**
   * Automatic mode: watches window.fetch and shows the loader for any request slower than `delay` ms.
   * Returns a function that stops watching (its `.loader` property is the instance).
   */
  static watchFetch(
    options?: LithaLoaderOptions & { filter?: (url: string, init?: RequestInit) => boolean }
  ): (() => void) & { loader: LithaLoader };
}

export declare function createLoader(options?: LithaLoaderOptions): LithaLoader;
export declare function brew<T>(task: Promise<T> | ((loader: LithaLoader) => Promise<T>), options?: LithaLoaderOptions): Promise<T>;
export declare function defineLithaLoaderElement(tag?: string): void;
export default LithaLoader;
