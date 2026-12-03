import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { getMusee } from '../lib/api';

export default function Accueil() {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    getMusee()
      .then(setDonnees)
      .catch((err) => setErreur(err.message));
  }, []);

  if (erreur) {
    return <p role="alert">Impossible de charger le musée : {erreur}</p>;
  }

  if (!donnees) {
    return <p aria-live="polite">Ouverture des portes du musée…</p>;
  }

  const { musee, salles = [], oeuvres = [] } = donnees;

  return (
    <section
      aria-labelledby="titre-accueil"
      style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--bordure)',
        borderRadius: 'var(--rayon)',
        padding: '3rem 2rem',
        boxShadow: 'var(--ombre)',
      }}
    >
      <p
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--accent)',
          fontWeight: 700,
          marginBottom: '0.75rem',
        }}
      >
        <Sparkles size={18} aria-hidden="true" />
        Rétrospective 2006 – 2046
      </p>

      <h1 id="titre-accueil" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1rem' }}>
        {musee.nom}
      </h1>

      <p
        style={{
          fontSize: '1.2rem',
          color: 'var(--texte-leger)',
          maxWidth: '62ch',
          marginBottom: '2rem',
        }}
      >
        {musee.accroche}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
        <Link to="/plan" className="bouton bouton-primaire">
          <span>Commencer la visite</span>
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <Link to="/visite" className="bouton bouton-secondaire">
          <Compass size={18} aria-hidden="true" />
          <span>Visite guidée</span>
        </Link>
      </div>

      <p style={{ margin: 0, color: 'var(--texte-leger)', fontSize: '0.95rem' }}>
        <strong>{salles.length}</strong> salles thématiques · <strong>{oeuvres.length}</strong> réussites exposées
      </p>
    </section>
  );
}