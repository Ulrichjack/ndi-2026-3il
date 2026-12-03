import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const pagePrecedente = useRef(pathname);
  const contenu = useRef(null);

  useEffect(() => {
    if (pagePrecedente.current === pathname) return;

    pagePrecedente.current = pathname;
    window.scrollTo(0, 0);
    contenu.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="site-wrapper">
      <a href="#contenu" className="skip-link">
        Aller au contenu principal
      </a>
      <Header />
      <main ref={contenu} id="contenu" className="site-main" tabIndex={-1}>
        <div className="conteneur">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
