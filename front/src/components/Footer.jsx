import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="conteneur footer-contenu">
        <p style={{ margin: 0 }}>
          Musée des réussites de l&apos;Humanité (2006–2046) — Licence MIT
        </p>
        <p style={{ margin: 0 }}>
          Nuit de l&apos;Info 2026 · Les Spectres d&apos;Hadès (3iL Ingénieurs)
        </p>
        <Link to="/accessibilite">Accessibilité</Link>
      </div>
    </footer>
  );
}
