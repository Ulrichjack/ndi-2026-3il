import { Link, useParams } from 'react-router-dom';
import { getSalle } from '../lib/api';
import useRessource from '../lib/useRessource';

export default function Salle() {
  const { id } = useParams();
  const { donnees: salle, erreur } = useRessource(getSalle, id);

  return (
    <section className="collection" data-salle={id} aria-labelledby="titre-salle">
      <Link className="collection-retour" to="/plan">Toutes les salles</Link>
      <header className="collection-entete collection-entete-salle">
        <h1 id="titre-salle">{salle?.nom ?? 'Salle du musée'}</h1>
        {salle && <p>{salle.description}</p>}
      </header>
      {erreur && <p role="alert">Cette salle est introuvable ou momentanément indisponible.</p>}
      {!salle && !erreur && <p role="status">Chargement des œuvres…</p>}
      {salle?.oeuvres.length === 0 && <p>Cette salle ne présente encore aucune œuvre.</p>}
      {salle?.oeuvres.length > 0 && (
        <ul className="collection-grille" role="list">
          {salle.oeuvres.map((oeuvre) => (
            <li key={oeuvre.id} className="carte-oeuvre">
              <p className="collection-annee"><time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time></p>
              <h2><Link to={`/oeuvres/${encodeURIComponent(oeuvre.id)}`}>{oeuvre.titre}</Link></h2>
              <p>{oeuvre.resume}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
