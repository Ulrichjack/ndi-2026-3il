import { Link } from 'react-router-dom';
import { getMusee } from '../lib/api';
import useRessource from '../lib/useRessource';

export default function Plan() {
  const { donnees, erreur } = useRessource(getMusee);

  return (
    <section className="collection" aria-labelledby="titre-plan">
      <header className="collection-entete">
        <h1 id="titre-plan">Plan des salles</h1>
        <p>Choisissez une salle pour explorer ses réussites, de 2006 à 2046.</p>
      </header>
      {erreur && <p role="alert">Impossible de charger le plan.</p>}
      {!donnees && !erreur && <p role="status">Chargement des salles…</p>}
      {donnees?.salles.length === 0 && <p>Aucune salle n’est ouverte pour le moment.</p>}
      {donnees?.salles.length > 0 && (
        <ul className="collection-grille" role="list">
          {donnees.salles.map((salle) => (
            <li className="carte-salle" data-salle={salle.id} key={salle.id}>
              <span className="salle-emoji" aria-hidden="true">{salle.emoji}</span>
              <h2><Link to={`/salles/${encodeURIComponent(salle.id)}`}>{salle.nom}</Link></h2>
              <p>{salle.description}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
