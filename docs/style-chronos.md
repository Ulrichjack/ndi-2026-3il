# Style Chronos — repères visuels

> Proposition pour Stéphane. Rien d'obligatoire : prends ce qui t'aide,
> laisse le reste. Aucun fichier existant n'a été modifié.

## L'intention

Chronos, c'est **le temps** : horlogerie, astrolabes, laiton patiné, voûte
céleste. L'équipe s'appelle **Les Spectres d'Hadès** — mythologie grecque.
Un musée qui revient de 2046 : pas un dashboard, pas une startup.

**Ce qui fait « site généré » et qu'on évite :**

- le dégradé violet → bleu
- le fond sombre + accents néon fluo
- tout en une seule sans-serif
- des emojis en guise d'icônes
- des cartes toutes identiques, arrondies, avec la même ombre

## Palette

```css
:root {
  --nuit:        #0E1420;  /* fond profond, voûte céleste */
  --nuit-carte:  #161E2E;  /* fond des cartes, un cran plus clair */
  --laiton:      #C9A227;  /* ACCENT PRINCIPAL — or d'astrolabe */
  --laiton-doux: #8A6F1E;  /* bordures, états discrets */
  --patine:      #4E7A6B;  /* accent secondaire, cuivre oxydé */
  --ivoire:      #EDE4D3;  /* texte — jamais du blanc pur */
  --ivoire-doux: #8E97A8;  /* texte secondaire */
  --ligne:       #252E40;  /* séparateurs */
}
```

**Une seule couleur d'accent forte : le laiton.** Liens, boutons, titres
actifs, chiffres clés. Si tout est accentué, rien ne l'est.

Les couleurs par salle de `musee.json` servent à **différencier les salles**,
mais en touches : une bordure gauche, un point, un soulignement. Pas en aplat
de fond, sinon le musée part dans tous les sens.

```css
/* la couleur de la salle en touche, pas en fond */
.carte-salle { border-left: 3px solid var(--couleur-salle); }
```

## Typographie

Le contraste **serif pour les titres / sans-serif pour le texte** fait
immédiatement « musée ». C'est le geste le plus rentable du guide.

Polices libres, à héberger dans `front/public/fonts/` (pas de CDN : la
politique de sécurité du site bloque les ressources externes) :

| Usage | Police | Pourquoi |
|---|---|---|
| Titres | **Cormorant Garamond** ou **Playfair Display** | empattements, caractère, cartel de musée |
| Texte | **Inter**, **Source Sans** ou la police système | lisible, discret |
| Chiffres, code | **JetBrains Mono** | les années, les identifiants |

```css
h1, h2, h3 { font-family: "Cormorant Garamond", Georgia, serif;
             font-weight: 600; letter-spacing: -0.01em; }
body       { font-family: Inter, system-ui, sans-serif; }
.annee     { font-family: "JetBrains Mono", ui-monospace, monospace; }
```

## L'année, symbole du temps

La donnée la plus forte du musée est déjà dans le JSON : **l'année**.
L'afficher en très grand sur chaque fiche coûte une ligne et porte tout le
thème.

```css
.annee-grande {
  font-family: "JetBrains Mono", monospace;
  font-size: clamp(2.5rem, 8vw, 5rem);
  color: var(--laiton);
  line-height: 1;
}
```

Et distinguer le réel de l'imaginé — le musée gagne en honnêteté et en
intrigue :

```jsx
const EST_IMAGINEE = oeuvre.annee > 2026
<span className={EST_IMAGINEE ? 'badge-futur' : 'badge-reel'}>
  {EST_IMAGINEE ? 'archive du futur' : 'fait établi'}
</span>
```

## Icônes

`lucide-react` est déjà installé : ce sont des SVG, bien plus nets que des
emojis et correctement lus par les lecteurs d'écran quand on les masque avec
`aria-hidden`.

Le composant est prêt dans **`front/src/lib/icones.js`** :

```jsx
import { IconeSalle } from '../lib/icones.js'

<IconeSalle salle={salle} size={32} strokeWidth={1.5} />
```

Il reprend l'emoji de `musee.json` en repli si Blaise ajoute une salle.
**Le JSON n'a pas besoin de changer.**

`strokeWidth={1.5}` : les traits fins font plus soigné que l'épaisseur par
défaut.

## Rythme et espacement

Une échelle unique, multiple de 4 — un espacement choisi au hasard se voit.

```css
:root {
  --p1: 0.25rem; --p2: 0.5rem; --p3: 1rem;
  --p4: 1.5rem;  --p5: 2.5rem; --p6: 4rem;
}
```

Largeur de lecture : **65 à 75 caractères** maximum pour les textes longs
(`max-width: 68ch`). Au-delà, l'œil se perd en revenant à la ligne — c'est
le même principe que les 80 colonnes de la version curl.

## Accessibilité — non négociable

Le sujet dit « ouvert au plus grand nombre », et c'est noté.

- **Contraste** : ivoire sur nuit = bon. Vérifier le laiton sur fond sombre
  (viser 4,5:1 pour le texte) — le laiton convient aux gros titres et aux
  bordures, moins au petit texte gris.
- **Focus visible** : ne jamais faire `outline: none` sans remplacement.
  ```css
  :focus-visible { outline: 2px solid var(--laiton); outline-offset: 2px; }
  ```
- **Zone tactile** : 44 × 44 px minimum pour tout ce qui se clique.
- **Mouvement** : respecter le réglage système.
  ```css
  @media (prefers-reduced-motion: reduce) {
    * { animation-duration: .01ms !important; transition-duration: .01ms !important; }
  }
  ```
- `front/index.html` : **`lang="fr"`**, un vrai `<title>` et une
  `<meta name="description">`. Ce sont trois lignes et Lighthouse les compte.

## Trois gestes, par ordre de rentabilité

1. **Serif pour les titres** — change tout, coûte une déclaration CSS
2. **L'année en très grand** sur les fiches d'œuvre
3. **Une seule couleur d'accent**, le laiton, partout

## Ce qu'on ne touche pas

- `back/data/musee.json` — c'est le fichier de Blaise
- `pingouin/` — c'est celui de Bryan et Blaise
- Les couleurs des salles viennent du JSON : on les affiche, on ne les
  redéfinit pas dans le CSS
