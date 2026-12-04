import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Gamepad2, Sparkles } from 'lucide-react';
import { CommandesPingouin, CompteursPingouin, PanneauxPingouin } from '../components/PingouinAccueil';
import { getMusee } from '../lib/api';
import { chargerPingouin } from '../lib/pingouin';
import '../styles/accueil.css';

export default function Accueil() {
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [moteur, setMoteur] = useState(null);
  const [chargementJeu, setChargementJeu] = useState(false);
  const [erreurJeu, setErreurJeu] = useState(false);
  const accueil = useRef(null);
  const boutonJeu = useRef(null);
  const jeuActif = moteur !== null;

  useEffect(() => {
    getMusee()
      .then(setDonnees)
      .catch((err) => setErreur(err.message));
  }, []);

  useEffect(() => {
    if (moteur) return moteur.monter(accueil.current, { integre: true });
  }, [moteur]);

  async function basculerJeu() {
    if (jeuActif) {
      setMoteur(null);
      boutonJeu.current?.focus();
      return;
    }

    setChargementJeu(true);
    setErreurJeu(false);
    try {
      const monter = await chargerPingouin();
      setMoteur({ monter });
    } catch {
      setErreurJeu(true);
    } finally {
      setChargementJeu(false);
    }
  }

  if (erreur) {
    return <p role="alert">Impossible de charger le musée : {erreur}</p>;
  }

  if (!donnees) {
    return <p aria-live="polite">Ouverture des portes du musée…</p>;
  }

  const { musee, salles = [], oeuvres = [], parcours = [] } = donnees;
  const oeuvresParId = new Map(oeuvres.map((oeuvre) => [oeuvre.id, oeuvre]));
  const selection = [...new Set([...parcours, ...oeuvresParId.keys()])]
    .map((id) => oeuvresParId.get(id))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <section
      className="accueil"
      ref={accueil}
      aria-labelledby="titre-accueil"
      data-jeu-pingouin=""
      data-jeu-integre=""
      data-jeu-actif={jeuActif ? '' : undefined}
    >
      <div className="accueil-barre">
        {jeuActif ? <CompteursPingouin total={selection.length} /> : (
          <p className="accueil-epoque"><Sparkles size={18} aria-hidden="true" /> Rétrospective 2006 – 2046</p>
        )}
        {selection.length > 0 && (
          <button
            ref={boutonJeu}
            type="button"
            className="bouton bouton-secondaire"
            aria-controls="accueil-terrain"
            disabled={chargementJeu}
            onClick={basculerJeu}
          >
            <Gamepad2 size={18} aria-hidden="true" />
            {jeuActif ? 'Quitter le jeu' : chargementJeu ? 'Réveil de Pingu…' : 'Réveiller Pingu'}
          </button>
        )}
      </div>
      {erreurJeu && <p className="accueil-jeu-erreur" role="alert">Le jeu est momentanément indisponible. Réessaie dans un instant.</p>}
      {jeuActif && (
        <p id="accueil-commandes" className="accueil-pingu-aide">
          <span data-objectif>Récupère les cartels en sautant sur les fiches du musée.</span>{' '}
          <span>← → pour bouger, ↑ ou Espace pour sauter. Maintiens le saut pour monter plus haut.</span>
        </p>
      )}

      <div
        id="accueil-terrain"
        className="accueil-terrain"
        data-niveau=""
        tabIndex={jeuActif ? 0 : undefined}
        role={jeuActif ? 'region' : undefined}
        aria-label={jeuActif ? 'Aire de jeu du Pingouin' : undefined}
        aria-describedby={jeuActif ? 'accueil-commandes' : undefined}
        style={jeuActif ? { '--accueil-jeu-decor': "url('/pingouin/galerie.webp')" } : undefined}
      >
        <div className="accueil-scene" data-scene="" data-objectif="Récupère les cartels en sautant sur les fiches du musée.">
          <h1 id="titre-accueil" className="accueil-titre">{musee.nom}</h1>
          <p className="accueil-accroche">{musee.accroche}</p>

          <div className="accueil-liens accueil-navigation">
            <Link to="/plan" className="bouton bouton-primaire">
              <span>Commencer la visite</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/visite" className="bouton bouton-secondaire">
              <Compass size={18} aria-hidden="true" />
              <span>Visite guidée</span>
            </Link>
          </div>

          <p className="accueil-chiffres" data-plateforme="">
            <strong>{salles.length}</strong> salles thématiques · <strong>{oeuvres.length}</strong> réussites exposées
          </p>

          {selection.length > 0 && (
            <section className="accueil-decouvrir" aria-labelledby="titre-decouvrir">
              <h2 id="titre-decouvrir">À découvrir</h2>
              <ul className="accueil-vitrines" role="list">
                {selection.map((oeuvre) => (
                  <li className="accueil-vitrine" data-plateforme="" key={oeuvre.id}>
                    <Link to={`/oeuvres/${encodeURIComponent(oeuvre.id)}`}>
                      <time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time>
                      <span>{oeuvre.titre}</span>
                    </Link>
                    {jeuActif && (
                      <span className="accueil-cartel" data-objet="100" role="img" aria-label={`Cartel de l’œuvre ${oeuvre.titre}`}>
                        +100
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {jeuActif && (
            <>
              <span className="accueil-depart" data-depart="" aria-hidden="true"></span>
              <span className="accueil-sortie" data-sortie="" data-cartels-requis={selection.length} data-verrouille="">
                <span>Sortie</span><span data-sortie-verrou>0/{selection.length}</span>
              </span>
            </>
          )}
        </div>

        {jeuActif && (
          <>
            <img className="accueil-pingu" data-pingu="" src="/pingouin/pingu-kps.png" width="40" height="40" alt="Pingu, le pingouin du logo officiel de KPS" />
            <PanneauxPingouin />
          </>
        )}
      </div>
      {jeuActif && (
        <>
          <CommandesPingouin />
          <p className="accueil-annonce" role="status" data-annonce=""></p>
        </>
      )}
    </section>
  );
}
