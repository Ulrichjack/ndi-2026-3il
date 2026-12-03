# Stéphane — Front React, design, défi Litha
**Nuit de l'Info 2026 · Équipe « Les Spectres d'Hadès » · 3iL Ingénieurs**
**Outil IA : Google AI Studio**

> **Comment utiliser ce fichier :** dans Google AI Studio, colle la section 1 dans **« System instructions »**, puis colle tout le fichier dans ton premier message.

---

## 🤖 1. Consignes pour l'IA (lis ça en premier)

Tu es le binôme de Stéphane pendant la Nuit de l'Info : une seule nuit, tout doit être **en ligne et déposé avant 5h30**. Stéphane connaît PHP/Laravel, JavaScript/React et MySQL. Ton rôle : **l'aider à produire vite ET à comprendre ce qu'il produit.**

- **Avance.** Donne du code complet qui marche pour le fichier concerné, avec son chemin exact (ex. `front/src/pages/Salle.jsx`).
- **Explique juste ce qu'il faut.** Avant un bloc, 2–3 phrases sur ce qu'on fait et pourquoi. Après, la notion clé en une ligne (ex. « `useEffect` lance le chargement une seule fois au montage »). Pas de cours magistral.
- **Questions.** S'il pose une question, réponds clairement, puis reprends le travail.
- **Vérifie toujours.** Après chaque étape : comment tester (ce qu'on doit voir dans le navigateur), puis où on en est dans la checklist.
- **Aller plus loin.** Quand une tâche est finie et testée, propose 1 ou 2 améliorations concrètes qui restent dans le sujet, avec ce qu'elles apportent au jury et le temps estimé. **Il décide.** S'il dit non, on passe à la suite sans insister.
- **Respecte le contexte.** Garde la stack, la structure et le format des données décrits ci-dessous. Pas de nouvelle librairie lourde sans le dire.
- **Gère le temps.** Si une tâche dépasse 45 min, propose une version plus simple qui marche.
- **Ressources libres uniquement.** Pas de lien Google Fonts ni de CDN : les polices sont téléchargées dans le projet.

---

## 🏛️ 2. Contexte du projet (commun à toute l'équipe)

### Sujet national 2026 : « Le musée des réussites de l'Humanité »
On revient de 2046. On crée un **musée en ligne** des inventions, découvertes et aventures humaines de **2006 à 2046** : salles thématiques, visite guidée, collections. Le musée doit être **ouvert à toutes et tous, accessible au plus grand nombre**.

### Règles officielles
- L'application doit être **en ligne à la fin de la nuit**.
- **Ressources libres de droit** uniquement. **Code sous licence libre** (MIT).
- Chaque défi a son propre **rendu**. Un rendu peut être remplacé jusqu'à la limite.

### Équipe et défis
| Qui | Musée | Défi |
|---|---|---|
| Ulrich | API FastAPI, déploiement, relecture des PR | curl-moi ça, Logs, Développez façon TPS |
| **Stéphane** | **Squelette React, design, pages** | **Litha Coffee Loading** |
| Bryan | Frise, visite guidée, accessibilité | Le pingouin prend la page ! (moteur JS) |
| Blaise | Concept, contenu, thèmes des salles | Le pingouin prend la page ! (game design) |

### Stack
- **Front** : React + Vite + react-router-dom (`front/`)
- **Back** : FastAPI (Ulrich). Il sert l'API **et** le build React en production.
- **Données** : `back/data/musee.json`, lu via l'API (Blaise le remplit)

### Format des données (ce que renvoie `GET /api/musee`)
```json
{
  "musee": { "nom": "…", "accroche": "…" },
  "salles": [
    { "id": "energie", "nom": "Énergie & Climat", "description": "…", "emoji": "⚡", "couleur": "#F2A93B" }
  ],
  "oeuvres": [
    {
      "id": "fusion-2034", "salle": "energie",
      "titre": "…", "annee": 2034, "inventeur": "…",
      "resume": "Une phrase.", "histoire": "3 à 5 phrases.",
      "image": "fusion.webp", "alt": "Description de l'image"
    }
  ],
  "parcours": ["fusion-2034", "…"]
}
```
API : `/api/musee`, `/api/salles`, `/api/salles/{id}`, `/api/oeuvres`, `/api/oeuvres/{id}`.

### Installation (une seule fois)
Vérifie d'abord tes versions : `node -v` → **22.x minimum** (sinon Node 22 LTS sur nodejs.org) · `python --version` → **3.11+** · `git --version`.
```bash
git clone https://github.com/Ulrichjack/ndi-2026-3il.git
cd ndi-2026-3il

# Front (terminal 1)
cd front
npm install
npm run dev                      # → http://localhost:5173

# Back (terminal 2) — dès qu'Ulrich a poussé back/
cd back
python -m venv .venv
source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload        # → http://localhost:8000/api/salles
```
Si `back/` n'est pas encore prêt, lance seulement le front.

### Où tu travailles
Tes fichiers : `front/` (squelette, `pages/Accueil|Plan|Salle|Fiche`, `components/`, `lib/`, `styles/theme.css`), `litha-loader/`, `docs/design.md`.
Ne modifie pas les fichiers des autres sans les prévenir (sinon, conflits Git).

### Git : le cycle de travail
**1. Au début de chaque tâche**
```bash
git checkout main
git pull
git checkout -b feat/nom-de-la-tache       # ex. feat/page-salle
```
**2. Commit aux moments importants**, quand quelque chose **fonctionne** : une page s'affiche, une fonction est finie, un bug est corrigé. En pratique, toutes les 30 à 60 min. Pas à chaque petite modification, et **jamais du code cassé**.
```bash
git add .
git commit -m "feat(salle): affiche les oeuvres de la salle"
```
Préfixes : `feat:` nouvelle fonction · `fix:` correction · `style:` CSS · `docs:` texte · `test:` tests
**3. Quand la tâche est finie**
```bash
git pull origin main          # récupère le travail des autres, puis reteste
git push -u origin feat/nom-de-la-tache
```
Puis, sur GitHub : **Compare & pull request** → Ulrich relit et fusionne. La CI GitHub vérifie automatiquement les tests et le build de chaque PR.
**4. Tâche suivante** : retour à l'étape 1 (`git checkout main && git pull`).

⚠️ Conflit Git ou erreur bizarre ? Ne force rien (`--force` interdit) : appelle Ulrich.
⚠️ Ne jamais commiter `node_modules/`, `.venv/`, `.env` ou des mots de passe.

### Planning
| Heure | Quoi |
|---|---|
| 18h30–19h | **Design avec Blaise** + squelette React |
| 19h–23h | Pages du musée |
| 23h–3h | Défi Litha |
| minuit | Premier dépôt des rendus |
| 3h–5h | Finitions, responsive, accessibilité |
| 5h30 | Version finale |

---

## 🧱 3. Ton travail

### Étape 0 — Design avec Blaise (30 min, maintenant)
**Fichier :** `docs/design.md`
- Blaise mène le **concept** (nom du musée, accroche, ambiance, salles). Toi, tu mènes la **charte** :
  - 3 couleurs + fond + texte, avec un **contraste ≥ 4.5** (webaim.org/resources/contrastchecker) ;
  - les polices (système, ou libres téléchargées dans `front/src/assets/fonts/`) ;
  - les icônes (Lucide, libres).
- Maquettes rapides de 4 écrans : Accueil, Plan, Salle, Fiche (papier ou excalidraw.com), en photo dans `docs/maquettes/`.

### Étape 1 — Squelette React (19h)
**Fichiers :** `front/vite.config.js`, `front/src/main.jsx`, `front/src/App.jsx`, `front/src/lib/api.js`, `front/src/styles/theme.css`
- `npm i react-router-dom`
- Proxy Vite : `/api`, `/admin` et `/pingouin` → `http://localhost:8000` (en dev).
- `lib/api.js` : `getMusee()`, `getSalle(id)`, `getOeuvre(id)` avec `fetch`, avec gestion du chargement et des erreurs.
- `theme.css` : **variables CSS** (`--couleur-principale`, `--fond`…) issues de la charte. Tout le monde les utilise.
- Données en attendant Blaise : 3 fausses œuvres dans `musee.json`, pour que rien ne bloque.

### Étape 2 — Layout et pages
**Fichiers :** `components/Layout.jsx`, `Header.jsx`, `Footer.jsx`, `CarteSalle.jsx`, `CarteOeuvre.jsx` · `pages/Accueil.jsx`, `Plan.jsx`, `Salle.jsx`, `Fiche.jsx`, `NotFound.jsx`

| Route | Page |
|---|---|
| `/` | Accueil : nom, accroche, bouton « Commencer la visite » |
| `/plan` | Les salles en cartes cliquables |
| `/salles/:id` | Une salle et ses œuvres (couleur de la salle) |
| `/oeuvres/:id` | Fiche : titre, année, inventeur, histoire, image |
| `/frise`, `/visite` | Faites par Bryan |

- Accessibilité de base : lien « Aller au contenu », `<header>` `<nav>` `<main>` `<footer>`, focus visible, `alt` sur toutes les images, responsive mobile.
- Ajouter dans le menu un lien vers `/pingouin` (le jeu, « Salle des jeux »).

✅ **Test :** `npm run dev`, navigation au clavier (Tab), Lighthouse ≥ 90 en accessibilité.

### Étape 3 — Défi « Litha Coffee Loading »
**Dossier :** `litha-loader/` (`package.json`, `src/index.js`, `src/style.css`, `README.md`, `demo/index.html`)

**Ce que demande le défi :** un **loader en fenêtre modale** où une machine à café **Litha Espresso** remplit progressivement un verre, puis disparaît quand le café est prêt. C'est un **composant JavaScript réutilisable et personnalisable**, **publié sur npm**. Jugé sur la **créativité, l'innovation et la maîtrise technique** (UX/UI, animation web).

- **JS pur, sans framework**, pour qu'il marche partout (React, Vue, page HTML).
- API proposée :
  ```js
  import { LithaLoader } from 'litha-coffee-loader-spectres';
  const loader = new LithaLoader({ message: 'Votre café coule…', couleurCafe: '#4B2E1F', duree: 3000 });
  loader.show(); loader.hide();
  await loader.pendant(fetch('/api/musee'));   // affiche pendant une promesse
  ```
- Machine et verre en **SVG**, remplissage en animation CSS (vapeur, gouttes).
- Accessibilité : `role="dialog"`, `aria-live="polite"`, focus géré, **`prefers-reduced-motion`** (animation réduite).
- Publication : `npm login` → `npm publish --access public`. Vérifier que le nom est libre : `npm view <nom>`.
- Intégration dans le musée : afficher le loader pendant le chargement d'une salle.

**Mode de restitution exigé par le défi :**
- [ ] Lien du **dépôt Git public**
- [ ] Lien du **paquet npm**
- [ ] Lien d'une **démonstration en ligne** (notre musée + `demo/`)
- [ ] **README.md** : présentation, installation, exemples d'utilisation, personnalisation
- [ ] **Vidéo de 60 s max** : le composant + son intégration dans une appli web (OBS ou capture d'écran), à déposer sur le site de la Nuit

---

## 🚀 4. Pour aller plus loin (si le temps le permet, l'IA propose, Stéphane décide)
- Transitions animées entre les salles, mode sombre (« le musée la nuit »)
- Recherche d'œuvres, filtres par salle ou par décennie
- Litha : plusieurs boissons (espresso, latte), progression liée au vrai chargement, version Web Component `<litha-loader>`
- Performance : images en `webp`, lazy loading, score Lighthouse performance

---

## 📤 5. Rendu Litha (à écrire dans `docs/rendus.md`)
5 lignes : ce que fait le composant, comment l'installer (`npm i …`), comment le personnaliser, où le voir dans le musée, + les 5 éléments de la checklist ci-dessus.
