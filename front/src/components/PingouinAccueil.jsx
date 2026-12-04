export function CompteursPingouin({ total }) {
  return (
    <div className="compteurs accueil-pingu-compteurs" role="group" aria-label="État de la partie">
      <span>Cartels <output data-cartels aria-live="off">0</output> / {total}</span>
      <span>Temps <strong data-temps>00:00</strong></span>
      <button type="button" className="bouton bouton-secondaire" data-pause>Pause</button>
    </div>
  );
}

export function PanneauxPingouin() {
  return (
    <>
      <section className="accueil-pingu-voile" data-panneau="pause" aria-labelledby="accueil-titre-pause" hidden>
        <div>
          <h2 id="accueil-titre-pause">Partie en pause</h2>
          <button type="button" className="bouton bouton-primaire" data-reprendre>Reprendre</button>
        </div>
      </section>
      <section className="accueil-pingu-voile" data-panneau="gagne" aria-labelledby="accueil-titre-victoire" hidden>
        <div>
          <h2 id="accueil-titre-victoire">Cartels retrouvés !</h2>
          <p data-bilan></p>
          <div className="accueil-liens">
            <button type="button" className="bouton bouton-primaire" data-rejouer>Rejouer</button>
            <a className="bouton bouton-secondaire" href="/pingouin/">Jouer en plein écran</a>
          </div>
        </div>
      </section>
    </>
  );
}

export function CommandesPingouin() {
  return (
    <div className="commandes accueil-pingu-commandes" role="group" aria-label="Commandes du Pingouin">
      <button type="button" className="bouton bouton-secondaire" data-commande="gauche"><span aria-hidden="true">←</span> Gauche</button>
      <button type="button" className="bouton bouton-secondaire" data-commande="droite">Droite <span aria-hidden="true">→</span></button>
      <button type="button" className="bouton bouton-primaire" data-commande="saut"><span aria-hidden="true">↑</span> Sauter</button>
    </div>
  );
}
