import { useEffect, useMemo, useRef, useState } from 'react';
import { LithaLoader } from 'litha-espresso-loader';
import { CodeTabs } from '../components/CodeBlock.jsx';
import { useLang } from '../i18n.jsx';
import { DRINKS, PRESETS, PRESET_LABELS, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLOR_LABELS = {
  primary: { fr: 'Machine', en: 'Machine' },
  primaryDark: { fr: 'Ombres', en: 'Shadows' },
  accent: { fr: 'Accent', en: 'Accent' },
  coffee: { fr: 'Café', en: 'Coffee' },
  crema: { fr: 'Crema', en: 'Crema' }
};
const STATE_LABELS = {
  idle: { fr: 'Au repos', en: 'Idle' },
  pending: { fr: 'En attente (delay)', en: 'Waiting (delay)' },
  loading: { fr: 'Préparation', en: 'Brewing' },
  finishing: { fr: 'Finition', en: 'Finishing' },
  ready: { fr: 'Prêt ☕', en: 'Ready ☕' },
  error: { fr: 'Erreur', en: 'Error' }
};

export default function Playground() {
  const { lang: siteLang, t } = useLang();
  const [drink, setDrink] = useState('cappuccino');
  const [mode, setMode] = useState('indeterminate');
  const [progress, setProgress] = useState(35);
  const [display, setDisplay] = useState('inline');
  const [lang, setLang] = useState(siteLang);
  const [title, setTitle] = useState('');
  const [messages, setMessages] = useState('');
  const [colors, setColors] = useState(PRESETS.Litha);
  const [theme, setTheme] = useState('auto');
  const [sound, setSound] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [beans, setBeans] = useState(true);
  const [haptics, setHaptics] = useState(false);
  const [autoClose, setAutoClose] = useState('1500');
  const [dismissible, setDismissible] = useState(false);
  const [state, setState] = useState('idle');
  const [log, setLog] = useState([]);

  const preview = useRef(null);
  const loaderRef = useRef(null);
  const simRef = useRef(0);

  // la langue du loader suit celle du site
  useEffect(() => setLang(siteLang), [siteLang]);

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
      haptics,
      autoClose: autoClose === '' ? false : Number(autoClose),
      dismissible
    };
  }, [drink, lang, title, messages, colors, theme, reduced, beans, haptics, autoClose, dismissible]);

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
      const time = new Date().toLocaleTimeString();
      setLog((l) => [`${time}  ${evt}${e.progress != null ? ` ${e.progress} %` : ''}`, ...l].slice(0, 30));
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

  const code = useMemo(
    () => buildSnippets(options, sound, mode, progress, siteLang, t),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [options, sound, mode, progress, siteLang]
  );

  return (
    <div className="wrap playground-page">
      <header className="page-head compact">
        <p className="kicker">Playground</p>
        <h1>{t({ fr: 'Réglez votre machine.', en: 'Tune your machine.' })}</h1>
        <p className="lead">
          {t({
            fr: "Chaque réglage s'applique en direct. Le code correspondant est généré en bas de page.",
            en: 'Every setting applies live. The matching code is generated at the bottom of the page.'
          })}
        </p>
      </header>

      <div className="pg-grid">
        <form className="pg-controls card" onSubmit={(e) => e.preventDefault()} aria-label={t({ fr: 'Réglages du loader', en: 'Loader settings' })}>
          <fieldset>
            <legend>{t({ fr: 'Boisson', en: 'Drink' })}</legend>
            <div className="chips">
              {DRINKS.map((d) => (
                <label key={d.id} className={`chip ${drink === d.id ? 'on' : ''}`}>
                  <input type="radio" name="drink" value={d.id} checked={drink === d.id} onChange={() => setDrink(d.id)} />
                  <span aria-hidden="true">{d.emoji}</span> {t(d.label)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t({ fr: 'Chargement', en: 'Loading' })}</legend>
            <div className="seg" role="radiogroup" aria-label={t({ fr: 'Type de chargement', en: 'Loading type' })}>
              <label className={mode === 'indeterminate' ? 'on' : ''}>
                <input type="radio" name="mode" checked={mode === 'indeterminate'} onChange={() => onMode('indeterminate')} />
                {t({ fr: 'Indéterminé', en: 'Indeterminate' })}
              </label>
              <label className={mode === 'progress' ? 'on' : ''}>
                <input type="radio" name="mode" checked={mode === 'progress'} onChange={() => onMode('progress')} />
                {t({ fr: 'Progression réelle', en: 'Real progress' })}
              </label>
            </div>
            <label className="range">
              <span>
                {t({ fr: 'Progression', en: 'Progress' })} <output>{progress} %</output>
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
            <legend>{t({ fr: 'Couleurs', en: 'Colours' })}</legend>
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
                  {t(PRESET_LABELS[name])}
                </button>
              ))}
            </div>
            <div className="colors">
              {Object.keys(COLOR_LABELS).map((k) => (
                <label key={k}>
                  <input type="color" value={colors[k]} onChange={(e) => setColors({ ...colors, [k]: e.target.value })} />
                  {t(COLOR_LABELS[k])}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t({ fr: 'Textes', en: 'Texts' })}</legend>
            <label>
              {t({ fr: 'Titre', en: 'Title' })}
              <input
                type="text"
                value={title}
                placeholder={t({ fr: 'Préparation de votre cappuccino…', en: 'Brewing your cappuccino…' })}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label>
              {t({ fr: 'Messages (un par ligne, vide = humour par défaut)', en: 'Messages (one per line, empty = default jokes)' })}
              <textarea
                value={messages}
                rows={3}
                placeholder={t({ fr: 'Connexion au serveur…\nRécupération des données…', en: 'Connecting to the server…\nFetching data…' })}
                onChange={(e) => setMessages(e.target.value)}
              />
            </label>
            <label>
              {t({ fr: 'Langue du loader', en: 'Loader language' })}
              <select value={lang} onChange={(e) => setLang(e.target.value)}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </label>
          </fieldset>

          <fieldset>
            <legend>{t({ fr: 'Comportement', en: 'Behaviour' })}</legend>
            <label>
              {t({ fr: 'Thème', en: 'Theme' })}
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="auto">{t({ fr: 'Auto (système)', en: 'Auto (system)' })}</option>
                <option value="light">{t({ fr: 'Clair', en: 'Light' })}</option>
                <option value="dark">{t({ fr: 'Sombre', en: 'Dark' })}</option>
              </select>
            </label>
            <label>
              {t({ fr: 'Fermeture auto après « prêt » (ms, vide = manuelle)', en: 'Auto-close after “ready” (ms, empty = manual)' })}
              <input type="number" min="0" step="100" value={autoClose} onChange={(e) => setAutoClose(e.target.value)} />
            </label>
            <label className="check">
              <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />{' '}
              {t({ fr: 'Son (écoulement + ding)', en: 'Sound (pouring + ding)' })}
            </label>
            <label className="check">
              <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />{' '}
              {t({ fr: 'Forcer « réduire les animations »', en: 'Force “reduce motion”' })}
            </label>
            <label className="check">
              <input type="checkbox" checked={beans} onChange={(e) => setBeans(e.target.checked)} />{' '}
              {t({ fr: 'Grains flottants', en: 'Floating beans' })}
            </label>
            <label className="check">
              <input type="checkbox" checked={haptics} onChange={(e) => setHaptics(e.target.checked)} />{' '}
              {t({ fr: 'Vibration (mobile)', en: 'Vibration (mobile)' })}
            </label>
            <label className="check">
              <input type="checkbox" checked={dismissible} onChange={(e) => setDismissible(e.target.checked)} />{' '}
              {t({ fr: 'Fermable pendant le chargement', en: 'Closable while loading' })}
            </label>
          </fieldset>
        </form>

        <section className="pg-preview" aria-label={t({ fr: 'Aperçu', en: 'Preview' })}>
          <div className="pg-toolbar">
            <div className="seg" role="radiogroup" aria-label={t({ fr: 'Affichage', en: 'Display' })}>
              <label className={display === 'inline' ? 'on' : ''}>
                <input type="radio" name="display" checked={display === 'inline'} onChange={() => setDisplay('inline')} />
                {t({ fr: "Dans l'aperçu", en: 'In the preview' })}
              </label>
              <label className={display === 'modal' ? 'on' : ''}>
                <input type="radio" name="display" checked={display === 'modal'} onChange={() => setDisplay('modal')} />
                {t({ fr: 'En modale', en: 'As a modal' })}
              </label>
            </div>
            <span className={`status st-${state}`} role="status">
              {t(STATE_LABELS[state]) || state}
            </span>
          </div>

          <div className="pg-stage" ref={preview}>
            <div className="pg-idle">
              <p>
                {display === 'modal'
                  ? t({ fr: 'Le loader s’ouvrira en plein écran.', en: 'The loader will open full screen.' })
                  : t({ fr: 'Machine au repos.', en: 'Machine idle.' })}
              </p>
              <button type="button" className="btn" onClick={() => start()}>
                {t({ fr: 'Démarrer', en: 'Start' })}
              </button>
            </div>
          </div>

          <div className="pg-actions">
            <button type="button" className="btn" onClick={() => start()}>
              ▶ {t({ fr: 'Démarrer', en: 'Start' })}
            </button>
            <button type="button" className="btn ghost" onClick={simulate}>
              ⚡ {t({ fr: 'Simuler un chargement', en: 'Simulate a load' })}
            </button>
            <button type="button" className="btn ghost" onClick={act((l) => l.done())}>
              ✓ {t({ fr: 'Terminer', en: 'Finish' })}
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={act((l) => l.fail(t({ fr: 'Le serveur a renversé son café.', en: 'The server spilled its coffee.' })))}
            >
              ✕ {t({ fr: 'Erreur', en: 'Error' })}
            </button>
            <button type="button" className="btn ghost" onClick={act((l) => l.hide())}>
              ■ {t({ fr: 'Arrêter', en: 'Stop' })}
            </button>
          </div>

          <details className="pg-log">
            <summary>
              {t({ fr: 'Journal des événements', en: 'Event log' })} ({log.length})
            </summary>
            <ol>
              {log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          </details>
        </section>
      </div>

      <section className="section" aria-labelledby="gen">
        <h2 id="gen">{t({ fr: 'Code généré', en: 'Generated code' })}</h2>
        <p className="sub">{t({ fr: 'Copiez-le tel quel dans votre projet.', en: 'Copy it as is into your project.' })}</p>
        <CodeTabs tabs={code} label={t({ fr: 'Code généré', en: 'Generated code' })} />
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- code */
function buildSnippets(o, sound, mode, progress, siteLang, t) {
  const opts = {};
  if (o.drink !== 'espresso') opts.drink = o.drink;
  if (o.lang !== 'fr') opts.lang = o.lang;
  if (o.title) opts.title = o.title;
  if (o.messages) opts.messages = o.messages;
  if (o.colors !== PRESETS.Litha) opts.colors = o.colors;
  if (o.theme !== 'auto') opts.theme = o.theme;
  if (o.reducedMotion === true) opts.reducedMotion = true;
  if (!o.floatingBeans) opts.floatingBeans = false;
  if (o.haptics) opts.haptics = true;
  if (o.autoClose !== 1500) opts.autoClose = o.autoClose;
  if (o.dismissible) opts.dismissible = true;
  if (sound) opts.sound = true;

  const obj = toJs(opts, 0);
  const showCall = mode === 'progress' ? `loader.show({ progress: 0 });\nloader.setProgress(${progress});` : 'loader.show();';

  const js = `import { LithaLoader } from '${PKG}';

const loader = new LithaLoader(${obj});

${showCall}
${t({ fr: '// ... votre chargement ...', en: '// ... your loading ...' })}
await loader.done();      ${t({ fr: '// ou loader.hide() pour fermer sans animation', en: '// or loader.hide() to close without animation' })}`;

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
      onHide={() => console.log('${t({ fr: 'café servi', en: 'coffee served' })}')}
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
  ${t({ fr: "// plus tard : el.setAttribute('done', '')  ou  el.removeAttribute('open')", en: "// later: el.setAttribute('done', '')  or  el.removeAttribute('open')" })}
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
