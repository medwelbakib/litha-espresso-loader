import { Link } from 'react-router-dom';
import CodeBlock from '../components/CodeBlock.jsx';
import { PKG } from '../data/site.js';

const SECTIONS = [
  ['demarrage', 'Démarrage rapide'],
  ['modes', 'Modes de chargement'],
  ['api', 'Méthodes'],
  ['proprietes', 'Propriétés'],
  ['options', 'Options'],
  ['evenements', 'Événements'],
  ['boissons', 'Boissons'],
  ['theme', 'Couleurs et thème'],
  ['web-component', 'Web Component'],
  ['accessibilite', 'Accessibilité'],
  ['performances', 'Performances']
];

const METHODS = [
  ['show({ progress? })', 'this', 'Ouvre le loader. Sans progress : mode indéterminé.'],
  ['setProgress(value)', 'this', 'Progression réelle de 0 à 100. Ouvre le loader s’il est fermé.'],
  ['setIndeterminate()', 'this', 'Repasse en mode indéterminé à partir du niveau actuel.'],
  ['done(message?)', 'Promise<void>', 'Finit de remplir le verre puis affiche « prêt ». Résolue quand le café est prêt.'],
  ['fail(message?)', 'this', 'État d’erreur : écoulement arrêté, la modale devient fermable.'],
  ['hide()', 'Promise<void>', 'Ferme immédiatement (résolue à la fin du fondu).'],
  ['track(promise | fn, { hideOnError? })', 'Promise<T>', 'show() → attend → done() ou fail(). Renvoie le résultat.'],
  ['fetch(url, init?)', 'Promise<Response>', 'fetch() avec progression réelle lue dans le flux (Content-Length).'],
  ['setMessage(text)', 'this', 'Remplace le message en cours.'],
  ['setDrink(drink)', 'this', 'Change de boisson, même pendant le remplissage.'],
  ['setSound(on)', 'this', 'Active ou coupe le son.'],
  ['update(options)', 'this', 'Met à jour n’importe quelle option à chaud.'],
  ['on(event, fn) / off(event, fn)', '() => void', 'Abonnement aux événements ; on() renvoie la fonction de désabonnement.'],
  ['destroy()', 'void', 'Supprime DOM, timers, écouteurs et contexte audio.']
];

const OPTIONS = [
  ['drink', "'espresso'", "'espresso' | 'lungo' | 'cappuccino' | 'latte' | 'chocolate' | objet boisson"],
  ['lang', "'fr'", "'fr' | 'en' : textes et messages par défaut"],
  ['title', 'null', 'Titre pendant le chargement (généré sinon)'],
  ['readyTitle', 'null', 'Titre quand le café est prêt'],
  ['messages', 'null', 'Tableau de messages rotatifs ; false = aucun ; null = humour par défaut'],
  ['messageInterval', '3500', 'Durée d’affichage de chaque message (ms)'],
  ['colors', '{}', 'Couleurs : primary, primaryDark, accent, coffee, crema, milk, foam, chocolate, bean, steam, surface, text, muted, backdrop, font'],
  ['theme', "'auto'", "'auto' | 'light' | 'dark'"],
  ['sound', 'false', 'Son actif au départ'],
  ['soundToggle', 'true', 'Affiche le bouton son'],
  ['autoClose', '1500', 'Fermeture N ms après « prêt » ; false = attendre le bouton « Déguster »'],
  ['dismissible', 'false', 'Échap et bouton fermer disponibles pendant le chargement'],
  ['delay', '0', 'N’affiche rien si le chargement finit avant N ms (anti-flash)'],
  ['indeterminateDuration', '6000', 'Vitesse du remplissage indéterminé (constante de temps, ms)'],
  ['reducedMotion', "'auto'", "'auto' (suit le système) | true | false"],
  ['floatingBeans', 'true', 'Grains de café flottants en arrière-plan'],
  ['lockScroll', 'true', 'Bloque le défilement de la page'],
  ['inline', 'false', 'Rendu non modal dans container (aperçus, cartes)'],
  ['container', 'document.body', 'Élément parent'],
  ['zIndex', '2147483000', 'Niveau d’empilement de la modale'],
  ['onShow, onProgress, onReady, onError, onHide', '—', 'Raccourcis vers les événements']
];

const EVENTS = [
  ['show', 'La modale apparaît (après l’éventuel delay).'],
  ['progress', 'Nouvelle progression : { progress }.'],
  ['ready', 'Le verre est plein, le café est prêt.'],
  ['error', 'fail() a été appelé : { message }.'],
  ['hide', 'La modale a disparu (focus rendu à la page).']
];

export default function Docs() {
  return (
    <div className="wrap docs">
      <aside className="docs-nav" aria-label="Sommaire de la documentation">
        <p className="footer-title">Sommaire</p>
        <ol>
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ol>
      </aside>

      <article className="docs-body">
        <header className="page-head compact">
          <p className="kicker">Documentation</p>
          <h1>Guide du barista développeur</h1>
          <p className="lead">
            Tout sur <code>{PKG}</code> : API, options, événements, accessibilité. Pour l'installation dans chaque
            framework, voir <Link to="/installation">Installation</Link>.
          </p>
        </header>

        <section id="demarrage">
          <h2>Démarrage rapide</h2>
          <CodeBlock lang="bash" title="Terminal" code={`npm install ${PKG}`} />
          <CodeBlock
            title="main.js"
            code={`import { LithaLoader } from '${PKG}';

const loader = new LithaLoader({ drink: 'cappuccino' });

loader.show();
await chargerMesDonnees();
await loader.done();`}
          />
          <p>
            Un seul objet <code>LithaLoader</code> peut être réutilisé autant de fois que nécessaire : le DOM est créé à la
            première ouverture puis recyclé.
          </p>
        </section>

        <section id="modes">
          <h2>Modes de chargement</h2>
          <h3>Durée indéterminée</h3>
          <p>
            Le verre se remplit selon une courbe qui ralentit et plafonne à 90 % : il ne déborde jamais, même si le
            chargement dure. <code>done()</code> termine le remplissage.
          </p>
          <h3>Progression réelle</h3>
          <CodeBlock
            title="upload.js"
            code={`const loader = new LithaLoader({ drink: 'lungo' });
loader.show({ progress: 0 });

xhr.upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
xhr.onload = () => loader.done();
xhr.onerror = () => loader.fail('Envoi impossible');`}
          />
          <h3>En une ligne</h3>
          <CodeBlock
            title="track.js"
            code={`// promesse : show → done (ou fail si elle échoue)
const users = await loader.track(fetch('/api/users').then(r => r.json()));

// téléchargement avec progression réelle
const res = await loader.fetch('/exports/rapport.pdf');

// sans instance
import { brew } from '${PKG}';
await brew(sauvegarder(), { drink: 'espresso', delay: 300 });`}
          />
        </section>

        <section id="api">
          <h2>Méthodes</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th scope="col">Méthode</th><th scope="col">Retour</th><th scope="col">Description</th></tr>
              </thead>
              <tbody>
                {METHODS.map(([m, r, d]) => (
                  <tr key={m}><td><code>{m}</code></td><td><code>{r}</code></td><td>{d}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="proprietes">
          <h2>Propriétés</h2>
          <ul className="plain">
            <li><code>state</code> : <code>'idle' | 'pending' | 'loading' | 'finishing' | 'ready' | 'error'</code></li>
            <li><code>progress</code> : 0 à 100, ou <code>null</code> en mode indéterminé</li>
            <li><code>isVisible</code> : la modale est-elle affichée</li>
            <li><code>element</code> : élément hôte (avec son Shadow DOM)</li>
          </ul>
        </section>

        <section id="options">
          <h2>Options</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th scope="col">Option</th><th scope="col">Défaut</th><th scope="col">Description</th></tr>
              </thead>
              <tbody>
                {OPTIONS.map(([o, d, desc]) => (
                  <tr key={o}><td><code>{o}</code></td><td><code>{d}</code></td><td>{desc}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="evenements">
          <h2>Événements</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">Événement</th><th scope="col">Quand</th></tr></thead>
              <tbody>
                {EVENTS.map(([e, d]) => (
                  <tr key={e}><td><code>{e}</code></td><td>{d}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <CodeBlock
            title="events.js"
            code={`const off = loader.on('ready', () => console.log('☕ prêt'));
loader.on('hide', () => router.push('/tableau-de-bord'));
off(); // désabonnement`}
          />
        </section>

        <section id="boissons">
          <h2>Boissons</h2>
          <p>
            Cinq boissons intégrées : <code>espresso</code> (petit verre + crema), <code>lungo</code>,{' '}
            <code>cappuccino</code> (café, lait, mousse), <code>latte</code> (lait, café, mousse) et{' '}
            <code>chocolate</code>. Le filet qui coule prend la couleur de la couche en cours. Vous pouvez aussi créer la
            vôtre :
          </p>
          <CodeBlock
            title="matcha.js"
            code={`loader.setDrink({
  name: 'thé matcha',
  glass: 'tall',                      // 'short' | 'tall'
  crema: false,
  layers: [
    { color: '#7fb446', portion: 0.8 }, // couleur CSS…
    { color: 'foam', portion: 0.2 }     // …ou couleur du thème
  ]
});`}
          />
        </section>

        <section id="theme">
          <h2>Couleurs et thème</h2>
          <p>
            Les couleurs sont des variables CSS appliquées dans un Shadow DOM : vos styles ne perturbent pas le loader, et
            inversement. Le thème sombre suit <code>prefers-color-scheme</code> sauf si <code>theme</code> est forcé.
          </p>
          <CodeBlock
            title="theme.js"
            code={`new LithaLoader({
  colors: {
    primary: '#1f2a44', primaryDark: '#111827', accent: '#7dd3fc',
    surface: '#ffffff', text: '#0f172a', font: '"Inter", sans-serif'
  },
  theme: 'light'
});`}
          />
          <p>
            Les parties exposées se stylent avec <code>::part()</code> : <code>overlay</code>, <code>card</code>,{' '}
            <code>title</code>, <code>progress</code>, <code>message</code>, <code>enjoy-button</code>,{' '}
            <code>sound-button</code>, <code>close-button</code>.
          </p>
          <CodeBlock lang="css" title="styles.css" code={`[data-litha-loader]::part(card) {\n  border-radius: 8px;\n}`} />
        </section>

        <section id="web-component">
          <h2>Web Component</h2>
          <CodeBlock
            lang="html"
            title="index.html"
            code={`<script type="module">import '${PKG}/element';</script>

<litha-loader open drink="lungo" progress="40" lang="fr" auto-close="1500"></litha-loader>`}
          />
          <p>
            Attributs : <code>open</code>, <code>progress</code> (absent = indéterminé), <code>done</code>,{' '}
            <code>drink</code>, <code>lang</code>, <code>title</code>, <code>theme</code>, <code>auto-close</code>,{' '}
            <code>dismissible</code>. Événements DOM : <code>litha-show</code>, <code>litha-progress</code>,{' '}
            <code>litha-ready</code>, <code>litha-error</code>, <code>litha-hide</code>. La propriété JS{' '}
            <code>options</code> accepte le reste (couleurs, messages…).
          </p>
        </section>

        <section id="accessibilite">
          <h2>Accessibilité</h2>
          <ul className="plain">
            <li><code>role="dialog"</code>, <code>aria-modal</code>, titre et message reliés par <code>aria-labelledby</code> / <code>aria-describedby</code>.</li>
            <li><code>role="progressbar"</code> avec <code>aria-valuenow</code> en mode réel, <code>aria-valuetext</code> en mode indéterminé, <code>aria-busy</code> pendant le chargement.</li>
            <li>Région <code>role="status"</code> qui annonce le début et la fin, sans réciter chaque message drôle.</li>
            <li>Focus placé dans la modale, piégé (Tab / Maj + Tab), puis rendu à l'élément d'origine.</li>
            <li>Échap ferme quand c'est prêt (ou toujours avec <code>dismissible</code>).</li>
            <li><code>prefers-reduced-motion</code> : aucune animation, le verre suit directement la progression.</li>
            <li>Support <code>forced-colors</code> (contraste élevé Windows) et thème sombre.</li>
          </ul>
        </section>

        <section id="performances">
          <h2>Performances</h2>
          <ul className="plain">
            <li>≈ 11 ko gzip, zéro dépendance ; SVG inline, aucun fichier image ni audio.</li>
            <li><code>requestAnimationFrame</code> uniquement pendant le remplissage, arrêté dès que le verre est immobile.</li>
            <li>Le DOM n'est modifié que si une valeur change ; animations décoratives en CSS.</li>
            <li>L'<code>AudioContext</code> n'est créé que si le son est activé.</li>
            <li>Option <code>delay</code> : les chargements très courts n'affichent rien.</li>
          </ul>
        </section>
      </article>
    </div>
  );
}
