import { useState } from 'react';
import { LithaLoader, brew } from 'litha-espresso-loader';
import CodeBlock from '../components/CodeBlock.jsx';
import { useLang } from '../i18n.jsx';
import { EXAMPLE_SITE_URL, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const once = (loader) => loader.on('hide', () => loader.destroy());

/** Chaque exemple : textes FR/EN, code affiché, et run(lang, t, setResult) qui l'exécute vraiment. */
const EXAMPLES = [
  {
    id: 'fetch',
    title: { fr: 'Téléchargement avec progression réelle', en: 'Download with real progress' },
    text: { fr: 'loader.fetch() lit le flux de la réponse et fait avancer le verre octet par octet.', en: 'loader.fetch() reads the response stream and fills the glass byte by byte.' },
    code: (t) => `const loader = new LithaLoader({ drink: 'cappuccino', title: '${t({ fr: 'Téléchargement…', en: 'Downloading…' })}' });
const res = await loader.fetch('https://picsum.photos/2400/1350');
const image = URL.createObjectURL(await res.blob());`,
    async run(lang, t, setResult) {
      const loader = new LithaLoader({ drink: 'cappuccino', lang, title: t({ fr: 'Téléchargement de la photo…', en: 'Downloading the photo…' }) });
      once(loader);
      try {
        const res = await loader.fetch(`https://picsum.photos/seed/litha${Date.now() % 1000}/2400/1350`);
        const blob = await res.blob();
        setResult(t({ fr: `${Math.round(blob.size / 1024)} ko téléchargés.`, en: `${Math.round(blob.size / 1024)} kB downloaded.` }));
      } catch {
        setResult(t({ fr: 'Téléchargement impossible (hors ligne ?).', en: 'Download failed (offline?).' }));
      }
    }
  },
  {
    id: 'upload',
    title: { fr: 'Envoi de formulaire', en: 'Form upload' },
    text: { fr: 'Progression d’un upload (XMLHttpRequest ou axios onUploadProgress), simulée ici.', en: 'Upload progress (XMLHttpRequest or axios onUploadProgress), simulated here.' },
    code: (t) => `const loader = new LithaLoader({ drink: 'lungo', messages: ['${t({ fr: 'Envoi du CV…', en: 'Uploading your CV…' })}'] });
loader.show({ progress: 0 });
await axios.post('/api/cv', form, {
  onUploadProgress: (e) => loader.setProgress((e.loaded / e.total) * 100)
});
await loader.done('${t({ fr: 'Candidature envoyée !', en: 'Application sent!' })}');`,
    async run(lang, t, setResult) {
      const loader = new LithaLoader({
        drink: 'lungo',
        lang,
        messages: [t({ fr: 'Envoi du CV…', en: 'Uploading your CV…' }), t({ fr: 'Vérification du fichier…', en: 'Checking the file…' })]
      });
      once(loader);
      loader.show({ progress: 0 });
      for (let p = 0; p <= 100; p += 7) {
        await sleep(180);
        loader.setProgress(p);
      }
      await loader.done(t({ fr: 'Candidature envoyée !', en: 'Application sent!' }));
      setResult(t({ fr: 'Formulaire envoyé.', en: 'Form sent.' }));
    }
  },
  {
    id: 'route',
    title: { fr: 'Changement de page', en: 'Page transition' },
    text: { fr: 'Dans un routeur (React Router, Vue Router…) : on affiche le loader pendant le chargement des données de la page.', en: 'In a router (React Router, Vue Router…): show the loader while the page data loads.' },
    code: () => `router.beforeEach(async (to) => {
  await brew(loadPageData(to), {
    drink: 'espresso', delay: 250, autoClose: 400, messages: false
  });
});`,
    async run(lang, t, setResult) {
      await brew(sleep(1800), {
        drink: 'espresso',
        lang,
        delay: 250,
        autoClose: 400,
        messages: false,
        title: t({ fr: 'Ouverture du tableau de bord…', en: 'Opening the dashboard…' })
      });
      setResult(t({ fr: 'Page chargée.', en: 'Page loaded.' }));
    }
  },
  {
    id: 'fast',
    title: { fr: 'Requête rapide, zéro flash', en: 'Fast request, no flash' },
    text: { fr: 'Avec delay: 300, une requête de 120 ms ne montre rien. Le loader n’apparaît que si l’attente se voit.', en: 'With delay: 300, a 120 ms request shows nothing. The loader only appears when the wait is noticeable.' },
    code: () => `await brew(fetch('/api/ping'), { delay: 300 });`,
    async run(lang, t, setResult) {
      const start = performance.now();
      await brew(sleep(120), { delay: 300, lang });
      const ms = Math.round(performance.now() - start);
      setResult(t({ fr: `Terminé en ${ms} ms, aucun loader affiché.`, en: `Done in ${ms} ms, no loader shown.` }));
    }
  },
  {
    id: 'error',
    title: { fr: 'Gestion d’erreur', en: 'Error handling' },
    text: { fr: 'track() passe en état d’erreur si la promesse échoue, puis relance l’exception pour votre code.', en: 'track() switches to the error state if the promise rejects, then rethrows for your code.' },
    code: (t) => `try {
  await loader.track(fetch('/api/broken').then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
  }));
} catch (err) {
  console.error(err); ${t({ fr: "// la modale affiche l'erreur et devient fermable", en: '// the modal shows the error and becomes closable' })}
}`,
    async run(lang, t, setResult) {
      const loader = new LithaLoader({ drink: 'espresso', lang });
      once(loader);
      try {
        await loader.track(sleep(1600).then(() => Promise.reject(new Error('HTTP 503'))));
      } catch (err) {
        setResult(t({ fr: `Erreur attrapée : ${err.message}`, en: `Caught error: ${err.message}` }));
      }
    }
  },
  {
    id: 'auto',
    title: { fr: 'Mode automatique : watchFetch()', en: 'Automatic mode: watchFetch()' },
    text: { fr: 'Une ligne au démarrage de l’app : toute requête lente affiche la machine, sans toucher au reste du code.', en: 'One line at app startup: any slow request shows the machine, without touching the rest of your code.' },
    code: (t) => `LithaLoader.watchFetch({ drink: 'lungo' });

${t({ fr: '// ailleurs dans l’app, du code normal :', en: '// elsewhere in the app, plain code:' })}
const photo = await fetch('https://picsum.photos/2000/1200');`,
    async run(lang, t, setResult) {
      const stop = LithaLoader.watchFetch({ drink: 'lungo', lang, autoClose: 600 });
      try {
        const res = await fetch(`https://picsum.photos/seed/auto${Date.now() % 1000}/2400/1400`);
        const blob = await res.blob();
        await sleep(2400);
        setResult(t({ fr: `${Math.round(blob.size / 1024)} ko, loader affiché automatiquement.`, en: `${Math.round(blob.size / 1024)} kB, loader shown automatically.` }));
      } catch {
        setResult(t({ fr: 'Requête impossible (hors ligne ?).', en: 'Request failed (offline?).' }));
      } finally {
        stop();
      }
    }
  },
  {
    id: 'custom',
    title: { fr: 'Boisson et thème sur mesure', en: 'Custom drink and theme' },
    text: { fr: 'Une boisson inventée, des couleurs à vous, un message de fin personnalisé.', en: 'An invented drink, your own colours, a custom ready message.' },
    code: (t) => `const loader = new LithaLoader({
  drink: { name: '${t({ fr: 'thé matcha', en: 'matcha tea' })}', layers: [
    { color: '#7fb446', portion: 0.8 }, { color: 'foam', portion: 0.2 }
  ]},
  colors: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4' },
  readyTitle: '${t({ fr: 'Votre matcha est prêt 🍵', en: 'Your matcha is ready 🍵' })}'
});`,
    async run(lang, t, setResult) {
      const loader = new LithaLoader({
        lang,
        drink: { name: t({ fr: 'thé matcha', en: 'matcha tea' }), layers: [{ color: '#7fb446', portion: 0.8 }, { color: 'foam', portion: 0.2 }] },
        colors: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4' },
        readyTitle: t({ fr: 'Votre matcha est prêt 🍵', en: 'Your matcha is ready 🍵' }),
        messages: [t({ fr: 'Fouettage au chasen…', en: 'Whisking with the chasen…' }), 'Zen…']
      });
      once(loader);
      loader.show({ progress: 0 });
      for (let p = 0; p <= 100; p += 5) {
        await sleep(110);
        loader.setProgress(p);
      }
      await loader.done();
      setResult(t({ fr: 'Matcha servi.', en: 'Matcha served.' }));
    }
  }
];

function Example({ ex }) {
  const { lang, t } = useLang();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const run = async () => {
    setBusy(true);
    setResult('');
    try {
      await ex.run(lang, t, setResult);
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="card example" aria-labelledby={`ex-${ex.id}`}>
      <h3 id={`ex-${ex.id}`}>{t(ex.title)}</h3>
      <p className="muted">{t(ex.text)}</p>
      <CodeBlock code={ex.code(t)} title={t({ fr: 'exemple.js', en: 'example.js' })} />
      <div className="example-foot">
        <button type="button" className="btn small" onClick={run} disabled={busy}>
          {busy ? t({ fr: 'En cours…', en: 'Running…' }) : `▶ ${t({ fr: 'Lancer', en: 'Run' })}`}
        </button>
        <span role="status" className="muted">{result}</span>
      </div>
    </article>
  );
}

export default function Examples() {
  const { t } = useLang();
  return (
    <div className="wrap">
      <header className="page-head compact">
        <p className="kicker">{t({ fr: 'Exemples', en: 'Examples' })}</p>
        <h1>{t({ fr: 'Des recettes pour chaque attente.', en: 'A recipe for every wait.' })}</h1>
        <p className="lead">
          {t({ fr: "Chaque exemple s'exécute réellement sur cette page avec le paquet ", en: 'Every example really runs on this page with the ' })}
          <code>{PKG}</code>
          {t({ fr: '.', en: ' package.' })}
        </p>
      </header>

      <a className="card showcase" href={EXAMPLE_SITE_URL}>
        <div>
          <p className="kicker">{t({ fr: "Site d'exemple complet", en: 'Full example site' })}</p>
          <h2>Pause Café</h2>
          <p className="muted">
            {t({
              fr: 'Une petite application de commande de café au bureau qui installe la bibliothèque depuis npm : commande avec étapes, API publique avec track(), photo HD avec fetch(), transitions de pages.',
              en: 'A small office coffee-ordering app that installs the library from npm: step-by-step orders, a public API with track(), an HD photo with fetch(), page transitions.'
            })}
          </p>
        </div>
        <span className="btn">{t({ fr: 'Visiter ↗', en: 'Visit ↗' })}</span>
      </a>

      <div className="examples">
        {EXAMPLES.map((ex) => (
          <Example key={ex.id} ex={ex} />
        ))}
      </div>
    </div>
  );
}
