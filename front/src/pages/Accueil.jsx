import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Compass, Gamepad2, Sparkles, Clock3, Terminal, Accessibility, Trophy } from 'lucide-react';
import { CommandesPingouin, CompteursPingouin, PanneauxPingouin } from '../components/PingouinAccueil';
import { getMusee, getVotes } from '../lib/api';
import CarteSalle from '../components/CarteSalle';
import ImageOeuvre from '../components/ImageOeuvre';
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

  const [votes, setVotes] = useState({ total: 0, classement: [] });
  const [parametres, setParametres] = useSearchParams();

  useEffect(() => {
    getMusee()
      .then(setDonnees)
      .catch((err) => setErreur(err.message));
  }, []);

  useEffect(() => {
    getVotes().then(setVotes).catch(() => {});
  }, []);

  useEffect(() => {
    if (moteur) return moteur.monter(accueil.current, { integre: true });
  }, [moteur]);

  // /?jeu=1 arme la partie : c'est ainsi que la barre de navigation lance
  // le jeu depuis n'importe quelle page du musee. Tous les changements
  // d'etat ont lieu apres l'attente, jamais pendant l'effet lui-meme.
  useEffect(() => {
    if (parametres.get('jeu') !== '1' || moteur) return undefined;

    let annule = false;

    const lancer = async () => {
      try {
        const monter = await chargerPingouin();
        if (!annule) setMoteur({ monter });
      } catch {
        if (!annule) setErreurJeu(true);
      } finally {
        // On retire le parametre pour que recharger la page n'impose pas
        // une nouvelle partie.
        if (!annule) setParametres({}, { replace: true });
      }
    };

    // La fonction traite deja ses erreurs ; le catch final satisfait
    // l'exigence d'un gestionnaire explicite sur la promesse.
    lancer().catch(() => {});
    return () => { annule = true; };
  }, [parametres, moteur, setParametres]);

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
    // Trois oeuvres : la disposition du niveau est reglee pour ce nombre.
    // En passant a six, les cartels supplementaires devenaient
    // inatteignables et la sortie ne s'ouvrait plus.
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
            className={jeuActif ? 'bouton bouton-secondaire' : 'bouton bouton-primaire bouton-jeu'}
            aria-controls="accueil-terrain"
            disabled={chargementJeu}
            onClick={basculerJeu}
          >
            <Gamepad2 size={20} aria-hidden="true" />
            {jeuActif
              ? 'Quitter le jeu'
              : chargementJeu
                ? 'Réveil de Pingu…'
                : 'Réveiller Pingu — jouer dans la page'}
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
          {/* Les elements de la page servent au jeu : le titre et
              l'accroche deviennent des plateformes. Le groupe de boutons
              n'en est pas un : le CSS le masque pendant une partie, il
              n'aurait donc aucune dimension a mesurer. */}
          <h1 id="titre-accueil" className="accueil-titre" data-plateforme="">
            {musee.nom}
          </h1>
          <p className="accueil-accroche" data-plateforme="">{musee.accroche}</p>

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
                      {/* L'image est retiree pendant une partie : elle
                          changerait la hauteur des plateformes de Pingu. */}
                      {!jeuActif && <ImageOeuvre oeuvre={oeuvre} className="accueil-vignette" />}
                      <time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time>
                      <span>{oeuvre.titre}</span>
                    </Link>
                    {jeuActif && (
                      <span
                        className="accueil-cartel"
                        data-objet="100"
                        data-oeuvre={oeuvre.titre}
                        role="img"
                        aria-label={`Cartel de l’œuvre ${oeuvre.titre}, ${oeuvre.annee}`}
                      >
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
      {!jeuActif && (
        <>
          <hr className="filet" />

          <section className="accueil-salles" aria-labelledby="titre-salles">
            <p className="intitule">Le musée</p>
            <h2 id="titre-salles">Cinq salles, quarante ans de réussites</h2>
            <div className="grille-cartes">
              {salles.map((salle) => (
                <CarteSalle
                  key={salle.id}
                  salle={salle}
                  nbOeuvres={
                    salle.nb_oeuvres ??
                    oeuvres.filter((o) => o.salle === salle.id).length
                  }
                />
              ))}
            </div>
          </section>

          <hr className="filet" />

          <section className="accueil-votes" aria-labelledby="titre-votes">
            <p className="intitule">Le choix des visiteurs</p>
            <h2 id="titre-votes">
              <Trophy size={22} aria-hidden="true" /> Quelle réussite vous marque le plus ?
            </h2>
            {votes.classement.length > 0 ? (
              <ol className="accueil-classement" role="list">
                {votes.classement.slice(0, 5).map((entree, rang) => (
                  <li key={entree.oeuvre}>
                    <span className="accueil-rang">{rang + 1}</span>
                    <Link to={`/oeuvres/${encodeURIComponent(entree.oeuvre)}`}>
                      {entree.titre}
                    </Link>
                    <span className="annee">{entree.annee}</span>
                    <span className="accueil-voix">
                      {entree.voix} voix
                      <span
                        className="accueil-barre"
                        style={{
                          '--part': `${Math.round((100 * entree.voix) / Math.max(1, votes.total))}%`,
                        }}
                      />
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="accueil-vide">
                Aucun vote pour l’instant. Soyez le premier à choisir, depuis une
                fiche d’œuvre ou depuis votre terminal.
              </p>
            )}
          </section>

          <hr className="filet" />

          <section className="accueil-chemins" aria-labelledby="titre-chemins">
            <p className="intitule">Autres façons de visiter</p>
            <h2 id="titre-chemins">Le musée s’explore de plusieurs manières</h2>
            <ul className="accueil-grille-chemins" role="list">
              <li>
                <Clock3 size={26} aria-hidden="true" />
                <h3><Link to="/frise">La frise chronologique</Link></h3>
                <p>Parcourir les {oeuvres.length} réussites dans l’ordre du temps.</p>
              </li>
              <li>
                <Gamepad2 size={26} aria-hidden="true" />
                <h3>La Salle des jeux</h3>
                <p>
                  Pingu se sert des éléments de cette page comme plateformes :
                  le titre, les paragraphes, la liste des œuvres.
                </p>
                <button
                  type="button"
                  className="bouton bouton-secondaire accueil-chemin-bouton"
                  disabled={chargementJeu}
                  onClick={() => {
                    basculerJeu().catch(() => {})
                    accueil.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                >
                  Jouer dans cette page
                </button>
                <a className="accueil-chemin-lien" href="/pingouin/">
                  ou en plein écran
                </a>
              </li>
              <li>
                <Terminal size={26} aria-hidden="true" />
                <h3>Depuis un terminal</h3>
                <p>Le musée entier, en texte, sans navigateur :</p>
                <code className="accueil-commande">curl -sL chronos-2046.onrender.com</code>
              </li>
              <li>
                <Accessibility size={26} aria-hidden="true" />
                <h3><Link to="/accessibilite">Accessibilité</Link></h3>
                <p>Clavier, lecteurs d’écran, contrastes et animations réduites.</p>
              </li>
            </ul>
          </section>
        </>
      )}
      {jeuActif && (
        <>
          <CommandesPingouin />
          <p className="accueil-annonce" role="status" data-annonce=""></p>
        </>
      )}
    </section>
  );
}
