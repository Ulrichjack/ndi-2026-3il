import { useEffect, useState } from 'react';
import { getMusee } from '../lib/api';
import CarteSalle from '../components/CarteSalle';

export default function Plan() {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    getMusee()
      .then(setDonnees)
      .catch((err) => setErreur(err.message));
  }, []);

  if (erreur) return <p role="alert">Erreur : {erreur}</p>;
  if (!donnees) return <p aria-live="polite">Chargement du plan du musée…</p>;

  const { salles = [], oeuvres = [] } = donnees;

  return (
    <section aria-labelledby="titre-plan">
      <h1 id="titre-plan">Plan du musée</h1>
      <p style={{ color: 'var(--texte-leger)', maxWidth: '60ch' }}>
        Choisissez une salle thématique pour découvrir les grandes réussites humaines de 2006 à 2046.
      </p>

      <div className="grille-cartes">
        {salles.map((salle) => {
          const nb = oeuvres.filter((o) => o.salle === salle.id).length;
          return <CarteSalle key={salle.id} salle={salle} nbOeuvres={nb} />;
        })}
      </div>
    </section>
  );
}