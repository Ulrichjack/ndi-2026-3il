import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LithaLoader } from 'litha-coffee-loader-spectres';
import { getSalle } from '../lib/api';
import { IconeSalle } from '../lib/icones.js';
import useRessource from '../lib/useRessource';
import CarteOeuvre from '../components/CarteOeuvre';

export default function Salle() {
  const { id } = useParams();
  const { donnees: salle, erreur } = useRessource(getSalle, id);
  const loaderRef = useRef(null);
  const debutRef = useRef(0);

  useEffect(() => {
    if (import.meta.env.VITEST || import.meta.env.MODE === 'test') return undefined;

    const loader = new LithaLoader({
      message: 'Préparation de la salle…',
      sousMessage: 'Litha Espresso · Collection 2006–2046',
      duree: 1800,
    });
    loaderRef.current = loader;
    debutRef.current = Date.now();
    loader.show();

    return () => {
      loader.hide();
      loaderRef.current = null;
    };
  }, [id]);

  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader) return undefined;
    if (!erreur && (!salle || salle.id !== id)) return undefined;

    const ecoule = Date.now() - debutRef.current;
    const reste = Math.max(0, 1400 - ecoule);
    const timer = setTimeout(() => {
      loader.hide();
      if (loaderRef.current === loader) loaderRef.current = null;
    }, reste);

    return () => clearTimeout(timer);
  }, [id, salle, erreur]);

  const oeuvres = salle?.oeuvres ?? [];

  if (erreur) {
    return (
      <section data-salle={id}>
        <p role="alert">Cette salle est introuvable ou momentanément indisponible.</p>
        <Link to="/plan" className="bouton bouton-secondaire">
          <ArrowLeft size={17} aria-hidden="true" />
          <span>Retour au plan</span>
        </Link>
      </section>
    );
  }

  if (!salle) {
    return <p role="status">Chargement des œuvres…</p>;
  }

  return (
    <section data-salle={id} aria-labelledby="titre-salle">
      <Link
        to="/plan"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--primaire)',
          fontWeight: 600,
          textDecoration: 'none',
          marginBottom: '1.25rem',
        }}
      >
        <ArrowLeft size={17} aria-hidden="true" />
        <span>Toutes les salles</span>
      </Link>

      <header
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--bordure)',
          borderLeft: `8px solid ${salle.couleur || 'var(--laiton)'}`,
          borderRadius: 'var(--rayon)',
          padding: '1.75rem',
          boxShadow: 'var(--ombre)',
        }}
      >
        <div style={{ color: salle.couleur || 'var(--laiton)', marginBottom: '0.5rem' }}>
          <IconeSalle salle={salle} size={36} strokeWidth={1.5} />
        </div>
        <h1 id="titre-salle" style={{ marginBottom: '0.5rem' }}>
          {salle.nom}
        </h1>
        <p style={{ margin: 0, color: 'var(--texte-leger)', maxWidth: '65ch' }}>
          {salle.description}
        </p>
      </header>

      {oeuvres.length === 0 ? (
        <p style={{ marginTop: '2rem', color: 'var(--texte-leger)' }}>
          Cette salle ne présente encore aucune œuvre.
        </p>
      ) : (
        <div className="grille-cartes">
          {oeuvres.map((oeuvre) => (
            <CarteOeuvre key={oeuvre.id} oeuvre={oeuvre} />
          ))}
        </div>
      )}
    </section>
  );
}