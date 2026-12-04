# Pingouin — intégrer le jeu au musée

L’accueil propose désormais « Réveiller Pingu ». Le moteur commun joue sur les cartes des œuvres, dont les cartels déverrouillent la sortie. La Salle des jeux reste disponible en plein écran. Voir [le contrat actuel](../pingouin/INTEGRATION.md).

## Diagnostic initial

> Mise à jour après lecture de la fiche officielle KPS.
> Avant l’intégration à l’accueil, le jeu était accessible dans la Salle des jeux.

## D'abord : ton travail est bon

Le HTML sert réellement de niveau (un `<h2>` est une plateforme, un
`<form>` un mur, un `<ul>` des marches, un `<input type="range">` règle le
rebond). L'accessibilité est au-dessus de la moyenne (`aria-pressed`,
`aria-controls`, `role="list"`, zones tactiles 44 px,
`prefers-reduced-motion`). Le moteur est découplé du contenu grâce au
contrat `data-*` de `INTEGRATION.md`. Aucune dépendance externe, et le jeu
passe la politique de sécurité du site sans modification.

**Rien de tout ça n'est à refaire.** C'est justement ce qui rend le
déplacement possible.

## Le point bloquant

La fiche KPS dit, deux fois :

> « faire vivre une histoire à notre pingouin via un jeu ou mini-jeu
> directement au sein de **la page HTML du défi principal** »

> « Un jeu ou mini-jeu fonctionnel et jouable directement sur
> **la page du défi principal** »

**Le défi principal, c'est le musée.** Un jeu sur `/pingouin/`, page
séparée, ne répond pas à l'énoncé : il faut que Pingu utilise les éléments
HTML **des pages du musée**.

L'image `pingu-kps.png` est en revanche **explicitement demandée**
(« L'intégration de notre mascotte Pingu ») : aucun problème de droits,
garde-la.

## Comment déplacer sans tout casser

Ton moteur lit des attributs `data-*` sur des éléments existants. Il suffit
donc de poser ces attributs sur les composants React du musée et de charger
`game.js`. Trois étapes.

### 1. Rendre `game.js` chargeable depuis le site

Le fichier est déjà servi sur `/pingouin/game.js`. On peut le charger
depuis n'importe quelle page du musée :

```js
// front/src/lib/pingouin.js
export function chargeLeJeu() {
  if (document.querySelector('script[data-pingu]')) return
  const script = document.createElement('script')
  script.src = '/pingouin/game.js'
  script.defer = true
  script.dataset.pingu = 'true'
  document.body.appendChild(script)
}
```

Même fichier, même moteur, aucune duplication.

### 2. Poser les attributs sur les vrais éléments du musée

Dans les composants de Stéphane, les éléments deviennent des plateformes :

```jsx
<h2 data-plateforme>Énergie & Climat</h2>

<ul data-escalier>
  {oeuvres.map(o => <li key={o.id} data-plateforme>{o.titre}</li>)}
</ul>

<button data-interrupteur="porte-salle" aria-pressed="false">
  Entrer dans la salle
</button>
```

**À voir avec Stéphane** : c'est lui qui écrit ces composants. Mettez-vous
d'accord sur quels éléments portent quels attributs, en vous appuyant sur
le tableau de `INTEGRATION.md`.

### 3. Un bouton « réveiller Pingu »

Le jeu ne doit pas démarrer tout seul : il doit rester possible de lire le
musée normalement.

```jsx
<button type="button" onClick={() => { chargeLeJeu(); setJeuActif(true) }}>
  Réveiller Pingu
</button>
```

Quand le mode est actif, l'arène et les commandes tactiles apparaissent
par-dessus la page, et les éléments du musée deviennent le niveau.

## Ordre de priorité, s'il reste peu de temps

1. **Le jeu démarre sur la page d'accueil du musée** et Pingu peut sauter
   sur au moins trois éléments réels de cette page. C'est le cœur de
   l'énoncé : même simplifié, ça compte.
2. Les cartels à ramasser portent le **titre d'une vraie œuvre** (`/api/oeuvres`)
3. Le reste des salles

**Garde `/pingouin/` en place** : la page séparée devient une version
« plein écran » du jeu, et elle sert de secours si l'intégration n'aboutit
pas. Ne la supprime pas.

## Si tu veux signaler une erreur du jeu

```js
fetch('/api/logs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'Pingu traverse le sol', composant: 'pingouin.physique' }),
})
```

Visible dans `/admin/logs` (accès `demo` / `nuitinfo2026`).

## Ce que le jury attend, mot pour mot

- Un jeu **fonctionnel et jouable sur la page du défi principal**
- Une **utilisation détournée des éléments HTML** comme composants du jeu
- **La mascotte Pingu** intégrée

Les deux premiers points dépendent du déplacement. Le troisième est déjà fait.
