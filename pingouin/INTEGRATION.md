# Intégrer le moteur de Pingu

Dans la page du niveau, charger `<script src="./game.js" defer></script>`. Le script utilise la géométrie des éléments HTML et démarre le chronomètre à la première commande. Au clavier, placer le focus sur l’aire de jeu puis utiliser ←, → et ↑ ou Espace. Les boutons tactiles peuvent être maintenus, y compris pendant un saut.

FastAPI sert `pingouin/index.html` à l’adresse `/pingouin/`. Utiliser cette URL dans le lien du musée et pour vérifier la page déployée. Elle permet au navigateur de charger `./game.js`, les styles et les images dans le même dossier.

## Structure de la page

| Attribut | Rôle |
| --- | --- |
| `data-jeu-pingouin` | Conteneur du jeu, du HUD et des commandes. Le moteur renseigne `data-etat` avec `pret`, `en-cours` ou `gagne`. |
| `data-niveau` | Aire de jeu avec `tabindex="0"`, un nom accessible et `position: relative`. Garder sa taille définie par le décor ou le CSS. |
| `data-pingu` | Image dans l’aire de jeu, avec la ressource officielle, un texte alternatif et des dimensions définies en CSS ou dans le HTML. |
| `data-depart` | Repère invisible dont le coin supérieur gauche correspond au pied gauche de Pingu. Utiliser `visibility: hidden` pour conserver sa géométrie. |
| `data-score`, `data-temps` | Compteurs dans le conteneur du jeu. Éviter les annonces vocales automatiques sur le chronomètre. |
| `data-fin` | Écran initialement `hidden`, avec `tabindex="-1"` pour recevoir le focus à la victoire. Il peut contenir `data-score-final`, `data-temps-final` et un bouton `data-rejouer`. |
| `data-commande="gauche"`, `"droite"`, `"saut"` | Trois `<button type="button">` avec des noms explicites et `touch-action: none`. Les placer hors de `data-niveau` pour laisser l’aire libre. |

Le niveau utilise les pixels CSS. Placer l’image directement dans `data-niveau`, en position absolue à l’origine du niveau. Le script écrit sa propriété `translate`. Garder le niveau et ses ancêtres sans mise à l’échelle CSS.

```css
[data-niveau] { position: relative; }
[data-pingu] { position: absolute; top: 0; left: 0; pointer-events: none; }
[data-ramasse], [data-ouvert] { visibility: hidden; }
[data-fin][hidden] { display: none; }
[data-commande] { touch-action: none; min-width: 44px; min-height: 44px; }
```

## Éléments du niveau

| Attribut | Comportement |
| --- | --- |
| `data-plateforme` | Pingu peut traverser l’élément en montant et atterrir sur son bord supérieur. Applicable aux `<p>`, `<h2>` ou à chaque `<li>` d’un escalier. |
| `data-mur` | Bloque Pingu sur les quatre côtés. Applicable à un `<form>` ou une porte. |
| `data-objet` | À ramasser par contact. `data-objet="5"` ajoute cinq points, un attribut vide ajoute un point. Le moteur pose `data-ramasse` sans déplacer le décor. |
| `data-danger` | Renvoie au départ, comme une chute sous le niveau. Score, temps, objets ramassés et portes ouvertes sont conservés. |
| `data-sortie` | Atteindre la zone déclenche la victoire. Placer une porte devant la sortie si son ouverture doit être nécessaire. |
| `data-interrupteur="id-porte"` | Sur un `<button type="button">`. Pingu le déclenche en se posant dessus. Le bouton s’active aussi directement au clic ou au clavier et reçoit `aria-pressed`. La cible doit être dans le même niveau et porter `id="id-porte"` et `data-mur`. |
| `data-trampoline` | Surface de rebond automatique. Sur un `<input type="range">`, la valeur règle la hauteur du rebond. Donner au curseur un libellé et laisser de l’espace au-dessus. |

Placer le départ sur une plateforme, avec de la place pour Pingu. Vérifier que les surfaces restent accessibles à 320 px de large et que les commandes restent visibles pendant le jeu. Le saut normal monte d’environ 90 px. Un trampoline monte d’environ 145 à 375 px selon son réglage.

## Mascotte et rendu

[La fiche officielle du défi](https://www.nuitdelinfo.com/defis/01a23610-d89d-7a23-9c3b-57ec4a00a326) demande d’intégrer Pingu de KPS dans la page HTML du défi principal et de faire des balises de vrais éléments jouables. Brancher le fichier fourni par KPS sur `data-pingu`. Vérifier les modalités de dépôt dans l’espace équipe, dès qu’elles sont accessibles. Préparer l’URL jouable et les cinq lignes sur l’histoire, les commandes et les balises, comme prévu dans `docs/bryan.md`.
