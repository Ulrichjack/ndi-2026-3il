# Chronos 2046 — Le musée des réussites de l'Humanité

> « Le futur se construit avec les victoires du passé. »

Musée en ligne des inventions, découvertes et aventures humaines de **2006 à 2046**,
réalisé pendant la **Nuit de l'Info 2026** par l'équipe **Les Spectres d'Hadès**
(3iL Ingénieurs).

**Site en ligne : https://chronos-2046.onrender.com**

```bash
# le même site, en texte, dans un terminal :
curl -sL https://chronos-2046.onrender.com
```

Les œuvres jusqu'à 2021 sont réelles. Celles de 2029 à 2046 sont imaginées :
le musée est présenté comme une collection rapportée de 2046.

## Le musée

Cinq salles thématiques, trois œuvres chacune, et une visite guidée de neuf
étapes qui traverse le musée par ordre chronologique.

| Salle | Thème |
|---|---|
| ⚡ Énergie & Climat | Produire son énergie sans brûler son ciel |
| 🧬 Santé & Vivant | Lire le vivant, puis le réparer |
| 🚀 Espace & Horizon | Du premier vol sur Mars aux nouveaux horizons |
| 🤖 IA & Vie quotidienne | Les outils qui ont simplifié le quotidien |
| 🍀 Les Hasards Heureux | Les découvertes nées d'une erreur |

## Stack

- **Back** — Python / FastAPI (`back/`), données validées par Pydantic
- **Front** — React + Vite + react-router-dom (`front/`)
- **Pingouin** — HTML/CSS/JS pur (`pingouin/`), servi sur `/pingouin`
- **Loader Litha** — paquet npm en JS pur (`litha-loader/`)
- **Déploiement** — une seule image Docker : FastAPI sert l'API, le build React et `/pingouin`

Les données du musée vivent dans **un seul fichier**, `back/data/musee.json`,
lu par l'API, le front et la version texte pour `curl`.

## API

| Route | Rôle |
|---|---|
| `GET /api/musee` | Tout le musée en une requête |
| `GET /api/salles` | Les salles, avec leur nombre d'œuvres |
| `GET /api/salles/{id}` | Une salle et ses œuvres |
| `GET /api/oeuvres` | Toutes les œuvres, par année |
| `GET /api/oeuvres/{id}` | Une œuvre |
| `GET /api/parcours` | La visite guidée, dans l'ordre |
| `GET /docs` | Documentation interactive |

Une salle qui existe mais n'a pas encore d'œuvre renvoie une liste vide ;
un identifiant inconnu renvoie une 404 qui liste les valeurs valides.

## Installation

Versions attendues : **Node 20+** (voir `.nvmrc`), **Python 3.11+**.

```bash
git clone https://github.com/Ulrichjack/ndi-2026-3il.git
cd ndi-2026-3il
```

**Front** (terminal 1) :

```bash
cd front
npm install
npm run dev            # http://localhost:5173
```

**Back** (terminal 2) :

```bash
cd back
python -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload          # http://localhost:8000/api/salles
```

## Tests

```bash
cd back
pip install -r requirements-dev.txt
pytest
```

34 tests, 98 % de couverture. Le test `test_le_musee_du_depot_est_valide`
vérifie que `musee.json` est correct : il empêche un fichier cassé d'arriver
sur `main` et de mettre le site hors ligne.

## Déploiement

```bash
docker build -t chronos-2046 .
docker run -p 8000:8000 chronos-2046
```

L'image construit le front puis sert tout depuis un seul conteneur.
Sur l'hébergeur, le port est lu dans la variable `PORT`.

## Intégration continue

Chaque pull request déclenche les tests du back et le lint + build du front.
Chaque arrivée sur `main` construit en plus l'image Docker et vérifie que
l'API répond à l'intérieur du conteneur.

## Licence

[MIT](LICENSE) — code et contenu librement réutilisables.
