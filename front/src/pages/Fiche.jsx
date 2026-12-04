import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import ImageOeuvre from '../components/ImageOeuvre';
import { getOeuvre } from '../lib/api';
import useRessource from '../lib/useRessource';

export default function Fiche() {
  const { id } = useParams();
  const { donnees: oeuvre, erreur } = useRessource(getOeuvre, id);

  if (erreur) {
    return (
      <section>
        <p role="alert">Cette œuvre est introuvable ou momentanément indisponible.</p>
        <Link to="/plan" className="bouton bouton-secondaire">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Toutes les salles</span>
        </Link>
      </section>
    );
  }

  if (!oeuvre) {
    return <p role="status">Chargement de l&apos;œuvre…</p>;
  }

  return (
    <article data-salle={oeuvre.salle} aria-labelledby="titre-oeuvre">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link
          to={oeuvre.salle ? `/salles/${encodeURIComponent(oeuvre.salle)}` : '/plan'}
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
          <span>{oeuvre.salle ? 'Retour à la salle' : 'Toutes les salles'}</span>
        </Link>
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
            overflow: 'hidden',
          }}
        >
          <ImageOeuvre oeuvre={oeuvre} className="fiche-image" />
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
              <time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time>
              {oeuvre.annee > 2026 && ' · Futur imaginé'}
            </span>
            {oeuvre.inventeur && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <User size={17} aria-hidden="true" />
                {oeuvre.inventeur}
              </span>
            )}
          </div>

          <h1 id="titre-oeuvre" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', marginBottom: '0.75rem' }}>
            {oeuvre.titre}
          </h1>

          {oeuvre.resume && (
            <p style={{ fontSize: '1.15rem', fontWeight: 500, color: 'var(--primaire)', marginBottom: '1.25rem' }}>
              {oeuvre.resume}
            </p>
          )}

          {oeuvre.histoire && (
            <p style={{ color: 'var(--texte)', maxWidth: '72ch', marginBottom: 0 }}>
              {oeuvre.histoire}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}