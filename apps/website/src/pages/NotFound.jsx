import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="wrap page-head">
      <p className="kicker">{t({ fr: 'Erreur 404', en: 'Error 404' })}</p>
      <h1>{t({ fr: 'Cette tasse est vide.', en: 'This cup is empty.' })}</h1>
      <p className="lead">
        {t({
          fr: "La page demandée n'existe pas, ou a été bue avant votre arrivée.",
          en: 'The page you asked for does not exist, or someone drank it before you arrived.'
        })}
      </p>
      <Link className="btn" to="/">
        {t({ fr: "Retour à l'accueil", en: 'Back to home' })}
      </Link>
    </section>
  );
}
