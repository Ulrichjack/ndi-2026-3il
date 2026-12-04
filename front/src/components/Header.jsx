import { Link, NavLink } from 'react-router-dom';
import { Landmark, Map, Clock, Compass, Gamepad2 } from 'lucide-react';

export default function Header() {
  return (
    <header className="site-header">
      <div className="conteneur header-contenu">
        <Link to="/" className="brand">
          <Landmark size={24} strokeWidth={1.5} aria-hidden="true" />
          <span>La Galerie Demain</span>
        </Link>

        <nav aria-label="Navigation principale">
          <ul className="nav-liste">
            <li>
              <NavLink to="/" end className="nav-lien">
                Accueil
              </NavLink>
            </li>
            <li>
              <NavLink to="/plan" className="nav-lien">
                <Map size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>Plan</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/frise" className="nav-lien">
                <Clock size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>Frise</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/visite" className="nav-lien">
                <Compass size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>Visite guidée</span>
              </NavLink>
            </li>
            <li>
              <a href="/pingouin" className="nav-lien nav-lien-jeu">
                <Gamepad2 size={17} strokeWidth={1.5} aria-hidden="true" />
                <span>Salle des jeux</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}