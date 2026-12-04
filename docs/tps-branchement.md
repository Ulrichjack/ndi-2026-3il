# Brancher le défi TPS — marche à suivre

> Le défi n'a **aucun livrable à déposer** : c'est le dépôt qui est évalué,
> en continu. Mais sans ces quatre éléments, l'équipe **n'apparaît pas au
> classement**, quelle que soit la qualité du code.

## Ce qu'on a déjà

| Exigence | État |
|---|---|
| Dépôt GitHub public, actif toute la nuit | ✅ |
| Minimum 20 commits | ✅ **77** |
| Tests produisant un rapport de couverture | ✅ pytest-cov → `back/coverage.xml` |

## Ce qu'il reste — dans l'ordre

### 1. Récupérer l'empreinte d'identité

Elle est générée **à l'inscription au défi**, sur la page du défi. C'est
elle qui relie le dépôt à l'équipe dans leur classement.

**Sans elle, rien ne fonctionne.**

### 2. Créer le projet SonarCloud

1. [sonarcloud.io](https://sonarcloud.io) → connexion **avec GitHub**
2. **+** → **Analyze new project** → choisir `Ulrichjack/ndi-2026-3il`
3. Méthode d'analyse : **GitHub Actions** (surtout pas « Automatic Analysis »,
   qui entrerait en conflit avec le workflow Toyota)
4. Noter la **clé du projet** (`sonar.projectKey`) et l'**organisation**
   (`sonar.organization`) — à reporter dans `sonar-project.properties`

### 3. Le token dans les secrets du dépôt

1. SonarCloud → avatar → **My Account** → **Security** → **Generate Token**
2. GitHub → dépôt → **Settings** → **Secrets and variables** → **Actions**
   → **New repository secret**
   - Nom : **`SONAR_TOKEN`** (exactement)
   - Valeur : le token

Le token doit être créé par **le propriétaire du dépôt**, comme l'exige la fiche.

### 4. Le fichier d'appel du workflow Toyota

Trois lignes, **strictement conformes au template fourni sur la page du
défi**, avec l'empreinte de l'étape 1. Il se place dans
`.github/workflows/`, à côté de `ci.yml`.

⚠️ **Ne pas le modifier** : la fiche précise « non modifiable ».

### 5. Protéger la branche `main`

GitHub → **Settings** → **Branches** → **Add branch protection rule**

- Branch name pattern : `main`
- ☑ **Require status checks to pass before merging**
- Cocher le check **SonarCloud Quality Gate** dès qu'il apparaît

⚠️ Cela **change une décision prise en début de nuit** (« pas de protection
bloquante »). La fiche l'exige explicitement — c'est un arbitrage à assumer.
Conséquence pratique : un test instable à 5h bloquera les fusions. Un
propriétaire de dépôt peut toujours passer outre en cas d'urgence.

## À surveiller jusqu'à 5h30

> « Le score final est figé sur le dernier scan de la nuit. Régression ou
> Quality Gate rouge à la fin = **malus**. »

Deux conséquences :

1. **Ne pas pousser de code non testé en fin de nuit.** Le dernier push doit
   laisser le Quality Gate vert.
2. **Vérifier le leaderboard après le dernier push**, et si le gate est
   rouge, corriger ou revenir en arrière avant 5h30.

## Ce qui joue en notre faveur

- **77 commits** répartis sur toute la nuit : la trajectoire Kaizen est réelle
- **144 tests, 96 % de couverture**
- Sécurité : image Docker non-root, en-têtes HTTP durcis, échappement HTML
  dans la console d'administration, adresses IP jamais stockées en clair
- Dépendances de production réduites au strict nécessaire
- Trois bugs réels trouvés et corrigés par l'outillage pendant la nuit
