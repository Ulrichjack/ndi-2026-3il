import Header from './Header';
import Footer from './Footer';
import './Layout.css';

export default function Layout({ children }) {
  return (
    <div className="site-wrapper">
      <a href="#contenu" className="skip-link">
        Aller au contenu principal
      </a>
      <Header />
      <main id="contenu" className="site-main" tabIndex={-1}>
        <div className="conteneur">{children}</div>
      </main>
      <Footer />
    </div>
  );
}