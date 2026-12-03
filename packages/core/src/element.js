import { LithaLoader } from './loader.js';

const ATTRS = ['open', 'progress', 'drink', 'lang', 'done', 'title', 'auto-close', 'dismissible', 'theme'];

/**
 * Déclare le Web Component <litha-loader> (utilisable dans Angular, Svelte, HTML pur…).
 *
 *   <litha-loader open drink="cappuccino" progress="40"></litha-loader>
 */
export function defineLithaLoaderElement(tag = 'litha-loader') {
  if (typeof window === 'undefined' || !window.customElements || customElements.get(tag)) return;

  class LithaLoaderElement extends HTMLElement {
    static get observedAttributes() {
      return ATTRS;
    }

    constructor() {
      super();
      this.loader = new LithaLoader(this._readOptions());
      const fwd = (name) => (detail) => {
        if (name === 'hide') this._sync(() => this.removeAttribute('open'));
        this.dispatchEvent(new CustomEvent(`litha-${name}`, { detail, bubbles: true, composed: true }));
      };
      ['show', 'progress', 'ready', 'error', 'hide'].forEach((n) => this.loader.on(n, fwd(n)));
    }

    /** Options riches (couleurs, messages…) via la propriété JS. */
    set options(opts) {
      this.loader.update(opts || {});
    }
    get options() {
      return this.loader.options;
    }

    connectedCallback() {
      this.style.display = 'none';
      this.loader.update(this._readOptions());
      if (this.hasAttribute('open')) this._applyOpen();
    }

    disconnectedCallback() {
      this.loader.hide();
    }

    attributeChangedCallback(name, oldValue, value) {
      if (this._syncing || oldValue === value || !this.isConnected) return;
      switch (name) {
        case 'open':
          if (value === null) this.loader.hide();
          else this._applyOpen();
          break;
        case 'progress':
          if (value === null || value === '') this.loader.setIndeterminate();
          else if (this.hasAttribute('open')) this.loader.setProgress(Number(value));
          break;
        case 'done':
          if (value !== null) this.loader.done();
          break;
        case 'drink':
          this.loader.setDrink(value || 'espresso');
          break;
        default:
          this.loader.update(this._readOptions());
      }
    }

    show(o) {
      this.setAttribute('open', '');
      return this.loader.show(o);
    }
    hide() {
      return this.loader.hide();
    }
    done(m) {
      return this.loader.done(m);
    }
    fail(m) {
      return this.loader.fail(m);
    }
    setProgress(v) {
      return this.loader.setProgress(v);
    }

    _applyOpen() {
      const p = this.getAttribute('progress');
      this.loader.show(p !== null && p !== '' ? { progress: Number(p) } : {});
      if (this.hasAttribute('done')) this.loader.done();
    }

    _sync(fn) {
      this._syncing = true;
      try {
        fn();
      } finally {
        this._syncing = false;
      }
    }

    _readOptions() {
      const o = {};
      const a = (n) => this.getAttribute(n);
      if (a('drink')) o.drink = a('drink');
      if (a('lang')) o.lang = a('lang');
      if (a('title')) o.title = a('title');
      if (a('theme')) o.theme = a('theme');
      if (a('auto-close') !== null) o.autoClose = a('auto-close') === 'false' ? false : Number(a('auto-close'));
      if (this.hasAttribute('dismissible')) o.dismissible = true;
      return o;
    }
  }

  customElements.define(tag, LithaLoaderElement);
}
