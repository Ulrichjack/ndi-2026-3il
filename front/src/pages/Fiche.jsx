import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User, ImageOff } from 'lucide-react';
import { getOeuvre } from '../lib/api';

export default function Fiche() {
  const { id } = useParams();
  const [oeuvre, setOeuvre] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    setOeuvre(null);
    setErreur(null);

    getOeuvre(id)
      .then((res) => setOeuvre(res.oeuvre ?? res))
      .catch((err) => setErreur(err.message));
  }, [id]);

  if (erreur) {
    return (
      <section>
        <p role="alert">Œuvre introuvable : {erreur}</p>
        <Link to="/plan" className="bouton bouton-secondaire">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Retour au plan</span>
        </Link>
      </section>
    );
  }

  if (!oeuvre) {
    return <p aria-live="polite">Chargement de la fiche…</p>;
  }

  const srcImage = oeuvre.image
    ? oeuvre.image.startsWith('http') || oeuvre.image.startsWith('/')
      ? oeuvre.image
      : `/images/${oeuvre.image}`
    : null;

  return (
    <article aria-labelledby="titre-oeuvre">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        {oeuvre.salle && (
          <Link
            to={`/salles/${oeuvre.salle}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              color: 'var(--primaire)',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span>Retour à la salle</span>
          </Link>
        )}
      </div>

      <div
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bordure)',
          borderRadius: 'var(--rayon)',
          boxShadow: 'var(--ombre)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            backgroundColor: 'var(--fond)',
            borderBottom: '1px solid var(--bordure)',
            maxHeight: '380px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {srcImage ? (
            <img
              src={srcImage}
              alt={oeuvre.alt || oeuvre.titre}
              style={{ width: '100%', maxHeight: '380px', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--texte-leger)' }}>
              <ImageOff size={36} aria-hidden="true" style={{ margin: '0 auto 0.5rem' }} />
              <p style={{ margin: 0 }}>Archive visuelle ({oeuvre.annee})</p>
            </div>
          )}
        </div>

        <div style={{ padding: '2rem' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.25rem',
              color: 'var(--accent)',
              fontWeight: 700,
              fontSize: '0.95rem',
              marginBottom: '0.75rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Calendar size={17} aria-hidden="true" />
              {oeuvre.annee}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <User size={17} aria-hidden="true" />
              {oeuvre.inventeur}
            </span>
          </div>

          <h1 id="titre-oeuvre" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', marginBottom: '0.75rem' }}>
            {oeuvre.titre}
          </h1>

          <p style={{ fontSize: '1.15rem', fontWeight: 500, color: 'var(--primaire)', marginBottom: '1.25rem' }}>
            {oeuvre.resume}
          </p>

          <p style={{ color: 'var(--texte)', maxWidth: '72ch', marginBottom: 0 }}>
            {oeuvre.histoire}
          </p>
        </div>
      </div>
    </article>
  );
}