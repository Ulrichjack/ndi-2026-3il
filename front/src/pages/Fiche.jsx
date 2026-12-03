import { Link, useParams } from 'react-router-dom';
import ImageOeuvre from '../components/ImageOeuvre';
import { getOeuvre } from '../lib/api';
import useRessource from '../lib/useRessource';

export default function Fiche() {
  const { id } = useParams();
  const { donnees: oeuvre, erreur } = useRessource(getOeuvre, id);

  return (
    <article className="collection fiche-oeuvre" data-salle={oeuvre?.salle} aria-labelledby="titre-oeuvre">
      {oeuvre ? (
        <Link className="collection-retour" to={`/salles/${encodeURIComponent(oeuvre.salle)}`}>Retour à la salle</Link>
      ) : <Link className="collection-retour" to="/plan">Toutes les salles</Link>}
      <header className="collection-entete collection-entete-salle">
        {oeuvre && (
          <p className="collection-annee">
            <time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time>
            {oeuvre.annee > 2026 && ' · Futur imaginé'}
          </p>
        )}
        <h1 id="titre-oeuvre">{oeuvre?.titre ?? 'Œuvre du musée'}</h1>
        {oeuvre?.inventeur && <p>{oeuvre.inventeur}</p>}
      </header>
      {erreur && <p role="alert">Cette œuvre est introuvable ou momentanément indisponible.</p>}
      {!oeuvre && !erreur && <p role="status">Chargement de l’œuvre…</p>}
      {oeuvre && (
        <>
          <ImageOeuvre oeuvre={oeuvre} className="fiche-image" />
          {oeuvre.resume && <p className="fiche-resume">{oeuvre.resume}</p>}
          {oeuvre.histoire && <p>{oeuvre.histoire}</p>}
        </>
      )}
    </article>
  );
}
