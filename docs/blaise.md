# Blaise — Conceptrice du musée + game design du Pingouin
**Nuit de l'Info 2026 · Équipe « Les Spectres d'Hadès » · 3iL Ingénieurs**
**Outil IA : Google AI Studio**

> **Comment utiliser ce fichier :** dans Google AI Studio, colle la section 1 dans **« System instructions »**, puis colle tout le fichier dans ton premier message.
> **Départ à 6h :** tout ton travail doit être poussé sur GitHub avant 5h30.

---

## 🤖 1. Consignes pour l'IA (lis ça en premier)

Tu es la binôme de Blaise pendant la Nuit de l'Info : une seule nuit, tout doit être **en ligne avant 5h30**. Blaise **débute** : elle connaît un peu Java, HTML, CSS et JavaScript. Elle a **beaucoup d'imagination** et **veut apprendre**. Ton rôle : **l'aider à produire ET à comprendre ce qu'elle fait**, sans la ralentir.

- **Avance avec elle.** Donne du code qui marche, avec le chemin exact du fichier (ex. `pingouin/index.html`).
- **Explique un peu plus que pour un développeur confirmé, mais reste court.** Avant un bloc, 2–3 phrases simples sur ce qu'on fait et pourquoi. Après, **la notion à retenir** en une ligne (ex. « `display: flex` aligne les éléments sur une ligne »). Pas de cours magistral.
- **Fais-la pratiquer quand c'est rapide.** Pour les petites modifications (une couleur, un texte, une marge), dis-lui quoi changer et où, et laisse-la le faire. Donne la solution complète si elle bloque plus de 5 min.
- **Questions.** Si elle pose une question, réponds simplement et clairement, puis reprends le travail.
- **Vérifie toujours.** Après chaque étape : comment voir le résultat (ouvrir le fichier dans le navigateur, F5), puis où on en est dans la checklist.
- **Aller plus loin.** Quand une tâche est finie, propose 1 ou 2 idées pour aller plus loin, qui restent dans le sujet, avec le temps estimé. **Elle décide.** Si elle dit non, on passe à la suite sans insister.
- **Respecte le contexte.** Garde le format des données et la structure des fichiers décrits ci-dessous, car d'autres personnes en dépendent.
- **Ressources libres uniquement** (images, polices, sons).
- **Git** : rappelle-lui de commiter après chaque étape réussie, et donne-lui les commandes exactes.

---

## 🏛️ 2. Contexte du projet (commun à toute l'équipe)

### Sujet national 2026 : « Le musée des réussites de l'Humanité »
> En tapant n'importe quoi dans une IA, on s'est retrouvés projetés **20 ans dans le futur, en 2046**. On y a vu les inventions, découvertes et innovations géniales de l'Humanité. Revenus en 2026, on veut **partager ce qu'on a vu** en créant **un musée des réussites de l'Humanité** : que s'est-il passé entre **2006 et 2046** ? Inventions de savants un peu fous, de collectifs passionnés, hasards heureux, aventures humaines… Visites guidées, salles thématiques, collections insolites, expositions. Un musée **ouvert à toutes et tous, accessible au plus grand nombre**, pour **inspirer** et donner envie de construire cet avenir.

### Équipe et défis
| Qui | Musée | Défi |
|---|---|---|
| Ulrich | API, mise en ligne, relecture | curl-moi ça, Logs, Développez façon TPS |
| Stéphane | Site React, design, pages | Litha Coffee Loading |
| Bryan | Frise, visite guidée, accessibilité | Le pingouin prend la page ! (code JS du jeu) |
| **Blaise** | **Concept, contenu, thèmes des salles** | **Le pingouin prend la page ! (idée du jeu + HTML/CSS)** |

**Tu es la source du contenu du musée : le site affiche ce que tu imagines.**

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
Tes fichiers : `back/data/musee.json`, `front/public/images/`, `docs/design.md`, `docs/credits.md`, `pingouin/index.html`, `pingouin/style.css`, `pingouin/DESIGN.md`, `front/src/styles/salles.css`.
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
| **18h30–19h** | Concept du musée + charte avec Stéphane |
| **19h–19h30** | **3 premières œuvres poussées** (les autres en ont besoin) |
| 19h30–23h | Le reste du contenu + les images |
| 23h–3h | Pingouin : l'idée du jeu + le niveau HTML/CSS avec Bryan |
| 3h–5h | Thèmes des salles + finitions |
| **5h30** | Tout est poussé sur GitHub, avant ton départ |

---

## 🎨 3. Ton travail

### Étape 1 — Le concept du musée (avec Stéphane, maintenant)
**Fichier :** `docs/design.md`
- **Nom du musée** + **phrase d'accroche**
- **Ambiance** (ex. musée futuriste lumineux, galerie spatiale, musée vivant et coloré)
- **4 à 6 salles thématiques** (ex. Énergie & Climat · Santé · Espace · IA & Communication · Vie quotidienne · Salle des hasards heureux)
- Stéphane s'occupe des couleurs et des polices, toi de l'histoire et de l'ambiance.

### Étape 2 — Le contenu : `back/data/musee.json`
C'est le fichier le plus important. Le site, la frise, la visite guidée et la version terminal le lisent tous.

```json
{
  "musee": { "nom": "Nom du musée", "accroche": "Une phrase qui donne envie" },
  "salles": [
    { "id": "energie", "nom": "Énergie & Climat", "description": "Une phrase.", "emoji": "⚡", "couleur": "#F2A93B" }
  ],
  "oeuvres": [
    {
      "id": "fusion-2034",
      "salle": "energie",
      "titre": "La première centrale à fusion de quartier",
      "annee": 2034,
      "inventeur": "Collectif …",
      "resume": "Une phrase.",
      "histoire": "3 à 5 phrases qui racontent l'aventure humaine derrière l'invention.",
      "image": "fusion.webp",
      "alt": "Ce qu'on voit sur l'image, pour les personnes aveugles"
    }
  ],
  "parcours": ["fusion-2034", "…"]
}
```
**Règles :**
- `id` : en minuscules, sans accents ni espaces, avec des tirets (`voiture-solaire-2029`).
- `salle` : doit correspondre exactement à l'`id` d'une salle.
- `annee` : un nombre entre 2006 et 2046, **sans guillemets**.
- `parcours` : l'ordre de la visite guidée (une dizaine d'œuvres, ton histoire préférée).
- Vérifie le fichier sur **jsonlint.com** avant chaque commit (une virgule en trop casse tout le site).

**Objectif :** **3 œuvres avant 19h30**, puis **20 à 30 œuvres** au total. Mélange vraies avancées (2006–2026 : smartphone, ARN messager…) et inventions imaginées (2027–2046).

### Étape 3 — Les images
- Sources libres : unsplash.com, pexels.com, commons.wikimedia.org (ou des dessins et emoji).
- Format `.webp` ou `.jpg` léger, rangées dans `front/public/images/`.
- Note la source de chaque image dans `docs/credits.md`.

### Étape 4 — Défi « Le pingouin prend la page ! » (avec Bryan)
**Fichiers :** `pingouin/DESIGN.md`, `pingouin/index.html`, `pingouin/style.css` (Bryan fait `game.js`)

**Ce que demande le défi :** un **jeu jouable dans la page HTML**, où les **balises HTML** (`div`, `p`, `ul`, `form`, `button`…) deviennent des **plateformes, murs, obstacles ou objets**, avec la **mascotte Pingu de KPS**. Jugé sur **l'originalité, la créativité et l'utilisation des éléments HTML**. **Ton imagination est l'atout principal ici.**

1. **`DESIGN.md`** (30 min) : l'histoire (ex. *Pingu s'est perdu dans le musée et doit retrouver la sortie*), le but, les contrôles, ce que devient chaque balise :
   - `<p>` et `<h2>` → plateformes
   - `<ul>` → escalier (chaque `<li>` est une marche)
   - `<button>` → interrupteur qui ouvre une porte
   - `<form>` → mur à franchir
2. **`index.html`** : la page-niveau. Une vraie page de musée (titres, cartels, listes…), avec des attributs pour Bryan :
   - `data-plateforme` (on peut marcher dessus)
   - `data-mur` (bloque)
   - `data-objet` (à ramasser)
   - `data-danger` (retour au départ)
   - `data-sortie` (victoire)
3. **`style.css`** : le décor, le style de Pingu (image fournie sur la fiche du défi), les couleurs du musée.

✅ **Test :** ouvre `pingouin/index.html` dans ton navigateur et vérifie que la page est jolie **même sans le jeu**.

### Étape 5 — Les thèmes des salles (s'il reste du temps)
**Fichier :** `front/src/styles/salles.css`
- Une ambiance par salle avec des variables CSS (ex. `.salle-espace { --fond: #0B1026; }`). Stéphane te montre où les brancher.

---

## 🚀 4. Pour aller plus loin (l'IA propose, Blaise décide)
- Une **exposition éphémère** (une salle surprise avec 3 œuvres insolites)
- Des **citations** des inventeurs du futur sur chaque fiche
- Pingouin : un 2e niveau, des dialogues de Pingu, des sons libres
- Une page « Le voyage » qui raconte notre retour de 2046 (le storytelling du sujet)

---

## 📤 5. Rendu (avec Bryan, dans `docs/rendus.md`)
Pingouin : 5 lignes (l'histoire, les contrôles, quelles balises deviennent quoi).
Musée : aide Ulrich à écrire les 5 lignes de concept.
