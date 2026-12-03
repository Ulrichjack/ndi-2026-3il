# Ulrich — Back, défis techniques, chef d'équipe
**Nuit de l'Info 2026 · Équipe « Les Spectres d'Hadès » · 3iL Ingénieurs**
**Outil IA : Claude Code**

---

## 🤖 1. Consignes pour l'IA (lis ça en premier)

Tu es le binôme d'Ulrich pendant la Nuit de l'Info : une seule nuit, tout doit être **en ligne et déposé avant 5h30**. Ulrich est en école d'ingénieurs, parcours sécurité, et il est à l'aise en Python/FastAPI, Java/Spring, Angular et Docker. Ton rôle : **l'aider à produire vite ET à comprendre ce qu'il produit.**

- **Avance.** Donne du code complet qui marche pour le fichier concerné, prêt à coller ou à appliquer.
- **Explique juste ce qu'il faut.** Avant un bloc, 2–3 phrases sur ce qu'on fait et pourquoi. Après, la notion clé en une ligne. Pas de cours magistral.
- **Questions.** S'il pose une question, réponds clairement, puis reprends le travail.
- **Vérifie toujours.** Après chaque étape : comment tester (commande exacte + résultat attendu), puis où on en est dans la checklist.
- **Aller plus loin.** Quand une tâche est finie et testée, propose 1 ou 2 améliorations concrètes qui restent dans le sujet, avec ce qu'elles apportent au jury et le temps estimé. **Il décide.** S'il dit non, on passe à la suite sans insister.
- **Respecte le contexte.** Garde la stack, la structure et le format des données décrits ci-dessous. Si tu dois changer quelque chose d'important, dis-le avant.
- **Gère le temps.** Si une tâche dépasse 45 min, propose une version plus simple qui marche.
- **Ressources libres uniquement**, et pas de traceurs ni de CDN tiers inutiles.

---

## 🏛️ 2. Contexte du projet (commun à toute l'équipe)

### Sujet national 2026 : « Le musée des réussites de l'Humanité »
On revient de 2046. On crée un **musée en ligne** des inventions, découvertes et aventures humaines de **2006 à 2046** : salles thématiques, visite guidée, collections. Le musée doit être **ouvert à toutes et tous, accessible au plus grand nombre**.

### Règles officielles
- L'application doit être **en ligne à la fin de la nuit**, sinon elle n'est pas évaluée.
- **Ressources libres de droit** uniquement. **Code sous licence libre** (MIT).
- Chaque défi a son propre **rendu** sur le site de la Nuit. On dépose le rendu national **en premier**. Un rendu peut être remplacé jusqu'à la limite.

### Équipe et défis
| Qui | Musée | Défi |
|---|---|---|
| Ulrich | API FastAPI, déploiement, relecture des PR | **curl-moi ça**, **Un café, deux sucres, trois erreurs dans les logs.**, **Développez façon TPS** |
| Stéphane | Squelette React, design, pages | **Litha Coffee Loading** |
| Bryan | Frise, visite guidée, accessibilité | **Le pingouin prend la page !** (moteur JS) |
| Blaise | Concept, contenu, thèmes des salles | **Le pingouin prend la page !** (game design, HTML/CSS) |

### Stack
- **Back** : Python 3.11+ / FastAPI (`back/`)
- **Front** : React + Vite + react-router-dom (`front/`)
- **Pingouin** : HTML/CSS/JS pur (`pingouin/`), servi sur `/pingouin`
- **Loader Litha** : paquet npm en JS pur (`litha-loader/`)
- **Données** : un seul fichier `back/data/musee.json`, lu par l'API, le front et la version curl
- **Déploiement** : une seule image Docker. FastAPI sert l'API, le build React et `/pingouin`.

### Structure du dépôt
```
ndi-2026-3il/
├── README.md  LICENSE  Dockerfile  .gitignore
├── .github/workflows/ci.yml
├── docs/                      # ulrich.md, stephane.md, bryan.md, blaise.md, rendus.md
├── back/
│   ├── main.py  requirements.txt
│   ├── app/ (api.py, curl_view.py, logs.py, data.py)
│   ├── data/musee.json
│   └── tests/
├── front/src/ (pages/, components/, lib/, styles/)
├── pingouin/ (index.html, style.css, game.js, DESIGN.md)
└── litha-loader/ (package.json, src/, README.md, demo/)
```

### Format des données (`back/data/musee.json`)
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

### API
| Route | Rôle |
|---|---|
| `GET /api/musee` | Tout le JSON |
| `GET /api/salles` · `GET /api/salles/{id}` | Les salles (+ leurs œuvres) |
| `GET /api/oeuvres` · `GET /api/oeuvres/{id}` | Les œuvres |
| `POST /api/logs` | Erreurs envoyées par le front |
| `GET /admin/logs` | Console des erreurs (accès démo) |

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
Tes fichiers : `back/`, `.github/`, `Dockerfile`, `docs/rendus.md` (+ `front/src/lib/logger.js` en accord avec Stéphane).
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
| 18h30–19h | Dépôt, squelettes, **premier déploiement en ligne** |
| 19h–23h | Le musée |
| 21h30 | ⛔ Limite d'inscription (national + 5 défis) |
| 23h–3h | Les défis |
| **minuit** | **Premier dépôt de tous les rendus** (même incomplets) |
| 3h–5h | Finitions, tests, accessibilité |
| 5h30 | Version finale en ligne, rendus mis à jour |

---

## ⚙️ 3. Ton travail

### Étape 1 — Back de base (19h)
**Fichiers :** `back/main.py`, `back/app/data.py`, `back/app/api.py`, `back/requirements.txt`
- Charger `musee.json` une fois au démarrage, avec un modèle Pydantic pour valider le format (une erreur claire si Blaise casse le JSON).
- Routes `/api/...` du tableau ci-dessus. 404 propre si l'id n'existe pas.
- Servir le build React (`front/dist`) avec un **fallback SPA** : toute route inconnue hors `/api`, `/admin` et `/pingouin` renvoie `index.html`.
- Monter `pingouin/` sur `/pingouin` en fichiers statiques.
- `requirements.txt` : `fastapi`, `uvicorn[standard]`, `pydantic`, `pytest`, `httpx`, `pytest-cov`.

✅ **Test :** `uvicorn main:app --reload` → `curl localhost:8000/api/salles` renvoie du JSON.

### Étape 2 — Déploiement (avant 19h30)
**Fichiers :** `Dockerfile`, éventuellement `render.yaml`
- Dockerfile multi-étapes : (1) Node → `npm ci && npm run build` dans `front/` ; (2) Python slim → copier `back/`, `pingouin/` et `front/dist` → `uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}`.
- Hébergement : **Render** (Web Service Docker, gratuit, branché sur `main`). Alternative : ton VPS GCP avec Dokploy, si le DNS est prêt (sinon, pas cette nuit).
- Mettre l'URL publique dans le README dès qu'elle existe.

✅ **Test :** l'URL publique affiche la page React et `/api/salles` répond.

### Étape 3 — Défi « curl-moi ça »
**Fichiers :** `back/app/curl_view.py`, middleware dans `main.py`

**Ce que demande le défi :** le même site répond normalement au navigateur, et renvoie **une version texte mise en page sur 80 colonnes** à curl. Le jury teste avec `curl -sL --max-time 10 https://notre-site`. Le défi vérifie que **les données sont séparées de l'affichage**.
- Détection : `User-Agent` commence par `curl/` (ajouter `Wget`, `HTTPie`), **ou** `Accept` sans `text/html`.
- Réponse `PlainTextResponse`, `text/plain; charset=utf-8`, **aucune ligne de plus de 80 colonnes** (`textwrap`).
- Pages texte : `/` (titre ASCII, accroche, plan des salles avec les commandes à taper), `/salles/{id}`, `/oeuvres/{id}`, `/visite` (le parcours).
- En bas de chaque page : les commandes curl pour naviguer (`curl -sL https://notre-site/salles/energie`).

✅ **Tests :** `curl -sL localhost:8000` · `curl.exe` sous Windows · depuis la 4G (autre réseau) · test pytest qui vérifie `max(len(l) for l in lignes) <= 80`.

### Étape 4 — Défi « Un café, deux sucres, trois erreurs dans les logs. »
**Fichiers :** `back/app/logs.py`, `front/src/lib/logger.js` (à coordonner avec Stéphane)

**Ce que demande le défi :** un système qui **enregistre les erreurs**, permet de **les retrouver facilement** et **aide à comprendre leur cause**. En quelques minutes, un admin doit savoir ce qui s'est passé, quel composant est en cause, et avoir assez d'infos pour corriger ou transmettre.
- Stockage SQLite (`back/data/logs.db`) : id, horodatage, niveau, source (`back`/`front`), composant, route, méthode, statut, message, stack trace, user-agent, `request_id`.
- Middleware FastAPI : génère un `request_id` (renvoyé dans l'en-tête `X-Request-ID`), capture toute exception, l'enregistre et renvoie une erreur JSON propre avec le `request_id`.
- `POST /api/logs` : `logger.js` côté front capture `window.onerror`, `unhandledrejection` et les erreurs de `fetch`.
- `GET /admin/logs` (HTML simple, accès démo `demo` / `nuitinfo2026` en Basic Auth) :
  - filtres (niveau, source, composant, période) et recherche texte ;
  - vue détail avec la trace et le contexte ;
  - en haut, un résumé : erreurs de la dernière heure par composant ;
  - **« que faire »** : une piste de cause selon le type d'erreur (404, 500, validation, réseau).
- Route `GET /api/demo/erreur` qui déclenche volontairement une erreur, pour que le jury puisse tester.

✅ **Test :** appeler `/api/demo/erreur` → l'erreur apparaît dans `/admin/logs`, avec le même `request_id` que dans la réponse.

### Étape 5 — Défi « Développez façon TPS »
**Fichiers :** `.github/workflows/ci.yml`, `back/tests/`

**Ce que demande le défi :** une « usine logicielle ». On connecte le dépôt GitHub et on pousse sur `main`, puis leur CI analyse la **qualité**, la **sécurité** et les **dépendances**. Critères : **Quality Gate vert**, **tests + couverture**, **régularité des commits**, **amélioration continue (kaizen)**. Classement : haingue.github.io/nuitdelinfo2026 (mise à jour toutes les 15 min).
- ⚠️ Lire la fiche du défi pour **la procédure de connexion exacte** (« en 3 lignes ») et l'appliquer en premier.
- `ci.yml` : se déclenche sur `push` vers `main` **et** sur chaque `pull_request`. Job back (`pytest --cov`) + job front (`npm ci && npm run lint && npm run build`). Le cache npm/pip garde la CI rapide.
- **Pas de hooks Git locaux** (pre-commit, pre-push) : trop long à installer sur 4 PC (dont Windows), et la CI joue déjà ce rôle sur chaque PR. Pas de protection de branche bloquante non plus : à 5h du matin, on ne doit pas être bloqués par un test instable.
- Tests : API (200/404), validation du JSON, curl (détection, 80 colonnes), logs (enregistrement + filtre).
- Rappeler à l'équipe de commiter régulièrement.

✅ **Test :** CI verte sur GitHub, équipe visible au classement.

### Étape 6 — Chef d'équipe
- Relire et fusionner les PR (rapidement, ne pas bloquer les autres).
- Vérifier que **l'inscription au défi national** est faite avant 21h30.
- Tenir `docs/rendus.md` et faire les dépôts : **minuit** (v1), **5h30** (finale).

---

## 🚀 4. Pour aller plus loin (si le temps le permet, l'IA propose, Ulrich décide)
- **Sécurité** (ton point fort, utile pour TPS) : en-têtes HTTP (CSP, HSTS, X-Content-Type-Options), rate limiting sur `/api/logs`, Dependabot, CodeQL.
- **curl** : couleurs ANSI avec `?couleur=1`, ASCII art du musée, `curl site/aleatoire` pour une œuvre au hasard.
- **Logs** : regroupement des erreurs identiques (empreinte de la trace + compteur), export JSON, alerte quand une erreur dépasse N occurrences en 5 min.
- **TPS** : badge de couverture dans le README, tests front avec Vitest.

---

## 📤 5. Rendus (à préparer dans `docs/rendus.md`)
- **National (Musée)** : URL du site + dépôt GitHub + 5 lignes de concept (avec Blaise).
- **curl-moi ça** : URL + `curl -sL https://…` + explication (détection, mêmes données, 80 colonnes).
- **Logs** : URL `/admin/logs` + accès démo (`demo` / `nuitinfo2026`, **jamais tes identifiants perso**) + comment déclencher une erreur test.
- **TPS** : dépôt GitHub + position au classement + ce qui a été mis en place.
- Pour chaque défi, **lire la section « Mode de restitution »** de sa fiche : elle prime sur ce fichier.
