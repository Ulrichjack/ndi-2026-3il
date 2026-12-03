import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './Cartes.css';

export default function CarteSalle({ salle, nbOeuvres }) {
  return (
    <article
      className="carte"
      style={{ borderTop: `6px solid ${salle.couleur || 'var(--primaire)'}` }}
    >
      <Link to={`/salles/${salle.id}`} className="carte-lien">
        <div className="carte-corps">
          <div style={{ fontSize: '2rem', lineHeight: 1 }} aria-hidden="true">
            {salle.emoji || '🏛️'}
          </div>
          <h2 className="carte-titre">{salle.nom}</h2>
          <p className="carte-description">{salle.description}</p>
          <span className="carte-action">
            <span>
              Explorer{typeof nbOeuvres === 'number' ? ` (${nbOeuvres})` : ''}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}