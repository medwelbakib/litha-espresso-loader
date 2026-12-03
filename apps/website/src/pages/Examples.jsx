import { useState } from 'react';
import { LithaLoader, brew } from 'litha-espresso-loader';
import CodeBlock from '../components/CodeBlock.jsx';
import { EXAMPLE_SITE_URL, PKG } from '../data/site.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const once = (loader) => loader.on('hide', () => loader.destroy());

const EXAMPLES = [
  {
    id: 'fetch',
    title: 'Téléchargement avec progression réelle',
    text: 'loader.fetch() lit le flux de la réponse et fait avancer le verre octet par octet.',
    code: `const loader = new LithaLoader({ drink: 'cappuccino', title: 'Téléchargement…' });
const res = await loader.fetch('https://picsum.photos/2400/1350');
const image = URL.createObjectURL(await res.blob());`,
    async run(setResult) {
      const loader = new LithaLoader({ drink: 'cappuccino', title: 'Téléchargement de la photo…' });
      once(loader);
      try {
        const res = await loader.fetch(`https://picsum.photos/seed/litha${Date.now() % 1000}/2400/1350`);
        const blob = await res.blob();
        setResult(`${Math.round(blob.size / 1024)} ko téléchargés.`);
      } catch {
        setResult('Téléchargement impossible (hors ligne ?).');
      }
    }
  },
  {
    id: 'upload',
    title: 'Envoi de formulaire',
    text: 'Progression d’un upload (XMLHttpRequest ou axios onUploadProgress), simulée ici.',
    code: `const loader = new LithaLoader({ drink: 'lungo', messages: ['Envoi du CV…'] });
loader.show({ progress: 0 });
await axios.post('/api/cv', form, {
  onUploadProgress: (e) => loader.setProgress((e.loaded / e.total) * 100)
});
await loader.done('Candidature envoyée !');`,
    async run(setResult) {
      const loader = new LithaLoader({ drink: 'lungo', messages: ['Envoi du CV…', 'Vérification du fichier…'] });
      once(loader);
      loader.show({ progress: 0 });
      for (let p = 0; p <= 100; p += 7) {
        await sleep(180);
        loader.setProgress(p);
      }
      await loader.done('Candidature envoyée !');
      setResult('Formulaire envoyé.');
    }
  },
  {
    id: 'route',
    title: 'Changement de page',
    text: 'Dans un routeur (React Router, Vue Router…) : on affiche le loader pendant le chargement des données de la page.',
    code: `router.beforeEach(async (to) => {
  await brew(loadPageData(to), {
    drink: 'espresso', delay: 250, autoClose: 400, messages: false
  });
});`,
    async run(setResult) {
      await brew(sleep(1800), { drink: 'espresso', delay: 250, autoClose: 400, messages: false, title: 'Ouverture du tableau de bord…' });
      setResult('Page chargée.');
    }
  },
  {
    id: 'fast',
    title: 'Requête rapide, zéro flash',
    text: 'Avec delay: 300, une requête de 120 ms ne montre rien. Le loader n’apparaît que si l’attente se voit.',
    code: `await brew(fetch('/api/ping'), { delay: 300 });`,
    async run(setResult) {
      const t = performance.now();
      await brew(sleep(120), { delay: 300 });
      setResult(`Terminé en ${Math.round(performance.now() - t)} ms, aucun loader affiché.`);
    }
  },
  {
    id: 'error',
    title: 'Gestion d’erreur',
    text: 'track() passe en état d’erreur si la promesse échoue, puis relance l’exception pour votre code.',
    code: `try {
  await loader.track(fetch('/api/panne').then(r => {
    if (!r.ok) throw new Error('HTTP ' + r.status);
  }));
} catch (err) {
  console.error(err); // la modale affiche l'erreur et devient fermable
}`,
    async run(setResult) {
      const loader = new LithaLoader({ drink: 'espresso' });
      once(loader);
      try {
        await loader.track(sleep(1600).then(() => Promise.reject(new Error('HTTP 503'))));
      } catch (err) {
        setResult(`Erreur attrapée : ${err.message}`);
      }
    }
  },
  {
    id: 'custom',
    title: 'Boisson et thème sur mesure',
    text: 'Une boisson inventée, des couleurs à vous, un message de fin personnalisé.',
    code: `const loader = new LithaLoader({
  drink: { name: 'thé matcha', layers: [
    { color: '#7fb446', portion: 0.8 }, { color: 'foam', portion: 0.2 }
  ]},
  colors: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4' },
  readyTitle: 'Votre matcha est prêt 🍵'
});`,
    async run(setResult) {
      const loader = new LithaLoader({
        drink: { name: 'thé matcha', layers: [{ color: '#7fb446', portion: 0.8 }, { color: 'foam', portion: 0.2 }] },
        colors: { primary: '#1f4d3f', primaryDark: '#123128', accent: '#5eead4' },
        readyTitle: 'Votre matcha est prêt 🍵',
        messages: ['Fouettage au chasen…', 'Zen…']
      });
      once(loader);
      loader.show({ progress: 0 });
      for (let p = 0; p <= 100; p += 5) {
        await sleep(110);
        loader.setProgress(p);
      }
      await loader.done();
      setResult('Matcha servi.');
    }
  }
];

function Example({ ex }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const run = async () => {
    setBusy(true);
    setResult('');
    try {
      await ex.run(setResult);
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="card example" aria-labelledby={`ex-${ex.id}`}>
      <h3 id={`ex-${ex.id}`}>{ex.title}</h3>
      <p className="muted">{ex.text}</p>
      <CodeBlock code={ex.code} title="exemple.js" />
      <div className="example-foot">
        <button type="button" className="btn small" onClick={run} disabled={busy}>
          {busy ? 'En cours…' : '▶ Lancer'}
        </button>
        <span role="status" className="muted">{result}</span>
      </div>
    </article>
  );
}

export default function Examples() {
  return (
    <div className="wrap">
      <header className="page-head compact">
        <p className="kicker">Exemples</p>
        <h1>Des recettes pour chaque attente.</h1>
        <p className="lead">Chaque exemple s'exécute réellement sur cette page avec le paquet <code>{PKG}</code>.</p>
      </header>

      <a className="card showcase" href={EXAMPLE_SITE_URL}>
        <div>
          <p className="kicker">Site d'exemple complet</p>
          <h2>Pause Café</h2>
          <p className="muted">
            Une petite application de commande de café au bureau qui installe la bibliothèque depuis npm : commande avec
            étapes, API publique avec <code>track()</code>, photo HD avec <code>fetch()</code>, transitions de pages.
          </p>
        </div>
        <span className="btn">Visiter ↗</span>
      </a>

      <div className="examples">
        {EXAMPLES.map((ex) => (
          <Example key={ex.id} ex={ex} />
        ))}
      </div>
    </div>
  );
}
