import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section style={{ textAlign: 'center', padding: '3rem 1rem' }}>
      <h1>404 — Salle introuvable</h1>
      <p style={{ color: 'var(--texte-leger)', marginBottom: '1.5rem' }}>
        Cette aile du musée n&apos;existe pas (encore).
      </p>
      <Link to="/" className="bouton bouton-primaire">
        Retour à l&apos;accueil
      </Link>
    </section>
  );
}