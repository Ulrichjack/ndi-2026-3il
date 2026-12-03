import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getMusee, getSalle } from '../lib/api';
import CarteOeuvre from '../components/CarteOeuvre';

export default function Salle() {
  const { id } = useParams();
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    setDonnees(null);
    setErreur(null);

    Promise.all([getSalle(id), getMusee()])
      .then(([resSalle, musee]) => {
        const salle = resSalle.salle ?? resSalle;
        const oeuvres =
          resSalle.oeuvres ??
          (musee.oeuvres || []).filter((o) => o.salle === salle.id);
        setDonnees({ salle, oeuvres });
      })
      .catch((err) => setErreur(err.message));
  }, [id]);

  if (erreur) {
    return (
      <section>
        <p role="alert">Impossible d&apos;ouvrir cette salle : {erreur}</p>
        <Link to="/plan" className="bouton bouton-secondaire">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Retour au plan</span>
        </Link>
      </section>
    );
  }

  if (!donnees) {
    return <p aria-live="polite">Ouverture de la salle…</p>;
  }

  const { salle, oeuvres } = donnees;

  return (
    <section aria-labelledby="titre-salle">
      <Link
        to="/plan"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--primaire)',
          fontWeight: 600,
          textDecoration: 'none',
          marginBottom: '1.25rem',
        }}
      >
        <ArrowLeft size={17} aria-hidden="true" />
        <span>Retour au plan des salles</span>
      </Link>

      <header
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bordure)',
          borderLeft: `8px solid ${salle.couleur || 'var(--primaire)'}`,
          borderRadius: 'var(--rayon)',
          padding: '1.75rem',
          boxShadow: 'var(--ombre)',
        }}
      >
        <div style={{ fontSize: '2.25rem', lineHeight: 1, marginBottom: '0.5rem' }} aria-hidden="true">
          {salle.emoji || '🏛️'}
        </div>
        <h1 id="titre-salle" style={{ marginBottom: '0.5rem' }}>
          {salle.nom}
        </h1>
        <p style={{ margin: 0, color: 'var(--texte-leger)', maxWidth: '65ch' }}>
          {salle.description}
        </p>
      </header>

      {oeuvres.length === 0 ? (
        <p style={{ marginTop: '2rem', color: 'var(--texte-leger)' }}>
          Aucune œuvre exposée dans cette salle pour le moment.
        </p>
      ) : (
        <div className="grille-cartes">
          {oeuvres.map((oeuvre) => (
            <CarteOeuvre key={oeuvre.id} oeuvre={oeuvre} />
          ))}
        </div>
      )}
    </section>
  );
}