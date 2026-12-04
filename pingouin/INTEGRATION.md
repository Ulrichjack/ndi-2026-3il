# Intégrer le moteur de Pingu

Dans la page du jeu, charger `<script src="./game.js" defer></script>`. Le script mesure les éléments HTML et chronomètre le temps passé dans les salles. Les boutons Jouer et Reprendre placent le focus dans l’arène. Utiliser ←, → et ↑ ou Espace pour jouer. Les boutons tactiles peuvent être maintenus, y compris pendant un saut.

FastAPI redirige `/pingouin` vers `/pingouin/`, où il sert `pingouin/index.html`. Les chemins relatifs chargent `./game.js`, les styles et les images dans le même dossier.

Sur l’accueil React, le bouton « Réveiller Pingu » charge ce même script depuis `/pingouin/game.js`. `data-jeu-integre` réserve l’initialisation à React via `window.monterJeuPingouin(racine, { integre: true })`. La fonction retournée libère les événements, l’observateur et la boucle quand on quitte le jeu ou la page. Les cartes du catalogue restent les mêmes éléments HTML entre la visite et le jeu.

## Structure de la page

| Attribut | Rôle |
| --- | --- |
| `data-jeu-pingouin` | Conteneur du jeu, des compteurs et des commandes. Les états sont `pret`, `en-cours`, `pause`, `transition` et `gagne`. |
| `data-niveau` | Aire de jeu avec `tabindex="0"`, un nom accessible et `position: relative`. Sa taille est définie par le CSS. |
| `data-scene` | Disposition HTML d’une salle à l’intérieur de l’arène. Chaque scène contient un départ, une sortie et son propre décor. `data-objectif` décrit l’action à réaliser. |
| `data-pingu` | Image dans l’aire de jeu, avec la ressource officielle, un texte alternatif et des dimensions définies en CSS ou dans le HTML. |
| `data-depart` | Repère invisible dont le coin supérieur gauche correspond au pied gauche de Pingu. Utiliser `visibility: hidden` pour conserver sa géométrie. |
| `data-score`, `data-temps`, `data-cartels` | Compteurs mis à jour à chaque changement de valeur. |
| `data-panneau` | Écran affiché pendant l’état correspondant. Les boutons commencent, poursuivent ou relancent la partie. Le panneau `gagne` affiche le bilan et le record local, si celui-ci est battu. |
| `data-commande="gauche"`, `"droite"`, `"saut"` | Trois `<button type="button">` avec des noms explicites et `touch-action: none`. Les placer hors de `data-niveau` pour laisser l’aire libre. |

Le niveau utilise les pixels CSS. Placer l’image directement dans `data-niveau`, en position absolue à l’origine du niveau. Le script écrit sa propriété `translate`. Garder le niveau et ses ancêtres sans mise à l’échelle CSS.

```css
[data-niveau] { position: relative; }
[data-pingu] { position: absolute; top: 0; left: 0; pointer-events: none; }
[data-ramasse], [data-ouvert] { visibility: hidden; }
[hidden] { display: none !important; }
[data-commande] { touch-action: none; min-width: 44px; min-height: 44px; }
```

## Éléments du niveau

| Attribut | Comportement |
| --- | --- |
| `data-plateforme` | Pingu peut traverser l’élément en montant et atterrir sur son bord supérieur. Applicable aux `<p>`, `<h2>` ou à chaque `<li>` d’un escalier. |
| `data-mur` | Bloque Pingu sur les quatre côtés. Applicable à un `<form>` ou une porte. |
| `data-objet` | À ramasser par contact. `data-objet="5"` ajoute cinq points, un attribut vide ajoute un point. Le moteur pose `data-ramasse` sans déplacer le décor. |
| `data-danger` | Renvoie à l’entrée de la scène, comme une chute. Score, temps, objets ramassés et portes ouvertes sont conservés. Avec `data-cycle`, la zone passe par les phases Éteint, Alerte et Actif en boucle. |
| `data-sortie` | Atteindre la zone ouvre la salle suivante ou termine la partie. `data-porte` référence une porte à ouvrir. `data-cartels-requis` fixe le nombre de cartels nécessaire pour déverrouiller la sortie. |
| `data-interrupteur="id-porte"` | Sur un `<button type="button">`. Pingu le déclenche en se posant dessus. Le bouton s’active aussi directement au clic ou au clavier et reçoit `aria-pressed`. La cible doit être dans le même niveau et porter `id="id-porte"` et `data-mur`. |
| `data-trampoline` | Surface de rebond automatique. Sur un `<input type="range">`, la valeur règle la hauteur du rebond. Donner au curseur un libellé et laisser de l’espace au-dessus. |

Placer le départ sur une plateforme avec de la place pour Pingu. Vérifier les distances de saut à 320 px et sur ordinateur. Un saut maintenu monte d’environ 90 px. Un trampoline monte d’environ 145 à 375 px selon son réglage.

## Mascotte et rendu

[La fiche officielle du défi](https://www.nuitdelinfo.com/defis/01a23610-d89d-7a23-9c3b-57ec4a00a326) demande d’intégrer Pingu de KPS dans la page HTML du défi principal et de faire des balises de vrais éléments jouables. La page affiche le pingouin du logo officiel KPS. Si une ressource dédiée est fournie séparément, remplacer la source de l’image `data-pingu` dans `index.html`. Le texte du dépôt se trouve dans `docs/rendus.md`.
