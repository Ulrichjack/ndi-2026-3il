import { Link } from 'react-router-dom';
import { ArrowRight, ImageOff } from 'lucide-react';
import './Cartes.css';

export default function CarteOeuvre({ oeuvre }) {
  const srcImage = oeuvre.image
    ? oeuvre.image.startsWith('http') || oeuvre.image.startsWith('/')
      ? oeuvre.image
      : `/images/${oeuvre.image}`
    : null;

  return (
    <article className="carte">
      <Link to={`/oeuvres/${oeuvre.id}`} className="carte-lien">
        <div className="carte-visuel">
          {/* Dimensions explicites sur l'image : sans elles la grille
              sautait au chargement (decalage cumulatif de mise en page). */}
          {srcImage ? (
            <img
              src={srcImage}
              alt={oeuvre.alt || oeuvre.titre}
              width="1024"
              height="640"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <ImageOff size={28} aria-hidden="true" style={{ margin: '0 auto 0.35rem' }} />
              <span style={{ fontSize: '0.85rem' }}>{oeuvre.annee}</span>
            </div>
          )}
        </div>
        <div className="carte-corps">
          <span className="carte-meta">
            {oeuvre.annee} · {oeuvre.inventeur}
          </span>
          <h2 className="carte-titre">{oeuvre.titre}</h2>
          <p className="carte-description">{oeuvre.resume}</p>
          <span className="carte-action">
            <span>Lire la fiche</span>
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}