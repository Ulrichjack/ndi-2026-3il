import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LithaLoader } from 'litha-coffee-loader-spectres';
import { getSalle } from '../lib/api';
import { IconeSalle } from '../lib/icones.js';
import CarteOeuvre from '../components/CarteOeuvre';

export default function Salle() {
  const { id } = useParams();
  const [salle, setSalle] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let annule = false;
    setSalle(null);
    setErreur(null);

    const loader = new LithaLoader({
      message: 'Préparation de la salle…',
      sousMessage: 'Litha Espresso · Collection 2006–2046',
      duree: 1800,
      dureeMin: 1100,
    });

    loader
      .pendant(getSalle(id))
      .then((donnees) => {
        if (!annule) setSalle(donnees);
      })
      .catch((err) => {
        if (!annule) setErreur(err);
      });

    return () => {
      annule = true;
      loader.hide();
    };
  }, [id]);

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