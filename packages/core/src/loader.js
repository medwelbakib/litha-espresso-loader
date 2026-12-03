import { CSS, DEFAULT_COLORS, DARK_COLORS, cssVar } from './styles.js';
import { machineSVG, resolveDrink, layerColor, glassPath, fillHeight, GLASSES, GLASS_BOTTOM } from './machine.js';
import { getStrings, getMessages } from './i18n.js';
import { CoffeeSound } from './sound.js';

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const varsBlock = (colors) =>
  Object.entries(colors)
    .map(([k, v]) => `${cssVar(k)}:${v};`)
    .join('');

// Le CSS est minifié au build : on remplace le marqueur par regex.
const STYLE_TEXT =
  `:host{${varsBlock(DEFAULT_COLORS)}}.overlay.dark{${varsBlock(DARK_COLORS)}}` +
  CSS.replace(/--litha-dark-vars:\s*0;?/, varsBlock(DARK_COLORS));

const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/></svg>';
const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
const ICON_CLOSE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

export const DEFAULT_OPTIONS = {
  /** 'espresso' | 'lungo' | 'cappuccino' | 'latte' | 'chocolate' | objet boisson personnalisé */
  drink: 'espresso',
  /** 'fr' | 'en' */
  lang: 'fr',
  /** Titre pendant le chargement (sinon généré selon la boisson). */
  title: null,
  /** Titre quand c'est prêt. */
  readyTitle: null,
  /** Messages rotatifs : tableau de textes, ou false pour désactiver. null = messages humoristiques par défaut. */
  messages: null,
  messageInterval: 3500,
  /** Surcharge des couleurs (primary, accent, coffee, crema, milk, foam, surface, text…). */
  colors: {},
  /** 'auto' (suit prefers-color-scheme) | 'light' | 'dark' */
  theme: 'auto',
  /** Son activé au départ (désactivé par défaut). */
  sound: false,
  /** Affiche le bouton pour activer / couper le son. */
  soundToggle: true,
  /** Ferme automatiquement après N ms une fois prêt. false = attendre l'utilisateur. */
  autoClose: 1500,
  /** Autorise Échap / bouton fermer pendant le chargement. */
  dismissible: false,
  /** N'affiche le loader qu'après N ms (évite le flash sur les chargements très courts). */
  delay: 0,
  /** Constante de temps (ms) du remplissage en mode indéterminé. */
  indeterminateDuration: 6000,
  /** 'auto' (suit prefers-reduced-motion) | true | false */
  reducedMotion: 'auto',
  /** Affiche le temps restant estimé (« ≈ 4 s ») en mode progression réelle. */
  showEta: true,
  /** Si l'onglet est en arrière-plan quand le café est prêt : titre de l'onglet « ☕ … prêt ! » et fermeture différée au retour. */
  notifyTitle: true,
  /** Vibration (mobile) quand le café est prêt. */
  haptics: false,
  /** Grains de café flottants en arrière-plan. */
  floatingBeans: true,
  /** Bloque le défilement de la page pendant l'affichage. */
  lockScroll: true,
  /** Élément parent (document.body par défaut). */
  container: null,
  /** Affiche le loader dans `container` (non modal, sans voile plein écran ni capture du focus). */
  inline: false,
  zIndex: null
};

let uid = 0;

export class LithaLoader {
  constructor(options = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options, colors: { ...(options.colors || {}) } };
    this._id = `litha-${++uid}`;
    this._state = 'idle';
    this._target = 0;
    this._display = 0;
    this._rendered = -1;
    this._indeterminate = true;
    this._listeners = {};
    this._soundOn = !!this.options.sound;
    this._sound = null;
    this._raf = 0;
    this._timers = new Set();
    this._customMessage = null;
    this._readyResolvers = [];
    this._hideResolvers = [];
  }

  /* ------------------------------------------------------------------ API */

  get state() {
    return this._state;
  }
  get progress() {
    return this._indeterminate ? null : Math.round(this._target * 100);
  }
  get isVisible() {
    return this._state !== 'idle' && this._state !== 'pending';
  }
  get element() {
    return this._host || null;
  }

  /** Affiche le loader. `{ progress }` démarre en mode déterminé. */
  show({ progress } = {}) {
    if (!isBrowser) return this;
    if (this._state !== 'idle') {
      if (progress != null) this.setProgress(progress);
      return this;
    }
    this._indeterminate = progress == null;
    this._target = this._indeterminate ? 0 : clamp(progress / 100, 0, 1);
    this._display = 0;
    this._rendered = -1;
    this._startedAt = now();
    if (this.options.delay > 0) {
      this._state = 'pending';
      this._delayTimer = this._timeout(() => this._open(), this.options.delay);
    } else {
      this._open();
    }
    return this;
  }

  /** Définit une progression réelle (0 à 100). Affiche le loader si besoin. */
  setProgress(value) {
    const v = clamp(Number(value) || 0, 0, 100) / 100;
    if (this._state === 'idle') return this.show({ progress: v * 100 });
    if (this._state === 'ready' || this._state === 'finishing' || this._state === 'error') return this;
    this._indeterminate = false;
    this._sampleRate(v);
    this._target = v;
    this._syncMode();
    this._emit('progress', { progress: Math.round(v * 100) });
    this._loop();
    return this;
  }

  /** Vitesse de progression lissée (fraction / s), pour estimer le temps restant. */
  _sampleRate(v) {
    const t = now();
    const last = this._lastSample;
    if (!last || v < last.v) {
      this._lastSample = { t, v };
      this._rate = null;
      return;
    }
    const dt = (t - last.t) / 1000;
    if (dt < 0.05) return;
    const r = (v - last.v) / dt;
    this._rate = this._rate == null ? r : this._rate * 0.7 + r * 0.3;
    this._lastSample = { t, v };
  }

  /** Temps restant estimé en secondes, ou null. */
  get eta() {
    if (this._indeterminate || !this._rate || this._rate <= 0 || this._state !== 'loading') return null;
    const s = (1 - this._target) / this._rate;
    return s > 0 && s < 3600 ? s : null;
  }

  /** Repasse en mode indéterminé. */
  setIndeterminate() {
    if (this._state !== 'loading' && this._state !== 'pending') return this;
    this._indeterminate = true;
    // on reprend le remplissage automatique à partir du niveau actuel
    this._startedAt = now() - this._elapsedFor(this._target);
    this._syncMode();
    this._loop();
    return this;
  }

  /** Remplace le message affiché. */
  setMessage(text) {
    this._customMessage = text;
    if (this._dom) this._showMessage(text);
    return this;
  }

  /** Change de boisson (même pendant le chargement). */
  setDrink(drink) {
    this.options.drink = drink;
    if (this._dom) {
      this._buildDrink();
      this._rendered = -1;
      this._render();
      this._updateTexts();
    }
    return this;
  }

  /** Met à jour des options après coup (couleurs, langue, messages, boisson…). */
  update(options = {}) {
    const { colors, drink, ...rest } = options;
    Object.assign(this.options, rest);
    if (colors) this.options.colors = { ...this.options.colors, ...colors };
    if (drink !== undefined && drink !== this.options.drink) this.setDrink(drink);
    if (this._dom) {
      this._applyTheme();
      this._updateTexts();
      this._rendered = -1;
      this._render();
    }
    return this;
  }

  /**
   * Termine le chargement : le verre finit de se remplir puis le café est servi.
   * Renvoie une promesse résolue quand le café est prêt (ou tout de suite si rien n'était affiché).
   */
  done(message) {
    if (this._state === 'pending') {
      // terminé avant le délai d'affichage : on n'affiche jamais rien
      this._reset();
      return Promise.resolve();
    }
    if (this._state === 'idle') return Promise.resolve();
    if (this._state === 'ready') return Promise.resolve();
    if (message) this._customMessage = message;
    const p = new Promise((resolve) => this._readyResolvers.push(resolve));
    if (this._state === 'loading' || this._state === 'error') {
      this._setState('finishing');
      this._target = 1;
      if (isBrowser && document.hidden) {
        // onglet caché : requestAnimationFrame est suspendu, on sert le café tout de suite
        this._completeNow();
      } else {
        this._loop();
        this._watchHidden();
      }
    }
    return p;
  }

  /** Si l'onglet passe en arrière-plan pendant la fin du remplissage, on termine sans attendre. */
  _watchHidden() {
    if (!isBrowser || this._onHiddenFinish) return;
    this._onHiddenFinish = () => {
      if (this._state !== 'finishing') return this._unwatchHidden();
      if (document.hidden) this._completeNow();
    };
    document.addEventListener('visibilitychange', this._onHiddenFinish);
  }

  _unwatchHidden() {
    if (this._onHiddenFinish) document.removeEventListener('visibilitychange', this._onHiddenFinish);
    this._onHiddenFinish = null;
  }

  _completeNow() {
    this._unwatchHidden();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._target = 1;
    this._display = 1;
    this._render();
    this._ready();
  }

  /** Affiche un état d'erreur (le loader reste ouvert et devient fermable). */
  fail(message) {
    if (this._state === 'pending') this._open();
    if (this._state === 'idle') return this;
    this._customMessage = message || null;
    this._setState('error');
    this._stopPour();
    this._updateTexts();
    if (message) this._showMessage(message);
    this._announce(message || this._t('error'));
    this._emit('error', { message });
    this._focusFirstAction();
    return this;
  }

  /** Masque le loader. Renvoie une promesse résolue à la fin de la transition. */
  hide() {
    if (this._state === 'idle') return Promise.resolve();
    if (this._state === 'pending') {
      this._reset();
      return Promise.resolve();
    }
    if (this._hiding) return new Promise((r) => this._hideResolvers.push(r));
    this._hiding = true;
    const p = new Promise((r) => this._hideResolvers.push(r));
    this._stopPour();
    this._clearTimers();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._dom.overlay.classList.remove('visible');
    const finish = () => {
      this._restoreTitle();
      this._host.remove();
      this._unlockScroll();
      document.removeEventListener('keydown', this._onKeydown, true);
      const prev = this._previousFocus;
      this._previousFocus = null;
      if (prev && typeof prev.focus === 'function' && prev.isConnected) {
        try {
          prev.focus({ preventScroll: true });
        } catch (_) {
          /* ignore */
        }
      }
      this._hiding = false;
      this._reset();
      this._emit('hide');
      this._hideResolvers.splice(0).forEach((r) => r());
    };
    if (this._isReduced()) finish();
    else setTimeout(finish, 260);
    return p;
  }

  /** Affiche le loader pendant une promesse (ou fonction async), puis sert le café. */
  async track(task, { hideOnError = false } = {}) {
    this.show();
    try {
      const result = await (typeof task === 'function' ? task(this) : task);
      await this.done();
      return result;
    } catch (err) {
      if (hideOnError) this.hide();
      else this.fail(err && err.message ? `${this._t('error')} (${err.message})` : undefined);
      throw err;
    }
  }

  /**
   * fetch() avec progression réelle (si le serveur envoie Content-Length).
   * Renvoie une Response complète. Le loader passe à « prêt » à la fin.
   */
  async fetch(input, init) {
    this.show();
    try {
      const res = await fetch(input, init);
      const total = Number(res.headers.get('content-length')) || 0;
      if (!res.body || !total) {
        const blob = await res.blob();
        await this.done();
        return new Response(blob, { status: res.status, statusText: res.statusText, headers: res.headers });
      }
      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        this.setProgress((received / total) * 100);
      }
      await this.done();
      return new Response(new Blob(chunks), { status: res.status, statusText: res.statusText, headers: res.headers });
    } catch (err) {
      this.fail();
      throw err;
    }
  }

  /** Abonnement aux événements : show, progress, ready, error, hide. Renvoie une fonction de désabonnement. */
  on(event, fn) {
    (this._listeners[event] ||= new Set()).add(fn);
    return () => this.off(event, fn);
  }
  off(event, fn) {
    this._listeners[event]?.delete(fn);
    return this;
  }

  /**
   * Mode automatique : surveille window.fetch et affiche le loader dès qu'une requête dure
   * plus de `delay` ms (300 par défaut). Le café est servi quand toutes les requêtes sont terminées.
   * Renvoie une fonction qui arrête la surveillance (avec `.loader` pour accéder à l'instance).
   *
   *   const stop = LithaLoader.watchFetch({ drink: 'lungo', filter: (url) => url.includes('/api/') });
   */
  static watchFetch(options = {}) {
    const noop = () => {};
    if (!isBrowser || typeof window.fetch !== 'function') return noop;
    const { filter, ...loaderOptions } = options;
    const loader = new LithaLoader({ delay: 300, autoClose: 500, ...loaderOptions });
    const original = window.fetch;
    let pending = 0;

    const start = () => {
      if (loader.state === 'ready' || loader.state === 'finishing') {
        loader.hide().then(() => pending > 0 && loader.show());
      } else {
        loader.show();
      }
    };
    const end = () => {
      pending = Math.max(0, pending - 1);
      if (pending === 0) loader.done();
    };

    const patched = function (input, init) {
      let url = '';
      try {
        url = typeof input === 'string' ? input : input && input.url ? input.url : String(input);
      } catch (_) {
        /* ignore */
      }
      if (filter && !filter(url, init)) return original.call(this, input, init);
      pending++;
      if (pending === 1) start();
      let p;
      try {
        p = original.call(this, input, init);
      } catch (err) {
        end();
        throw err;
      }
      Promise.resolve(p).then(end, end);
      return p;
    };
    window.fetch = patched;

    const stop = () => {
      if (window.fetch === patched) window.fetch = original;
      loader.destroy();
    };
    stop.loader = loader;
    return stop;
  }

  /** Active / coupe le son. */
  setSound(on) {
    this._soundOn = !!on;
    if (this._soundOn) {
      this._sound ||= new CoffeeSound();
      if (this._state === 'loading' || this._state === 'finishing') this._sound.startPour();
    } else {
      this._sound?.stopPour();
    }
    this._updateSoundButton();
    return this;
  }

  destroy() {
    this._clearTimers();
    if (isBrowser) this._restoreTitle();
    cancelAnimationFrame(this._raf);
    if (this._host) this._host.remove();
    if (this._onKeydown) document.removeEventListener('keydown', this._onKeydown, true);
    this._unlockScroll();
    this._sound?.dispose();
    this._sound = null;
    this._dom = null;
    this._host = null;
    this._state = 'idle';
    this._listeners = {};
  }

  /* ------------------------------------------------------------ interne */

  _t(key) {
    const s = getStrings(this.options.lang);
    const d = this.options.drink;
    const name = typeof d === 'object' ? d.name || 'café' : s.drinks[d] || d;
    return String(s[key] ?? key).replace('{drink}', name);
  }

  _isReduced() {
    const r = this.options.reducedMotion;
    if (r === true || r === false) return r;
    return !!(isBrowser && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  _open() {
    if (!this._dom) this._build();
    const { overlay, card } = this._dom;
    this._setState('loading');
    const inline = !!this.options.inline;
    this._previousFocus = inline ? null : document.activeElement;
    this._customMessage = null;
    this._applyTheme();
    this._buildDrink();
    this._syncMode();
    this._updateTexts();
    this._render();
    (this.options.container || document.body).appendChild(this._host);
    if (!inline) {
      this._lockScroll();
      document.addEventListener('keydown', this._onKeydown, true);
    }
    // force reflow pour la transition d'entrée
    void overlay.offsetWidth;
    overlay.classList.add('visible');
    if (!inline) {
      try {
        card.focus({ preventScroll: true });
      } catch (_) {
        card.focus();
      }
    }
    this._startMessages();
    if (this._soundOn) this.setSound(true);
    this._announce(this._t('loading'));
    this._emit('show');
    this._loop();
  }

  _build() {
    const host = document.createElement('div');
    host.setAttribute('data-litha-loader', '');
    const root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    const id = this._id;
    root.innerHTML = `
<style>${STYLE_TEXT}</style>
<div class="overlay" part="overlay">
  <div class="floating" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
  <div class="card" part="card" role="dialog" aria-modal="true" aria-labelledby="${id}-title" aria-describedby="${id}-msg" tabindex="-1">
    <button type="button" class="icon-btn sound" part="sound-button" aria-pressed="false"></button>
    <button type="button" class="icon-btn close" part="close-button" hidden>${ICON_CLOSE}</button>
    <h2 id="${id}-title" part="title"></h2>
    ${machineSVG(id)}
    <div class="bar" part="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-labelledby="${id}-title"><div class="bar-fill"></div></div>
    <div class="meta" aria-hidden="true"><span class="drink-name"></span><span class="pct"></span></div>
    <p class="message" id="${id}-msg" part="message"></p>
    <div class="actions" hidden><button type="button" class="enjoy" part="enjoy-button"></button></div>
    <div class="sr-only live" role="status" aria-live="polite" aria-atomic="true"></div>
  </div>
</div>`;
    const $ = (s) => root.querySelector(s);
    this._host = host;
    this._root = root;
    this._dom = {
      overlay: $('.overlay'),
      card: $('.card'),
      title: $('h2'),
      svg: $('svg.machine'),
      display: $('.display'),
      stream: $('.stream'),
      liquid: $('.liquid'),
      glassBody: $('.glass-body'),
      glassOutline: $('.glass-outline'),
      glassInner: $('.glass-inner'),
      shine: $('.glass-shine'),
      steam: $('.steam'),
      bar: $('.bar'),
      barFill: $('.bar-fill'),
      pct: $('.pct'),
      drinkName: $('.drink-name'),
      message: $('.message'),
      actions: $('.actions'),
      enjoy: $('.enjoy'),
      soundBtn: $('.sound'),
      closeBtn: $('.close'),
      live: $('.live'),
      beans: root.querySelectorAll('.floating span'),
      waveG: $('.wave-g'),
      wave: $('.wave'),
      heartG: $('.heart-g')
    };
    this._dom.beans.forEach((b, i) => {
      b.style.left = `${8 + i * 16 + (i % 2) * 5}%`;
      b.style.animationDuration = `${9 + (i % 3) * 3}s`;
      b.style.animationDelay = `${-i * 1.7}s`;
    });
    this._dom.enjoy.addEventListener('click', () => this.hide());
    this._dom.closeBtn.addEventListener('click', () => this.hide());
    this._dom.soundBtn.addEventListener('click', () => this.setSound(!this._soundOn));
    this._onKeydown = (e) => this._handleKey(e);
  }

  _applyTheme() {
    const { overlay } = this._dom;
    const o = this.options;
    overlay.style.cssText = '';
    for (const [k, v] of Object.entries(o.colors || {})) if (v) overlay.style.setProperty(cssVar(k), v);
    if (o.zIndex != null) overlay.style.setProperty('--litha-z', String(o.zIndex));
    overlay.classList.toggle('light', o.theme === 'light');
    overlay.classList.toggle('dark', o.theme === 'dark');
    overlay.classList.toggle('reduced', this._isReduced());
    overlay.classList.toggle('motion', o.reducedMotion === false);
    overlay.classList.toggle('inline', !!o.inline);
    this._dom.card.setAttribute('aria-modal', String(!o.inline));
    this._dom.overlay.querySelector('.floating').hidden = !o.floatingBeans;
    this._dom.soundBtn.hidden = !o.soundToggle;
    this._updateSoundButton();
  }

  _buildDrink() {
    const drink = resolveDrink(this.options.drink);
    const g = GLASSES[drink.glass] || GLASSES.tall;
    const d = this._dom;
    d.glassBody.setAttribute('d', glassPath(g) + 'Z');
    d.glassOutline.setAttribute('d', glassPath(g));
    d.glassInner.setAttribute('d', glassPath(g, 2) + 'Z');
    d.shine.setAttribute('x1', String(100 - g.topHalf + 6));
    d.shine.setAttribute('y1', String(g.top + 8));
    d.shine.setAttribute('x2', String(100 - g.bottomHalf + 5));
    d.shine.setAttribute('y2', String(GLASS_BOTTOM - 10));
    d.steam.setAttribute('transform', `translate(100 ${g.top - 4})`);
    d.heartG.setAttribute('transform', `translate(100 ${g.top + 6})`);
    d.liquid.textContent = '';
    this._layers = drink.layers.map((layer) => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', '60');
      rect.setAttribute('width', '80');
      rect.setAttribute('height', '0');
      rect.setAttribute('fill', layerColor(layer.color));
      d.liquid.appendChild(rect);
      return { ...layer, rect };
    });
    this._crema = null;
    if (drink.crema) {
      const c = document.createElementNS(SVG_NS, 'rect');
      c.setAttribute('x', '60');
      c.setAttribute('width', '80');
      c.setAttribute('height', '0');
      c.setAttribute('fill', 'var(--litha-crema)');
      d.liquid.appendChild(c);
      this._crema = c;
    }
    this._glass = g;
    this._fillH = fillHeight(g);
  }

  _render() {
    const d = this._dom;
    if (!d) return;
    const p = this._display;
    this._renderTexts(p);
    if (Math.abs(p - this._rendered) < 0.0005) return;
    this._rendered = p;
    const H = this._fillH;
    let y = GLASS_BOTTOM;
    let start = 0;
    let current = this._layers[0];
    for (const layer of this._layers) {
      const h = clamp(p - start, 0, layer.portion) * H;
      layer.rect.setAttribute('y', String(y - h));
      layer.rect.setAttribute('height', String(h));
      if (p > start) current = layer;
      y -= h;
      start += layer.portion;
    }
    const surface = GLASS_BOTTOM - p * H;
    if (this._crema) {
      const ch = p > 0.03 ? Math.min(4, p * 12) : 0;
      this._crema.setAttribute('y', String(surface));
      this._crema.setAttribute('height', String(ch));
    }
    d.stream.setAttribute('y2', String(Math.max(130, surface)));
    if (current) d.overlay.style.setProperty('--litha-stream', layerColor(current.color));
    // surface ondulée, bulles qui remontent jusqu'à la surface, gouttes qui tombent jusqu'à elle
    d.waveG.setAttribute('transform', `translate(0 ${(surface - 1).toFixed(2)})`);
    d.waveG.style.opacity = p > 0.03 ? '1' : '0';
    d.wave.setAttribute('fill', this._crema ? 'var(--litha-crema)' : layerColor((current || {}).color || 'coffee'));
    d.svg.style.setProperty('--rise', String(Math.max(0, Math.round(GLASS_BOTTOM - surface - 6))));
    d.svg.style.setProperty('--fall', String(Math.max(0, Math.round(surface - 133))));
  }

  _renderTexts(p) {
    const d = this._dom;
    const pct = Math.round(p * 100);
    d.barFill.style.transform = this._indeterminate && this._state === 'loading' ? '' : `scaleX(${p})`;
    if (this._state === 'loading' && this._indeterminate) {
      setText(d.pct, '');
      setText(d.display, this._dotFrame());
    } else if (this._state === 'loading' || this._state === 'finishing') {
      const eta = this.options.showEta ? this.eta : null;
      setText(d.pct, eta && eta >= 1 ? `${pct} % · ≈ ${eta < 60 ? Math.ceil(eta) + ' s' : Math.ceil(eta / 60) + ' min'}` : `${pct} %`);
      setText(d.display, `${pct}%`);
      d.bar.setAttribute('aria-valuenow', String(pct));
      d.bar.setAttribute('aria-valuetext', `${pct} %`);
    }
  }

  _dotFrame() {
    const n = Math.floor(now() / 400) % 4;
    return '●'.repeat(n) + '○'.repeat(3 - n);
  }

  _syncMode() {
    const d = this._dom;
    if (!d) return;
    const ind = this._indeterminate && this._state === 'loading';
    d.overlay.classList.toggle('indeterminate', ind);
    if (ind) {
      d.bar.removeAttribute('aria-valuenow');
      d.bar.setAttribute('aria-valuetext', this._t('indeterminate'));
    }
    this._rendered = -1;
  }

  /** Temps écoulé correspondant à un niveau donné en mode indéterminé (inverse de la courbe). */
  _elapsedFor(level) {
    const max = 0.9;
    const l = clamp(level, 0, max - 0.001);
    return -Math.log(1 - l / max) * this.options.indeterminateDuration;
  }

  _loop() {
    if (this._raf || !this._dom || !isBrowser) return;
    let last = now();
    const tick = () => {
      this._raf = 0;
      const t = now();
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      if (this._state === 'loading' && this._indeterminate) {
        this._target = 0.9 * (1 - Math.exp(-(t - this._startedAt) / this.options.indeterminateDuration));
      }
      if (this._isReduced()) {
        this._display = this._target;
      } else {
        const k = this._state === 'finishing' ? 5 : 4;
        this._display += (this._target - this._display) * Math.min(1, dt * k);
      }
      if (this._state === 'finishing' && this._target - this._display < 0.004) {
        this._display = 1;
        this._render();
        this._ready();
        return;
      }
      this._render();
      const animating =
        (this._state === 'loading' && (this._indeterminate || Math.abs(this._target - this._display) > 0.0005)) ||
        this._state === 'finishing';
      if (animating) this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  _ready() {
    this._unwatchHidden();
    this._setState('ready');
    this._stopPour();
    if (this._soundOn) this._sound?.ding();
    const d = this._dom;
    d.display.textContent = getStrings(this.options.lang).display.ready;
    d.pct.textContent = '100 %';
    d.bar.setAttribute('aria-valuenow', '100');
    d.bar.setAttribute('aria-valuetext', '100 %');
    d.barFill.style.transform = 'scaleX(1)';
    this._clearMessageTimer();
    this._updateTexts();
    this._showMessage(this._customMessage || '☕');
    this._announce(this.options.readyTitle || this._t('ready'));
    this._focusFirstAction();
    this._emit('ready');
    this._readyResolvers.splice(0).forEach((r) => r());
    if (this.options.haptics && isBrowser && navigator.vibrate) {
      try {
        navigator.vibrate([40, 30, 40]);
      } catch (_) {
        /* ignore */
      }
    }
    const scheduleClose = () => {
      if (this.options.autoClose !== false && this.options.autoClose != null) {
        this._timeout(() => this.hide(), Number(this.options.autoClose) || 0);
      }
    };
    if (this.options.notifyTitle !== false && isBrowser && document.hidden) {
      // onglet en arrière-plan : on prévient via le titre et on attend le retour pour fermer
      this._savedTitle = document.title;
      document.title = `☕ ${this.options.readyTitle || this._t('ready')}`;
      this._onVisible = () => {
        if (document.hidden) return;
        this._restoreTitle();
        if (this._state === 'ready') scheduleClose();
      };
      document.addEventListener('visibilitychange', this._onVisible);
    } else {
      scheduleClose();
    }
  }

  _restoreTitle() {
    if (this._onVisible) document.removeEventListener('visibilitychange', this._onVisible);
    this._onVisible = null;
    if (this._savedTitle != null) document.title = this._savedTitle;
    this._savedTitle = null;
  }

  _focusFirstAction() {
    if (this.options.inline) return;
    const btn = this._dom?.enjoy;
    if (btn && !this._dom.actions.hidden) btn.focus({ preventScroll: true });
  }

  _setState(state) {
    this._state = state;
    if (this._dom) {
      const o = this._dom.overlay;
      o.classList.remove('state-loading', 'state-finishing', 'state-ready', 'state-error');
      o.classList.add(`state-${state}`);
      this._dom.card.setAttribute('aria-busy', String(state === 'loading' || state === 'finishing'));
      this._syncMode();
    }
  }

  _updateTexts() {
    const d = this._dom;
    if (!d) return;
    const s = this._state;
    const o = this.options;
    const finished = s === 'ready' || s === 'error';
    d.title.textContent =
      s === 'ready' ? o.readyTitle || this._t('ready') : s === 'error' ? this._t('error') : o.title || this._t('loading');
    const drinkLabel = this._t('{drink}');
    d.drinkName.textContent = drinkLabel.charAt(0).toUpperCase() + drinkLabel.slice(1);
    d.enjoy.textContent = s === 'error' ? this._t('close') : this._t('enjoy');
    d.actions.hidden = !finished;
    d.closeBtn.hidden = !(o.dismissible || finished);
    d.closeBtn.setAttribute('aria-label', this._t('close'));
    if (s === 'error') d.display.textContent = getStrings(o.lang).display.error;
    if (!finished && !this._msgTimer && this._customMessage) this._showMessage(this._customMessage);
    this._updateSoundButton();
  }

  _updateSoundButton() {
    const b = this._dom?.soundBtn;
    if (!b) return;
    b.innerHTML = this._soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;
    b.setAttribute('aria-pressed', String(this._soundOn));
    b.setAttribute('aria-label', this._soundOn ? this._t('soundOff') : this._t('soundOn'));
    b.title = b.getAttribute('aria-label');
  }

  _messageList() {
    const m = this.options.messages;
    if (m === false) return [];
    return Array.isArray(m) && m.length ? m : getMessages(this.options.lang);
  }

  _startMessages() {
    this._clearMessageTimer();
    const list = this._messageList();
    if (this._customMessage) this._showMessage(this._customMessage);
    else if (list.length) this._showMessage(list[Math.floor(Math.random() * list.length)]);
    else this._showMessage('');
    if (list.length < 2) return;
    const next = () => {
      // éco-conception : rien ne change tant que l'onglet est caché
      if (this._customMessage || (isBrowser && document.hidden)) return;
      const cur = this._dom.message.textContent;
      let msg;
      do msg = list[Math.floor(Math.random() * list.length)];
      while (msg === cur);
      this._showMessage(msg, true);
    };
    this._msgTimer = setInterval(next, Math.max(800, this.options.messageInterval));
    this._timers.add(this._msgTimer);
  }

  _showMessage(text, animate = false) {
    const el = this._dom.message;
    if (!animate || this._isReduced()) {
      el.textContent = text;
      return;
    }
    el.classList.add('fade');
    this._timeout(() => {
      el.textContent = text;
      el.classList.remove('fade');
    }, 220);
  }

  _clearMessageTimer() {
    if (this._msgTimer) {
      clearInterval(this._msgTimer);
      this._timers.delete(this._msgTimer);
      this._msgTimer = null;
    }
  }

  _announce(text) {
    const live = this._dom?.live;
    if (!live) return;
    live.textContent = '';
    this._timeout(() => (live.textContent = text), 60);
  }

  _handleKey(e) {
    if (!this.isVisible || !this._dom) return;
    const finished = this._state === 'ready' || this._state === 'error';
    if (e.key === 'Escape') {
      if (finished || this.options.dismissible) {
        e.preventDefault();
        this.hide();
      }
      return;
    }
    if (e.key !== 'Tab') return;
    // piège à focus : on reste dans la modale
    const focusables = [this._dom.soundBtn, this._dom.closeBtn, this._dom.enjoy].filter(
      (b) => !b.hidden && !(b === this._dom.enjoy && this._dom.actions.hidden)
    );
    e.preventDefault();
    if (!focusables.length) {
      this._dom.card.focus();
      return;
    }
    const active = this._root.activeElement;
    let i = focusables.indexOf(active);
    i = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
    focusables[i].focus();
  }

  _stopPour() {
    this._sound?.stopPour();
  }

  _lockScroll() {
    if (!this.options.lockScroll || this._scrollLocked) return;
    const el = document.documentElement;
    this._prevOverflow = el.style.overflow;
    el.style.overflow = 'hidden';
    this._scrollLocked = true;
  }

  _unlockScroll() {
    if (!this._scrollLocked) return;
    document.documentElement.style.overflow = this._prevOverflow || '';
    this._scrollLocked = false;
  }

  _timeout(fn, ms) {
    const t = setTimeout(() => {
      this._timers.delete(t);
      fn();
    }, ms);
    this._timers.add(t);
    return t;
  }

  _clearTimers() {
    this._timers.forEach((t) => {
      clearTimeout(t);
      clearInterval(t);
    });
    this._timers.clear();
    this._msgTimer = null;
  }

  _reset() {
    this._clearTimers();
    if (isBrowser) this._unwatchHidden();
    this._lastSample = null;
    this._rate = null;
    this._state = 'idle';
    this._target = 0;
    this._display = 0;
    this._indeterminate = true;
    if (this._dom) this._dom.overlay.classList.remove('state-ready', 'state-error', 'state-loading', 'state-finishing');
    this._readyResolvers.splice(0).forEach((r) => r());
  }

  _emit(event, detail = {}) {
    const payload = { ...detail, loader: this };
    this._listeners[event]?.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(err);
      }
    });
    const cb = this.options['on' + event.charAt(0).toUpperCase() + event.slice(1)];
    if (typeof cb === 'function') cb(payload);
  }
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function now() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
