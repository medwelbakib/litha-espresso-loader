import { describe, it, expect, afterEach, vi } from 'vitest';
import { LithaLoader, brew, defineLithaLoaderElement, DRINKS } from '../src/index.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// animations coupées -> rendu immédiat et déterministe
const make = (opts = {}) => new LithaLoader({ reducedMotion: true, messageInterval: 1000, ...opts });
const q = (loader, sel) => loader.element.shadowRoot.querySelector(sel);

let loaders = [];
const track = (l) => (loaders.push(l), l);

afterEach(() => {
  loaders.forEach((l) => l.destroy());
  loaders = [];
  document.body.innerHTML = '';
  document.documentElement.style.overflow = '';
});

describe('affichage', () => {
  it('ouvre une modale accessible', () => {
    const l = track(make()).show();
    const dialog = q(l, '[role="dialog"]');
    expect(document.body.contains(l.element)).toBe(true);
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(q(l, 'h2').textContent).toBe('Préparation de votre espresso…');
    expect(dialog.getAttribute('aria-busy')).toBe('true');
    expect(l.state).toBe('loading');
    expect(l.isVisible).toBe(true);
  });

  it('dessine la machine aux couleurs Litha', () => {
    const l = track(make()).show();
    expect(q(l, 'svg.machine')).not.toBeNull();
    expect(q(l, '.brand').textContent).toBe('LITHA');
  });

  it('bloque le scroll puis le restaure', async () => {
    const l = track(make()).show();
    expect(document.documentElement.style.overflow).toBe('hidden');
    await l.hide();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('rend le focus à l’élément précédent', async () => {
    const btn = document.createElement('button');
    document.body.appendChild(btn);
    btn.focus();
    const l = track(make()).show();
    await l.hide();
    expect(document.activeElement).toBe(btn);
    expect(document.body.contains(l.element)).toBe(false);
  });

  it('est réutilisable après fermeture', async () => {
    const l = track(make());
    l.show();
    await l.hide();
    l.show({ progress: 30 });
    expect(l.state).toBe('loading');
    expect(l.progress).toBe(30);
  });
});

describe('progression', () => {
  it('mode indéterminé par défaut, sans aria-valuenow', () => {
    const l = track(make()).show();
    const bar = q(l, '[role="progressbar"]');
    expect(l.progress).toBeNull();
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.getAttribute('aria-valuetext')).toBe('Chargement en cours');
  });

  it('progression réelle bornée entre 0 et 100', async () => {
    const l = track(make()).show();
    l.setProgress(42);
    expect(l.progress).toBe(42);
    await wait(40);
    expect(q(l, '[role="progressbar"]').getAttribute('aria-valuenow')).toBe('42');
    expect(q(l, '.display').textContent).toBe('42%');
    l.setProgress(250);
    expect(l.progress).toBe(100);
    l.setProgress(-5);
    expect(l.progress).toBe(0);
  });

  it('le verre se remplit avec la progression', async () => {
    const l = track(make({ drink: 'lungo' })).show({ progress: 0 });
    const rect = q(l, '.liquid rect');
    l.setProgress(50);
    await wait(40);
    const h50 = Number(rect.getAttribute('height'));
    l.setProgress(90);
    await wait(40);
    const h90 = Number(rect.getAttribute('height'));
    expect(h50).toBeGreaterThan(0);
    expect(h90).toBeGreaterThan(h50);
  });

  it('setProgress affiche le loader s’il est caché', () => {
    const l = track(make());
    l.setProgress(10);
    expect(l.isVisible).toBe(true);
    expect(l.progress).toBe(10);
  });

  it('émet des événements progress', () => {
    const l = track(make()).show();
    const fn = vi.fn();
    l.on('progress', fn);
    l.setProgress(20);
    expect(fn).toHaveBeenCalledWith(expect.objectContaining({ progress: 20 }));
  });
});

describe('fin de chargement', () => {
  it('done() sert le café puis se ferme automatiquement', async () => {
    const onReady = vi.fn();
    const onHide = vi.fn();
    const l = track(make({ autoClose: 20, onReady, onHide })).show();
    await l.done();
    expect(l.state).toBe('ready');
    expect(onReady).toHaveBeenCalled();
    expect(q(l, 'h2').textContent).toBe('Votre espresso est prêt !');
    expect(q(l, '.actions').hidden).toBe(false);
    expect(q(l, '[role="dialog"]').getAttribute('aria-busy')).toBe('false');
    await wait(60);
    expect(onHide).toHaveBeenCalled();
    expect(l.state).toBe('idle');
  });

  it('autoClose: false attend un clic sur « Déguster »', async () => {
    const l = track(make({ autoClose: false })).show();
    await l.done();
    await wait(30);
    expect(l.isVisible).toBe(true);
    q(l, '.enjoy').click();
    await wait(10);
    expect(l.isVisible).toBe(false);
  });

  it('Échap ferme une fois prêt, pas pendant le chargement', async () => {
    const l = track(make({ autoClose: false })).show();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(l.isVisible).toBe(true);
    await l.done();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wait(10);
    expect(l.isVisible).toBe(false);
  });

  it('delay : rien ne s’affiche si le chargement finit avant', async () => {
    const onShow = vi.fn();
    const l = track(make({ delay: 50, onShow }));
    l.show();
    await l.done();
    await wait(80);
    expect(onShow).not.toHaveBeenCalled();
    expect(document.querySelector('[data-litha-loader]')).toBeNull();
  });

  it('fail() affiche un état d’erreur fermable', () => {
    const l = track(make()).show();
    l.fail('Serveur indisponible');
    expect(l.state).toBe('error');
    expect(q(l, '.message').textContent).toBe('Serveur indisponible');
    expect(q(l, '.close').hidden).toBe(false);
  });
});

describe('track / brew', () => {
  it('track() renvoie le résultat de la promesse', async () => {
    const l = track(make({ autoClose: 0 }));
    const result = await l.track(wait(10).then(() => 'données'));
    expect(result).toBe('données');
    expect(l.state).toBe('ready');
  });

  it('track() passe en erreur et relance l’exception', async () => {
    const l = track(make());
    await expect(l.track(Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    expect(l.state).toBe('error');
  });

  it('brew() raccourci', async () => {
    const v = await brew(Promise.resolve(7), { reducedMotion: true, autoClose: 0 });
    expect(v).toBe(7);
  });
});

describe('personnalisation', () => {
  it('applique les couleurs personnalisées', () => {
    const l = track(make({ colors: { accent: '#ff0000', primaryDark: '#000' } })).show();
    const overlay = q(l, '.overlay');
    expect(overlay.style.getPropertyValue('--litha-accent')).toBe('#ff0000');
    expect(overlay.style.getPropertyValue('--litha-primary-dark')).toBe('#000');
  });

  it('boissons à plusieurs couches', () => {
    const l = track(make({ drink: 'cappuccino' })).show();
    expect(q(l, '.liquid').querySelectorAll('rect')).toHaveLength(DRINKS.cappuccino.layers.length);
    l.setDrink('espresso');
    expect(q(l, 'h2').textContent).toContain('espresso');
  });

  it('boisson personnalisée', () => {
    const l = track(
      make({ drink: { name: 'thé matcha', layers: [{ color: '#7fb446', portion: 1 }] } })
    ).show();
    expect(q(l, 'h2').textContent).toBe('Préparation de votre thé matcha…');
    expect(q(l, '.liquid rect').getAttribute('fill')).toBe('#7fb446');
  });

  it('messages personnalisés et setMessage', () => {
    const l = track(make({ messages: ['Un instant…'] })).show();
    expect(q(l, '.message').textContent).toBe('Un instant…');
    l.setMessage('Presque fini');
    expect(q(l, '.message').textContent).toBe('Presque fini');
  });

  it('messages rotatifs', async () => {
    const l = track(make({ messages: ['A', 'B'], messageInterval: 800 })).show();
    const first = q(l, '.message').textContent;
    await wait(900);
    expect(q(l, '.message').textContent).not.toBe(first);
  });

  it('langue anglaise', () => {
    const l = track(make({ lang: 'en', drink: 'lungo' })).show();
    expect(q(l, 'h2').textContent).toBe('Brewing your lungo…');
  });

  it('thème sombre forcé', () => {
    const l = track(make({ theme: 'dark' })).show();
    expect(q(l, '.overlay').classList.contains('dark')).toBe(true);
  });
});

describe('accessibilité et sobriété', () => {
  it('reduced motion ajoute la classe .reduced', () => {
    const l = track(make()).show();
    expect(q(l, '.overlay').classList.contains('reduced')).toBe(true);
  });

  it('suit prefers-reduced-motion en mode auto', () => {
    const spy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener() {},
      removeEventListener() {}
    }));
    const l = track(new LithaLoader()).show();
    expect(q(l, '.overlay').classList.contains('reduced')).toBe(true);
    spy.mockRestore();
  });

  it('le son est désactivé par défaut (aucun AudioContext créé)', () => {
    const AC = vi.fn();
    window.AudioContext = AC;
    const l = track(make()).show();
    expect(AC).not.toHaveBeenCalled();
    const btn = q(l, '.sound');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('Activer le son');
    delete window.AudioContext;
  });

  it('bouton de fermeture visible seulement si dismissible', () => {
    const a = track(make()).show();
    expect(q(a, '.close').hidden).toBe(true);
    const b = track(make({ dismissible: true })).show();
    expect(q(b, '.close').hidden).toBe(false);
  });

  it('piège le focus avec Tab', () => {
    const l = track(make({ dismissible: true })).show();
    const ev = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(l.element.shadowRoot.activeElement).toBe(q(l, '.sound'));
  });

  it('destroy() nettoie tout', () => {
    const l = make();
    l.show();
    l.destroy();
    expect(document.querySelector('[data-litha-loader]')).toBeNull();
    expect(l.state).toBe('idle');
  });
});

describe('Web Component <litha-loader>', () => {
  it('s’ouvre et se ferme via l’attribut open', async () => {
    defineLithaLoaderElement();
    const el = document.createElement('litha-loader');
    el.setAttribute('drink', 'cappuccino');
    document.body.appendChild(el);
    el.loader.update({ reducedMotion: true });
    el.setAttribute('open', '');
    expect(el.loader.isVisible).toBe(true);
    el.setAttribute('progress', '60');
    expect(el.loader.progress).toBe(60);
    el.removeAttribute('open');
    await wait(10);
    expect(el.loader.isVisible).toBe(false);
    el.loader.destroy();
  });

  it('retire open quand le loader se ferme seul', async () => {
    defineLithaLoaderElement();
    const el = document.createElement('litha-loader');
    el.setAttribute('auto-close', '0');
    document.body.appendChild(el);
    el.loader.update({ reducedMotion: true });
    const hidden = vi.fn();
    el.addEventListener('litha-hide', hidden);
    el.setAttribute('open', '');
    await el.done();
    await wait(20);
    expect(hidden).toHaveBeenCalled();
    expect(el.hasAttribute('open')).toBe(false);
    el.loader.destroy();
  });
});

describe('effets et confort (v1.1)', () => {
  it('surface ondulée et cœur de vapeur présents', () => {
    const l = track(make()).show({ progress: 50 });
    expect(q(l, '.wave')).not.toBeNull();
    expect(q(l, '.bubbles circle')).not.toBeNull();
    expect(q(l, '.heart')).not.toBeNull();
  });

  it('estime le temps restant à partir de la vitesse réelle', async () => {
    const l = track(make()).show({ progress: 0 });
    l.setProgress(10);
    await wait(100);
    l.setProgress(20);
    await wait(100);
    l.setProgress(30);
    expect(l.eta).toBeGreaterThan(0.2);
    expect(l.eta).toBeLessThan(3);
    await wait(40);
    expect(q(l, '.pct').textContent).toMatch(/30 %/);
  });

  it('pas d’estimation en mode indéterminé', () => {
    const l = track(make()).show();
    expect(l.eta).toBeNull();
  });

  it('onglet caché : titre « prêt » puis fermeture au retour', async () => {
    const hiddenSpy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.title = 'Mon app';
    const l = track(make({ autoClose: 0 })).show();
    await l.done();
    expect(document.title).toBe('☕ Votre espresso est prêt !');
    await wait(20);
    expect(l.state).toBe('ready'); // pas fermé tant que l'onglet est caché
    hiddenSpy.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await wait(20);
    expect(document.title).toBe('Mon app');
    expect(l.state).toBe('idle');
    hiddenSpy.mockRestore();
  });

  it('vibration seulement si haptics', async () => {
    const vibrate = vi.fn();
    navigator.vibrate = vibrate;
    const a = track(make({ autoClose: false })).show();
    await a.done();
    expect(vibrate).not.toHaveBeenCalled();
    const b = track(make({ autoClose: false, haptics: true })).show();
    await b.done();
    expect(vibrate).toHaveBeenCalled();
    delete navigator.vibrate;
  });
});

describe('LithaLoader.watchFetch', () => {
  it('affiche le loader pour une requête lente puis le ferme', async () => {
    const original = window.fetch;
    window.fetch = () => wait(80).then(() => new Response('ok'));
    const stop = LithaLoader.watchFetch({ delay: 20, autoClose: 0, reducedMotion: true });
    const p = fetch('/api/slow');
    await wait(40);
    expect(stop.loader.isVisible).toBe(true);
    await p;
    await wait(30);
    expect(stop.loader.isVisible).toBe(false);
    stop();
    expect(window.fetch).not.toBe(undefined);
    window.fetch = original;
  });

  it('requête rapide : rien ne s’affiche ; filter ignore certaines URL', async () => {
    const original = window.fetch;
    window.fetch = () => wait(60).then(() => new Response('ok'));
    const onShow = vi.fn();
    const stop = LithaLoader.watchFetch({ delay: 200, reducedMotion: true, onShow, filter: (url) => !url.includes('/ping') });
    await fetch('/api/fast');
    await fetch('/ping');
    await wait(250);
    expect(onShow).not.toHaveBeenCalled();
    stop();
    window.fetch = original;
  });

  it('stop() restaure fetch', () => {
    const original = window.fetch;
    const stop = LithaLoader.watchFetch();
    expect(window.fetch).not.toBe(original);
    stop();
    expect(window.fetch).toBe(original);
  });
});

describe('onglet caché pendant la fin', () => {
  it('done() dans un onglet caché sert le café sans attendre requestAnimationFrame', async () => {
    const l = track(make({ autoClose: false })).show({ progress: 40 });
    const spy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(() => 1); // rAF gelé
    await l.done();
    expect(l.state).toBe('ready');
    raf.mockRestore();
    spy.mockRestore();
  });

  it('onglet masqué pendant le remplissage final : termine immédiatement', async () => {
    const l = track(make({ autoClose: false })).show({ progress: 20 });
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(() => 1);
    const p = l.done();
    expect(l.state).toBe('finishing');
    const spy = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await p;
    expect(l.state).toBe('ready');
    raf.mockRestore();
    spy.mockRestore();
  });
});
