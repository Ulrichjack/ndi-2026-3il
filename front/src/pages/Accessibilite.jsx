export default function Accessibilite() {
  return (
    <section className="collection fiche-oeuvre" aria-labelledby="titre-accessibilite">
      <header className="collection-entete">
        <h1 id="titre-accessibilite">Accessibilité du musée</h1>
        <p>Les salles, la frise et la visite guidée sont accessibles au clavier et s’adaptent aux petits écrans.</p>
      </header>

      <h2>Se déplacer au clavier</h2>
      <p>Appuyez sur Tab pour passer d’un lien ou d’un bouton à l’autre. Le contour indique l’élément sélectionné. Le lien « Aller au contenu principal » est le premier élément de chaque page.</p>

      <h2>Parcourir les collections</h2>
      <p>Les boutons de la frise filtrent les œuvres par salle et annoncent le nombre de résultats. Dans la visite guidée, utilisez les boutons Précédent et Suivant ou les flèches gauche et droite. La progression et le titre de l’œuvre sont disponibles aux lecteurs d’écran.</p>

      <h2>Jouer avec Pingu</h2>
      <p>Sur l’accueil, le bouton « Réveiller Pingu » place le focus dans l’aire de jeu. Utilisez les flèches gauche et droite pour bouger, puis Haut ou Espace pour sauter. Sur écran tactile, les trois commandes se trouvent sous le niveau. Le bouton « Quitter le jeu » rétablit l’accueil.</p>
      <p>Le jeu demande de réagir à la position du personnage et des obstacles. La frise, les salles et la visite guidée restent accessibles depuis le musée.</p>
    </section>
  );
}
