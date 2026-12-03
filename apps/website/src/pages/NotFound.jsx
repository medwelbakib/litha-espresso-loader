import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="wrap page-head">
      <p className="kicker">Erreur 404</p>
      <h1>Cette tasse est vide.</h1>
      <p className="lead">La page demandée n'existe pas, ou a été bue avant votre arrivée.</p>
      <Link className="btn" to="/">Retour à l'accueil</Link>
    </section>
  );
}
