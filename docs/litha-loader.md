# Litha Coffee Loading — plan de réalisation

> Pour Stéphane. Le dossier `litha-loader/` est vide et il reste peu de
> temps : ce document contient le squelette complet, à adapter plutôt qu'à
> réinventer.

## Ce que la fiche exige, point par point

| Obligatoire | Comment |
|---|---|
| Fenêtre modale avec une machine à café | `<dialog>` natif, CSS pur |
| Animation : écoulement et remplissage du verre | `@keyframes` sur la hauteur du café |
| Déclencher et arrêter depuis JavaScript | `litha.start()` / `litha.stop()` |
| Durée indéterminée **et** progression 0-100 % | `litha.progress(42)` |
| Composant autonome, **sans framework** | JS pur, aucune dépendance |
| **Paquet npm installable et publié** | `npm publish` |
| Documentation (installation, usage, personnalisation) | `README.md` du paquet |
| **Page de démo en ligne** | servie par le musée sur `/litha` |
| Responsive et accessible, `prefers-reduced-motion` | voir le CSS ci-dessous |

Les deux points qui coûtent le plus cher si on les oublie : **la
publication npm** et **la démo en ligne**. Commence par eux si le temps
manque.

## Structure

```
litha-loader/
├── package.json
├── README.md
├── src/
│   ├── litha-loader.js
│   └── litha-loader.css
└── demo/
    └── index.html
```

## `package.json`

```json
{
  "name": "@chronos2046/litha-loader",
  "version": "1.0.0",
  "description": "Loader modal : une machine a cafe Litha Espresso qui remplit un verre pendant le chargement.",
  "type": "module",
  "main": "src/litha-loader.js",
  "exports": {
    ".": "./src/litha-loader.js",
    "./style.css": "./src/litha-loader.css"
  },
  "files": ["src", "README.md"],
  "keywords": ["loader", "spinner", "coffee", "modal", "nuitdelinfo"],
  "license": "MIT",
  "sideEffects": ["*.css"]
}
```

Un nom *scopé* (`@chronos2046/...`) évite les collisions sur npm.

## `src/litha-loader.js`

```js
const COULEURS = {
  cafe: '#4B2E1E',
  creme: '#C8A273',
  machine: '#1F2933',
  accent: '#C0392B',   // le rouge Litha
  fond: 'rgba(17, 20, 26, .72)',
}

const MESSAGES = [
  'Mouture en cours…',
  'Tassage de la galette…',
  'Extraction…',
  'Encore trente secondes de patience.',
]

class LithaLoader {
  #dialogue = null
  #minuteur = null
  #index = 0

  /** Ouvre la modale. `options` : { message, boisson, couleurs, messages } */
  start(options = {}) {
    if (this.#dialogue) return
    this.#dialogue = this.#construit(options)
    document.body.appendChild(this.#dialogue)
    this.#dialogue.showModal()

    if (!options.message) this.#faireDefilerLesMessages(options.messages ?? MESSAGES)
  }

  /** Progression réelle, de 0 à 100. Sans appel, le loader tourne en boucle. */
  progress(pourcentage) {
    if (!this.#dialogue) return
    const valeur = Math.max(0, Math.min(100, Number(pourcentage) || 0))
    this.#dialogue.style.setProperty('--litha-progression', `${valeur}%`)
    this.#dialogue.dataset.mode = 'determine'
    const barre = this.#dialogue.querySelector('[data-litha-barre]')
    if (barre) barre.setAttribute('aria-valuenow', String(Math.round(valeur)))
  }

  /** Ferme la modale. */
  stop() {
    if (!this.#dialogue) return
    clearInterval(this.#minuteur)
    this.#minuteur = null
    this.#dialogue.close()
    this.#dialogue.remove()
    this.#dialogue = null
    this.#index = 0
  }

  #faireDefilerLesMessages(messages) {
    const cible = this.#dialogue.querySelector('[data-litha-message]')
    this.#minuteur = setInterval(() => {
      this.#index = (this.#index + 1) % messages.length
      cible.textContent = messages[this.#index]
    }, 2600)
  }

  #construit({ message, boisson = 'espresso', couleurs = {} } = {}) {
    const dialogue = document.createElement('dialog')
    dialogue.className = 'litha'
    dialogue.dataset.boisson = boisson
    dialogue.dataset.mode = 'indetermine'
    for (const [nom, valeur] of Object.entries({ ...COULEURS, ...couleurs })) {
      dialogue.style.setProperty(`--litha-${nom}`, valeur)
    }

    dialogue.innerHTML = `
      <div class="litha-machine" role="img" aria-label="Machine a cafe Litha Espresso">
        <div class="litha-corps">
          <div class="litha-ecran"></div>
          <div class="litha-bec"></div>
          <div class="litha-jet"></div>
        </div>
        <div class="litha-verre">
          <div class="litha-cafe"></div>
          <div class="litha-mousse"></div>
        </div>
        <div class="litha-vapeur" aria-hidden="true"><span></span><span></span></div>
      </div>
      <p class="litha-message" data-litha-message>${message ?? MESSAGES[0]}</p>
      <div class="litha-barre" data-litha-barre role="progressbar"
           aria-valuemin="0" aria-valuemax="100" aria-label="Progression du chargement">
        <span></span>
      </div>`

    // Le chargement ne doit pas pouvoir etre ferme par megarde.
    dialogue.addEventListener('cancel', (evenement) => evenement.preventDefault())
    return dialogue
  }
}

export const litha = new LithaLoader()
export default litha
```

## `src/litha-loader.css` — l'essentiel

```css
.litha {
  --litha-progression: 0%;
  border: 0; border-radius: 16px; padding: 2rem;
  background: #fff; color: #1F2933; text-align: center;
  font-family: system-ui, sans-serif; max-width: min(92vw, 22rem);
}
.litha::backdrop { background: var(--litha-fond); backdrop-filter: blur(3px); }

.litha-machine { position: relative; width: 9rem; height: 10rem; margin: 0 auto; }
.litha-corps {
  position: absolute; inset: 0 0 3.5rem 0;
  background: var(--litha-machine); border-radius: 10px 10px 4px 4px;
}
.litha-ecran {
  position: absolute; top: .7rem; left: 50%; transform: translateX(-50%);
  width: 3.4rem; height: .9rem; border-radius: 3px; background: var(--litha-accent);
}
.litha-bec {
  position: absolute; bottom: -.5rem; left: 50%; transform: translateX(-50%);
  width: 1.1rem; height: .6rem; background: #0F141B; border-radius: 0 0 4px 4px;
}

/* Le jet de cafe */
.litha-jet {
  position: absolute; bottom: -1.8rem; left: 50%; transform: translateX(-50%);
  width: 4px; height: 1.6rem; background: var(--litha-cafe); border-radius: 2px;
  animation: litha-couler .55s ease-in-out infinite;
}
@keyframes litha-couler { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }

/* Le verre se remplit */
.litha-verre {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: 3.6rem; height: 3.2rem; border: 2px solid #94A3B8;
  border-top: 0; border-radius: 0 0 10px 10px; overflow: hidden;
  background: rgba(255, 255, 255, .6);
}
.litha-cafe {
  position: absolute; bottom: 0; left: 0; right: 0;
  background: var(--litha-cafe);
  height: var(--litha-progression);
  transition: height .4s ease;
}
.litha[data-mode="indetermine"] .litha-cafe {
  animation: litha-remplir 2.8s ease-in-out infinite;
}
@keyframes litha-remplir {
  0% { height: 8%; } 60% { height: 86%; } 100% { height: 8%; }
}
.litha-mousse {
  position: absolute; left: 0; right: 0; height: .4rem;
  bottom: var(--litha-progression); background: var(--litha-creme);
}

.litha-message { margin: 1.2rem 0 .6rem; font-size: .95rem; }

.litha-barre { height: 6px; border-radius: 999px; background: #E5E7EB; overflow: hidden; }
.litha-barre > span {
  display: block; height: 100%; width: var(--litha-progression);
  background: var(--litha-accent); transition: width .4s ease;
}
.litha[data-mode="indetermine"] .litha-barre > span {
  width: 40%; animation: litha-va-et-vient 1.6s ease-in-out infinite;
}
@keyframes litha-va-et-vient {
  0% { transform: translateX(-100%); } 100% { transform: translateX(250%); }
}

/* Obligatoire selon la fiche */
@media (prefers-reduced-motion: reduce) {
  .litha-jet, .litha-cafe, .litha-barre > span, .litha-vapeur span {
    animation: none !important;
  }
  .litha[data-mode="indetermine"] .litha-cafe { height: 55%; }
}
```

## Utilisation

```js
import litha from '@chronos2046/litha-loader'
import '@chronos2046/litha-loader/style.css'

litha.start()                       // durée indéterminée
litha.progress(60)                  // progression réelle
litha.stop()                        // fermeture
litha.start({ boisson: 'cappuccino', message: 'Chauffe du lait…' })
```

## Publier sur npm

```bash
cd litha-loader
npm login              # crée un compte sur npmjs.com si besoin
npm publish --access public
```

Le `--access public` est **obligatoire** pour un paquet scopé, sinon npm
le refuse.

## La démo en ligne

La fiche exige une **page de démonstration accessible en ligne**. Le plus
simple : `litha-loader/demo/index.html`, en HTML pur, avec des boutons
Démarrer / Progression / Arrêter.

Dis-le-moi quand le dossier `demo/` existe : **je le monte sur `/litha`**
côté serveur, comme `/pingouin/`. C'est deux lignes dans `main.py`, je m'en
charge.

## Et dans le musée

Utilise le loader au chargement des données du musée, dans `lib/api.js` :

```js
litha.start()
try {
  const donnees = await fetch('/api/musee').then(r => r.json())
  litha.progress(100)
  return donnees
} finally {
  litha.stop()
}
```

Le rendu du défi demande « **là où il apparaît dans le musée** » : il faut
donc qu'il serve vraiment, pas seulement sur la page de démo.

## Ordre si le temps manque

1. Le composant + le CSS (la modale avec le verre qui se remplit)
2. La page de démo
3. La publication npm
4. L'intégration dans le musée
5. Les options (boissons, couleurs, messages, vapeur)
