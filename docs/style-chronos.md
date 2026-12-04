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

---

# Page d'accueil — ce qui manque

> Ajouté après relecture de louvre.fr, visitabudhabi.ae/things-to-do/culture
> et madametussauds.com. On s'inspire de leur **structure**, pas de leur
> graphisme.

## Le constat

`Accueil.jsx` contient **une seule section** : un bloc de titre. Le Louvre
en a sept, Abu Dhabi six. C'est la raison du « trop vide » — ce n'est pas
une question de couleur, c'est une question de **nombre de sections**.

## Ce que font les vrais sites de musée

| Louvre | Abu Dhabi Culture | Principe |
|---|---|---|
| Hero + horaires + 2 boutons | Grande image + titre + fil d'Ariane | On sait **où on est** et **quoi faire** en 2 secondes |
| « À la une » : 4 expositions | « Where to begin » : 3 blocs | Une **entrée éditoriale**, pas une liste brute |
| « Plongez au cœur » : œuvres phares | Grille modulable de 6 articles | Des **images** qui donnent envie |
| « Vous souhaitez » : 6 parcours | Catalogue thématique en grille | Plusieurs **façons d'entrer** dans la collection |
| Préparer sa visite | FAQ condensée | On **répond aux questions** avant qu'on les pose |

Le point commun : **la découverte progressive**. On ne jette pas un
catalogue, on propose des chemins.

## Structure proposée pour Chronos 2046

Sept sections, toutes alimentées par des données **déjà disponibles** dans
l'API. Aucune n'exige de nouveau contenu de Blaise.

### 1. Hero — « où suis-je, que puis-je faire »

Le nom, l'accroche, et **deux boutons seulement** :
*Commencer la visite guidée* · *Explorer les salles*

Le Louvre affiche « ouvert aujourd'hui 9h-21h ». L'équivalent ici, c'est le
**statut du musée**, qui donne instantanément l'échelle de la collection :

```jsx
<p className="hero-chiffres">
  <strong>{oeuvres.length}</strong> œuvres ·
  <strong>{salles.length}</strong> salles ·
  de <strong>{anneeMin}</strong> à <strong>{anneeMax}</strong>
</p>
```

### 2. L'œuvre du moment

L'équivalent du « À la une ». Une œuvre en grand, son année en très gros,
son résumé, un lien vers sa fiche. `GET /api/oeuvres` suffit — on peut
prendre la première du parcours, ou une au hasard pour que la page change à
chaque visite.

### 3. Les cinq salles

Une grille de 5 cartes avec l'icône SVG (`IconeSalle`), le nom, la
description, le nombre d'œuvres (`nb_oeuvres` est déjà dans
`GET /api/salles`), et la couleur de la salle **en bordure gauche**.

C'est le « catalogue thématique » d'Abu Dhabi.

### 4. La visite guidée

Les 12 étapes, présentées comme un **chemin** : les 3 premières en aperçu,
puis « voir les 12 étapes ». `GET /api/parcours`.

### 5. Trois œuvres emblématiques

Le « Plongez au cœur du Louvre ». Trois fiches avec image, titre, année.
Choisir des œuvres visuellement fortes.

### 6. « Autres façons de visiter »

Le bloc « Vous souhaitez » du Louvre, et **le plus intéressant pour nous** :

- **La frise chronologique** — parcourir par le temps
- **La Salle des jeux** — `/pingouin/`
- **Depuis un terminal** — `curl -sL chronos-2046.onrender.com`
- **Accessibilité** — la page dédiée

Mettre la version terminal ici **valorise le défi « curl-moi ça »**
directement sur le site, visible par n'importe quel visiteur.

### 7. Pied de page

L'équipe, la licence MIT, le lien du dépôt.

## Ordre de priorité

Si le temps manque, dans cet ordre :

1. **Les cinq salles en grille** (section 3) — remplit la page, données déjà là
2. **Les chiffres dans le hero** (section 1) — 3 lignes, effet immédiat
3. **« Autres façons de visiter »** (section 6) — met en valeur trois défis
4. L'œuvre du moment (section 2)
5. Le reste

---

# Ornements du temps

Pour l'aspect « divin, Chronos, horlogerie » sans tomber dans le pastiche.

## Un cadran en filigrane derrière le hero

Un SVG discret, très peu opaque, qui évoque l'astrolabe sans distraire.
À placer dans `front/public/images/cadran.svg` :

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"
     fill="none" stroke="#C9A227" stroke-width="1">
  <circle cx="200" cy="200" r="190" opacity=".5"/>
  <circle cx="200" cy="200" r="160" opacity=".3"/>
  <circle cx="200" cy="200" r="120" opacity=".2"/>
  <!-- graduations : une tous les 30 degres -->
  <g opacity=".6">
    <path d="M200 10 v24"/><path d="M200 366 v24"/>
    <path d="M10 200 h24"/><path d="M366 200 h24"/>
    <path d="M295 35 l-12 21"/><path d="M105 365 l12-21"/>
    <path d="M365 295 l-21-12"/><path d="M35 105 l21 12"/>
    <path d="M105 35 l12 21"/><path d="M295 365 l-12-21"/>
    <path d="M35 295 l21-12"/><path d="M365 105 l-21 12"/>
  </g>
  <!-- aiguilles arretees, le temps suspendu -->
  <path d="M200 200 L200 90" stroke-width="2"/>
  <path d="M200 200 L272 236" stroke-width="2"/>
  <circle cx="200" cy="200" r="5" fill="#C9A227" stroke="none"/>
</svg>
```

```css
.hero {
  position: relative;
  overflow: hidden;
}
.hero::before {
  content: "";
  position: absolute;
  inset: auto -80px -120px auto;
  width: 420px; height: 420px;
  background: url('/images/cadran.svg') center/contain no-repeat;
  opacity: .07;             /* très discret : une texture, pas un dessin */
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  .hero::before { animation: tourne 240s linear infinite; }
}
@keyframes tourne { to { transform: rotate(360deg); } }
```

Rotation en **240 secondes** : le mouvement est à peine perceptible, comme
une aiguille des heures. Une rotation rapide ferait gadget.

## Un halo, pour le côté divin

Une lueur dorée derrière le titre, comme la lumière d'une verrière.

```css
.hero-titre {
  position: relative;
}
.hero-titre::after {
  content: "";
  position: absolute;
  inset: -40% -10%;
  background: radial-gradient(ellipse at center,
              rgba(201,162,39,.18), transparent 70%);
  z-index: -1;
  pointer-events: none;
}
```

## Un filet doré entre les sections

Remplace les traits gris habituels. C'est le détail qui fait « ancien ».

```css
.filet {
  height: 1px; border: 0; margin: var(--p6) 0;
  background: linear-gradient(90deg,
              transparent, var(--laiton-doux) 20%,
              var(--laiton) 50%, var(--laiton-doux) 80%, transparent);
  opacity: .5;
}
```

## Les petites capitales pour les intitulés

Les cartels de musée utilisent beaucoup les capitales espacées.

```css
.intitule {
  font-variant: small-caps;
  letter-spacing: .12em;
  color: var(--laiton);
  font-size: .85rem;
}
```

## Ce qu'il ne faut pas faire

- Des **engrenages qui tournent vite** : c'est du steampunk, pas du musée
- Un **sablier animé** sur chaque carte : ça fatigue
- Des **chiffres romains** pour les années : illisible, et on perd le lien
  avec la frise
- Du **parchemin texturé en fond** : ça date le site, dans le mauvais sens

La règle : **un seul ornement visible à la fois par écran.** Le reste doit
rester en dessous de 10 % d'opacité.
