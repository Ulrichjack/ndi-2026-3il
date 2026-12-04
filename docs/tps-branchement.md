# Brancher le défi TPS — marche à suivre exacte

> Source : dépôt officiel `Haingue/nuitdelinfo2026`.
> **Aucun livrable à déposer** : le dépôt *est* le livrable. Mais sans ces
> étapes, l'équipe n'apparaît pas au classement.

## ⚠️ Contraintes d'éligibilité — à ne pas rater

Le projet n'est évalué **que si toutes** ces conditions sont réunies :

- [x] Dépôt **public** sur GitHub — ✅ fait
- [ ] **Workflow d'appel strictement conforme** au fichier généré à l'inscription — *toute modification entraîne la disqualification*
- [ ] **Branche `main` protégée** : merge bloqué si le Quality Gate est rouge
- [x] **Minimum 20 commits** — ✅ 81
- [ ] **Aucune exclusion de fichiers dans SonarCloud** — scan de l'intégralité du code
- [ ] **Token SonarCloud propre à l'équipe**
- [ ] **Empreinte d'identité** embarquée dans le workflow

> 🔴 C'est pour la cinquième ligne que `sonar-project.properties` a été
> **supprimé** : il contenait des exclusions, ce qui pouvait coûter
> l'éligibilité. La doc officielle est explicite : « la clé de projet et
> les exclusions sont **déduites automatiquement par le workflow Toyota** ».
> **Ne recréez pas ce fichier.**

## Les 6 étapes, dans l'ordre

### 1. SonarCloud — importer le dépôt

1. [sonarcloud.io/login](https://sonarcloud.io/login) → connexion **avec GitHub**
2. **« Import repository from GitHub »** → choisir `Ulrichjack/ndi-2026-3il`
3. **Noter la clé de l'organisation** : elle est dans l'URL,
   `sonarcloud.io/VOTRE-CLE`
   ⚠️ Ce n'est **pas forcément** le login GitHub — recopier la valeur exacte.
   À retrouver ici : [sonarcloud.io/account/organizations](https://sonarcloud.io/account/organizations), colonne « key ».

⚠️ **Une seule personne de l'équipe fait cette étape** : le propriétaire du dépôt.

### 2. Générer le token

[sonarcloud.io/account/access-tokens](https://sonarcloud.io/account/access-tokens)
→ **Generate token** → nom `nuitdelinfo2026` → copier la valeur.

### 3. Enregistrer le token dans GitHub

Dépôt → **Settings** → **Secrets and variables** → **Actions**
→ **New repository secret**

- Nom : **`SONAR_TOKEN`** (exactement)
- Valeur : le token de l'étape 2

⚠️ Ne jamais le committer dans le code.

### 4. S'inscrire — par une *issue* GitHub

[github.com/Haingue/nuitdelinfo2026/issues/new](https://github.com/Haingue/nuitdelinfo2026/issues/new)

| Champ | Valeur |
|---|---|
| Nom de l'équipe | `Les Spectres d'Hadès` |
| URL du dépôt | `https://github.com/Ulrichjack/ndi-2026-3il` |
| Clé de l'organisation SonarCloud | celle de l'étape 1 |

Cocher la case de confirmation.

### 5. Copier le workflow reçu

L'inscription génère un **fichier de workflow** contenant votre empreinte
d'identité. Le copier **tel quel** dans `.github/workflows/`.

⚠️ **Ne rien y modifier** : « toute modification entraîne la
disqualification ». Notre `ci.yml` reste à côté, il ne gêne pas.

### 6. Protéger la branche `main`

**Settings** → **Branches** → **Add branch protection rule**

- Branch name pattern : `main`
- ☑ **Require status checks to pass before merging**
- Cocher le check **SonarCloud** dès qu'il apparaît (après le premier scan)

### Bonus : ajouter l'équipe comme collaborateurs

**Settings** → **Collaborators** → ajouter Blaise, Stéphane et Bryan.
« Le scoring analyse les commits de toute l'équipe. »

## Comment on sera noté — 100 points

### Qualité à la livraison (60)

| Critère | Points | Notre situation |
|---|---|---|
| Quality Gate vert au dernier scan | 20 | à vérifier au premier scan |
| Maintenabilité (A = 15) | 15 | code commenté, fonctions courtes |
| Sécurité (A = 10) | 10 | non-root, en-têtes durcis, HTML échappé, IP hachées |
| Couverture (≥ 60 % = 10) | 10 | ⚠️ **voir ci-dessous** |
| Zéro vulnérabilité critique | 5 | `npm audit` : 0 vulnérabilité |

### Kaizen — trajectoire (40)

| Critère | Points | Notre situation |
|---|---|---|
| Pente de progression | 20 | ⚠️ inscription tardive = pente faible |
| Résilience (gate rouge ramené au vert) | 10 | 0 pour l'instant |
| Heijunka (régularité des commits) | 10 | ✅ 81 commits étalés sur la nuit |

### Bonus et malus

- **+5** aucun Quality Gate rouge plus de 30 minutes
- **−10** Quality Gate rouge au dernier scan 🔴
- **−5** dernier scan en régression
- **−50** projet hors sujet

## Les deux points de vigilance

### La couverture va chuter, et c'est normal

Le back est couvert à 96 %, mais SonarCloud scanne **tout le code, sans
exclusion** : `front/src` et `pingouin/` n'ont aucun test.

Ordre de grandeur : ~860 lignes testées sur ~2 400 au total, soit **environ
35 %**. La couverture rapportant des points proportionnellement jusqu'à
60 %, cela donne environ **6 points sur 10**.

**Pour améliorer** : des tests Vitest sur `front/src/lib/` (le client API,
le logger, les icônes) feraient remonter la couverture globale. À faire
seulement si le temps le permet, et après l'inscription.

### La fin de nuit compte double

> « Le score final est figé sur le dernier scan. Régression ou Quality Gate
> rouge à la fin = malus. »

Un Quality Gate rouge au dernier scan coûte **−10**, et une régression
**−5**. Concrètement :

1. **Dernier push à 5h00 maximum**
2. Attendre le scan, vérifier que le gate est **vert**
3. Si rouge : corriger immédiatement, ou revenir en arrière
4. Ensuite, **plus aucun push**
