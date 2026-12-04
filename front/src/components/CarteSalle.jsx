import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IconeSalle } from '../lib/icones.js';
import './Cartes.css';

export default function CarteSalle({ salle, nbOeuvres }) {
  return (
    <article
      className="carte"
      style={{ borderLeft: `4px solid ${salle.couleur || 'var(--laiton)'}` }}
    >
      <Link to={`/salles/${encodeURIComponent(salle.id)}`} className="carte-lien">
        <div className="carte-corps">
          <div style={{ color: salle.couleur || 'var(--laiton)' }}>
            <IconeSalle salle={salle} size={30} strokeWidth={1.5} />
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