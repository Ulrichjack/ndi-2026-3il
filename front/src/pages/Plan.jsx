import { getMusee } from '../lib/api';
import useRessource from '../lib/useRessource';
import CarteSalle from '../components/CarteSalle';

export default function Plan() {
  const { donnees, erreur } = useRessource(getMusee);
  const salles = donnees?.salles ?? [];
  const oeuvres = donnees?.oeuvres ?? [];

  return (
    <section aria-labelledby="titre-plan">
      <h1 id="titre-plan">Plan des salles</h1>
      <p style={{ color: 'var(--texte-leger)', maxWidth: '60ch' }}>
        Choisissez une salle pour explorer ses réussites, de 2006 à 2046.
      </p>

      {erreur && <p role="alert">Impossible de charger le plan : {erreur.message || erreur}</p>}
      {!donnees && !erreur && <p role="status">Chargement des salles…</p>}
      {donnees && salles.length === 0 && (
        <p>Aucune salle n&apos;est ouverte pour le moment.</p>
      )}

      {salles.length > 0 && (
        <div className="grille-cartes">
          {salles.map((salle) => {
            const nb = oeuvres.filter((o) => o.salle === salle.id).length;
            return <CarteSalle key={salle.id} salle={salle} nbOeuvres={nb} />;
          })}
        </div>
      )}
    </section>
  );
}