import { useEffect, useMemo, useRef, useState } from 'react';
import { LithaLoader } from 'litha-espresso-loader';
import { CodeTabs } from '../components/CodeBlock.jsx';
import { DRINKS, PRESETS, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLOR_LABELS = { primary: 'Machine', primaryDark: 'Ombres', accent: 'Accent', coffee: 'Café', crema: 'Crema' };
const STATE_LABELS = {
  idle: 'Au repos',
  pending: 'En attente (delay)',
  loading: 'Préparation',
  finishing: 'Finition',
  ready: 'Prêt ☕',
  error: 'Erreur'
};

export default function Playground() {
  const [drink, setDrink] = useState('cappuccino');
  const [mode, setMode] = useState('indeterminate');
  const [progress, setProgress] = useState(35);
  const [display, setDisplay] = useState('inline');
  const [lang, setLang] = useState('fr');
  const [title, setTitle] = useState('');
  const [messages, setMessages] = useState('');
  const [colors, setColors] = useState(PRESETS.Litha);
  const [theme, setTheme] = useState('auto');
  const [sound, setSound] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [beans, setBeans] = useState(true);
  const [autoClose, setAutoClose] = useState('1500');
  const [dismissible, setDismissible] = useState(false);
  const [state, setState] = useState('idle');
  const [log, setLog] = useState([]);

  const preview = useRef(null);
  const loaderRef = useRef(null);
  const simRef = useRef(0);

  const options = useMemo(() => {
    const msgs = messages.split('\n').map((s) => s.trim()).filter(Boolean);
    return {
      drink,
      lang,
      title: title.trim() || null,
      messages: msgs.length ? msgs : null,
      colors,
      theme,
      reducedMotion: reduced ? true : 'auto',
      floatingBeans: beans,
      autoClose: autoClose === '' ? false : Number(autoClose),
      dismissible
    };
  }, [drink, lang, title, messages, colors, theme, reduced, beans, autoClose, dismissible]);

  const optsRef = useRef(options);
  optsRef.current = options;

  // (re)crée le loader quand on change de mode d'affichage
  useEffect(() => {
    const inline = display === 'inline';
    const loader = new LithaLoader({
      ...optsRef.current,
      inline,
      container: inline ? preview.current : null,
      sound
    });
    loaderRef.current = loader;
    const push = (evt) => (e) => {
      setState(loader.state);
      if (evt === 'progress' && e.progress % 10 !== 0) return;
      const t = new Date().toLocaleTimeString('fr-FR');
      setLog((l) => [`${t}  ${evt}${e.progress != null ? ` ${e.progress} %` : ''}`, ...l].slice(0, 30));
    };
    const offs = ['show', 'progress', 'ready', 'error', 'hide'].map((evt) => loader.on(evt, push(evt)));
    if (inline) start(loader);
    return () => {
      simRef.current++;
      offs.forEach((off) => off());
      loader.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display]);

  useEffect(() => {
    loaderRef.current?.update(options);
  }, [options]);

  useEffect(() => {
    loaderRef.current?.setSound(sound);
  }, [sound]);

  function start(loader = loaderRef.current) {
    simRef.current++;
    if (loader.isVisible) loader.hide().then(() => open(loader));
    else open(loader);
  }
  function open(loader) {
    loader.show(mode === 'progress' ? { progress } : {});
    setState(loader.state);
  }

  async function simulate() {
    const id = ++simRef.current;
    const loader = loaderRef.current;
    if (loader.isVisible) await loader.hide();
    if (id !== simRef.current) return;
    setMode('progress');
    loader.show({ progress: 0 });
    let p = 0;
    while (p < 100) {
      await sleep(160 + Math.random() * 200);
      if (id !== simRef.current) return;
      p = Math.min(100, p + 4 + Math.random() * 9);
      setProgress(Math.round(p));
      loader.setProgress(p);
    }
    await loader.done();
    setState(loader.state);
  }

  const onProgress = (v) => {
    setProgress(v);
    const loader = loaderRef.current;
    if (mode === 'progress' && loader?.state === 'loading') loader.setProgress(v);
  };

  const onMode = (m) => {
    setMode(m);
    const loader = loaderRef.current;
    if (loader?.state !== 'loading') return;
    if (m === 'progress') loader.setProgress(progress);
    else loader.setIndeterminate();
  };

  const act = (fn) => () => {
    simRef.current++;
    fn(loaderRef.current);
    setTimeout(() => setState(loaderRef.current?.state), 30);
  };

  const code = useMemo(() => buildSnippets(options, sound, mode, progress), [options, sound, mode, progress]);

  return (
    <div className="wrap playground-page">
      <header className="page-head compact">
        <p className="kicker">Playground</p>
        <h1>Réglez votre machine.</h1>
        <p className="lead">Chaque réglage s'applique en direct. Le code correspondant est généré en bas de page.</p>
      </header>

      <div className="pg-grid">
        <form className="pg-controls card" onSubmit={(e) => e.preventDefault()} aria-label="Réglages du loader">
          <fieldset>
            <legend>Boisson</legend>
            <div className="chips">
              {DRINKS.map((d) => (
                <label key={d.id} className={`chip ${drink === d.id ? 'on' : ''}`}>
                  <input type="radio" name="drink" value={d.id} checked={drink === d.id} onChange={() => setDrink(d.id)} />
                  <span aria-hidden="true">{d.emoji}</span> {d.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Chargement</legend>
            <div className="seg" role="radiogroup" aria-label="Type de chargement">
              <label className={mode === 'indeterminate' ? 'on' : ''}>
                <input type="radio" name="mode" checked={mode === 'indeterminate'} onChange={() => onMode('indeterminate')} />
                Indéterminé
              </label>
              <label className={mode === 'progress' ? 'on' : ''}>
                <input type="radio" name="mode" checked={mode === 'progress'} onChange={() => onMode('progress')} />
                Progression réelle
              </label>
            </div>
            <label className="range">
              <span>
                Progression <output>{progress} %</output>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                disabled={mode !== 'progress'}
                onChange={(e) => onProgress(Number(e.target.value))}
              />
            </label>
          </fieldset>

          <fieldset>
            <legend>Couleurs</legend>
            <div className="chips">
              {Object.keys(PRESETS).map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`chip ${colors === PRESETS[name] ? 'on' : ''}`}
                  aria-pressed={colors === PRESETS[name]}
                  onClick={() => setColors(PRESETS[name])}
                >
                  <span className="swatch" style={{ background: PRESETS[name].primary, borderColor: PRESETS[name].accent }} />
                  {name}
                </button>
              ))}
            </div>
            <div className="colors">
              {Object.keys(COLOR_LABELS).map((k) => (
                <label key={k}>
                  <input type="color" value={colors[k]} onChange={(e) => setColors({ ...colors, [k]: e.target.value })} />
                  {COLOR_LABELS[k]}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Textes</legend>
            <label>
              Titre
              <input type="text" value={title} placeholder="Préparation de votre cappuccino…" onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>
              Messages (un par ligne, vide = humour par défaut)
              <textarea value={messages} rows={3} placeholder={'Connexion au serveur…\nRécupération des données…'} onChange={(e) => setMessages(e.target.value)} />
            </label>
            <label>
              Langue
              <select value={lang} onChange={(e) => setLang(e.target.value)}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </label>
          </fieldset>

          <fieldset>
            <legend>Comportement</legend>
            <label>
              Thème
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="auto">Auto (système)</option>
                <option value="light">Clair</option>
                <option value="dark">Sombre</option>
              </select>
            </label>
            <label>
              Fermeture auto après « prêt » (ms, vide = manuelle)
              <input type="number" min="0" step="100" value={autoClose} onChange={(e) => setAutoClose(e.target.value)} />
            </label>
            <label className="check">
              <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} /> Son (écoulement + ding)
            </label>
            <label className="check">
              <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} /> Forcer « réduire les animations »
            </label>
            <label className="check">
              <input type="checkbox" checked={beans} onChange={(e) => setBeans(e.target.checked)} /> Grains flottants
            </label>
            <label className="check">
              <input type="checkbox" checked={dismissible} onChange={(e) => setDismissible(e.target.checked)} /> Fermable pendant le chargement
            </label>
          </fieldset>
        </form>

        <section className="pg-preview" aria-label="Aperçu">
          <div className="pg-toolbar">
            <div className="seg" role="radiogroup" aria-label="Affichage">
              <label className={display === 'inline' ? 'on' : ''}>
                <input type="radio" name="display" checked={display === 'inline'} onChange={() => setDisplay('inline')} />
                Dans l'aperçu
              </label>
              <label className={display === 'modal' ? 'on' : ''}>
                <input type="radio" name="display" checked={display === 'modal'} onChange={() => setDisplay('modal')} />
                En modale
              </label>
            </div>
            <span className={`status st-${state}`} role="status">
              {STATE_LABELS[state] || state}
            </span>
          </div>

          <div className="pg-stage" ref={preview}>
            <div className="pg-idle">
              <p>{display === 'modal' ? 'Le loader s’ouvrira en plein écran.' : 'Machine au repos.'}</p>
              <button type="button" className="btn" onClick={() => start()}>
                Démarrer
              </button>
            </div>
          </div>

          <div className="pg-actions">
            <button type="button" className="btn" onClick={() => start()}>
              ▶ Démarrer
            </button>
            <button type="button" className="btn ghost" onClick={simulate}>
              ⚡ Simuler un chargement
            </button>
            <button type="button" className="btn ghost" onClick={act((l) => l.done())}>
              ✓ Terminer
            </button>
            <button type="button" className="btn ghost" onClick={act((l) => l.fail('Le serveur a renversé son café.'))}>
              ✕ Erreur
            </button>
            <button type="button" className="btn ghost" onClick={act((l) => l.hide())}>
              ■ Arrêter
            </button>
          </div>

          <details className="pg-log">
            <summary>Journal des événements ({log.length})</summary>
            <ol>
              {log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          </details>
        </section>
      </div>

      <section className="section" aria-labelledby="gen">
        <h2 id="gen">Code généré</h2>
        <p className="sub">Copiez-le tel quel dans votre projet.</p>
        <CodeTabs tabs={code} label="Code généré" />
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- code */
function buildSnippets(o, sound, mode, progress) {
  const opts = {};
  if (o.drink !== 'espresso') opts.drink = o.drink;
  if (o.lang !== 'fr') opts.lang = o.lang;
  if (o.title) opts.title = o.title;
  if (o.messages) opts.messages = o.messages;
  if (o.colors !== PRESETS.Litha) opts.colors = o.colors;
  if (o.theme !== 'auto') opts.theme = o.theme;
  if (o.reducedMotion === true) opts.reducedMotion = true;
  if (!o.floatingBeans) opts.floatingBeans = false;
  if (o.autoClose !== 1500) opts.autoClose = o.autoClose;
  if (o.dismissible) opts.dismissible = true;
  if (sound) opts.sound = true;

  const obj = toJs(opts, 0);
  const showCall = mode === 'progress' ? `loader.show({ progress: 0 });\nloader.setProgress(${progress});` : 'loader.show();';

  const js = `import { LithaLoader } from '${PKG}';

const loader = new LithaLoader(${obj});

${showCall}
// ... votre chargement ...
await loader.done();      // ou loader.hide() pour fermer sans animation`;

  const reactProps = Object.entries(opts)
    .map(([k, v]) => (typeof v === 'string' ? `${k}="${v}"` : `${k}={${toJs(v, 2)}}`))
    .join('\n    ');

  const react = `import { useState } from 'react';
import { CoffeeLoader } from '${PKG}/react';

export function Page() {
  const [loading, setLoading] = useState(true);
  return (
    <CoffeeLoader
      open={loading}
      progress={${mode === 'progress' ? progress : 'null'}}${reactProps ? '\n    ' + reactProps : ''}
      onHide={() => console.log('café servi')}
    />
  );
}`;

  const vueOpts = { ...opts };
  delete vueOpts.drink;
  const vue = `<script setup>
import { ref } from 'vue';
import { CoffeeLoader } from '${PKG}/vue';

const loading = ref(true);
const options = ${toJs(vueOpts, 0)};
</script>

<template>
  <CoffeeLoader
    :open="loading"
    :progress="${mode === 'progress' ? progress : 'null'}"
    drink="${o.drink}"
    :options="options"
  />
</template>`;

  const attrs = [`drink="${o.drink}"`];
  if (mode === 'progress') attrs.push(`progress="${progress}"`);
  if (o.lang !== 'fr') attrs.push(`lang="${o.lang}"`);
  if (o.title) attrs.push(`title="${o.title}"`);
  if (o.theme !== 'auto') attrs.push(`theme="${o.theme}"`);
  if (o.autoClose !== 1500) attrs.push(`auto-close="${o.autoClose}"`);
  if (o.dismissible) attrs.push('dismissible');
  const html = `<script src="https://unpkg.com/${PKG}/dist/litha-loader.iife.js"></script>

<litha-loader id="coffee" open ${attrs.join(' ')}></litha-loader>

<script>
  const el = document.getElementById('coffee');${opts.colors || opts.messages ? `\n  el.options = ${toJs({ colors: opts.colors, messages: opts.messages }, 1)};` : ''}
  // plus tard : el.setAttribute('done', '')  ou  el.removeAttribute('open')
</script>`;

  return [
    { title: 'JavaScript', lang: 'js', code: js, file: 'main.js' },
    { title: 'React', lang: 'js', code: react, file: 'Page.jsx' },
    { title: 'Vue', lang: 'js', code: vue, file: 'Page.vue' },
    { title: 'HTML / CDN', lang: 'html', code: html, file: 'index.html' }
  ];
}

function toJs(value, depth) {
  const pad = '  '.repeat(depth + 1);
  const end = '  '.repeat(depth);
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return `[${value.map((v) => toJs(v, depth + 1)).join(', ')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    if (!entries.length) return '{}';
    return `{\n${entries.map(([k, v]) => `${pad}${k}: ${toJs(v, depth + 1)}`).join(',\n')}\n${end}}`;
  }
  if (typeof value === 'string') return `'${value.replace(/'/g, "\\'")}'`;
  return String(value);
}
