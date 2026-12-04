# Rendus — Nuit de l'Info 2026

**Équipe Les Spectres d'Hadès · 3iL Ingénieurs**

> ⚠️ Chaque défi a son propre formulaire de rendu sur le site de la Nuit.
> **Lire la section « Mode de restitution » de chaque fiche : elle prime sur ce fichier.**
> On dépose le rendu national **en premier**. Un rendu peut être remplacé jusqu'à la limite.

**Liens communs**

- Site : **https://chronos-2046.onrender.com**
- Dépôt : **https://github.com/Ulrichjack/ndi-2026-3il**
- Licence : MIT

| Dépôt | Heure | État |
|---|---|---|
| v1 — tous les rendus, même incomplets | minuit | ⬜ |
| Finale | 5h30 | ⬜ |

---

## 1. Défi national — Musée des réussites de l'Humanité

**À déposer en premier.**

URL — [Chronos 2046](https://chronos-2046.onrender.com/)
Dépôt — https://github.com/Ulrichjack/ndi-2026-3il

1. De retour de 2046, l'équipe ouvre Chronos 2046 pour partager quarante ans de réussites humaines.
2. Cinq salles explorent l'énergie, la santé, l'espace, le quotidien et les découvertes nées du hasard.
3. Les œuvres associent des avancées historiques et des inventions imaginées pour les prochaines décennies.
4. La frise, les fiches et la visite guidée proposent plusieurs façons de découvrir les collections.
5. Le musée s'explore au clavier et sur mobile. La Salle des jeux offre une autre manière de parcourir la galerie.

**Chiffres** : 5 salles · 30 œuvres · 12 étapes de visite · années 2010 à 2045.
Une seule source de données (`back/data/musee.json`), trois sorties : HTML, JSON, texte.

---

## 2. Défi « curl-moi ça »

> **Mode de restitution officiel** : l'adresse de la racine, **trois
> commandes** dans l'ordre souhaité, le nom de l'équipe et une adresse de
> contact. **Pas de vidéo, pas de dossier.**

**Adresse de la racine**
```
https://chronos-2046.onrender.com
```

**Les trois commandes, dans cet ordre** — elles couvrent les trois paliers notés

```bash
# 1. L'accueil (palier éliminatoire)
curl -sL --max-time 10 https://chronos-2046.onrender.com

# 2. Le parcours : la visite guidée, 12 étapes de 2010 à 2045
curl -sL --max-time 10 https://chronos-2046.onrender.com/visite

# 3. L'interaction : voter, puis voir le classement mis à jour
curl -d oeuvre=fusion-2034 https://chronos-2046.onrender.com/vote
```

**Équipe** : Les Spectres d'Hadès — 3iL Ingénieurs
**Contact** : _à compléter — une adresse où joindre l'équipe pour le lot_

**Autres pages, si le jury veut aller plus loin**
```bash
curl -sL https://chronos-2046.onrender.com/salles/hasards
curl -sL https://chronos-2046.onrender.com/oeuvres/graphene-2010
curl -sL https://chronos-2046.onrender.com/aleatoire
curl -sL https://chronos-2046.onrender.com/votes
curl -sL "https://chronos-2046.onrender.com/?couleur=0"   # sans couleurs ANSI
```

**Explication (à copier)**

```
Le même site répond en HTML à un navigateur et en texte mis en page à
curl, wget ou HTTPie. Les deux lisent exactement les mêmes données : le
module d'affichage texte (back/app/curl_view.py) ne contient aucune
donnée, il appelle le même catalogue validé que l'API JSON. Quand le
contenu du musée est passé de 15 à 30 œuvres, les deux versions ont
changé ensemble, sans toucher une ligne de mise en page.

Détection : User-Agent commençant par curl/, Wget ou HTTPie, ou un
en-tête Accept qui ne demande pas text/html. Le paramètre ?texte=1
affiche aussi la version texte depuis un navigateur.

Les routes /api gardent volontairement leur comportement : elles
répondent du JSON même à curl, pour ne casser ni le front, ni l'API,
ni la supervision.

Mise en page : aucune ligne ne dépasse 80 colonnes. La largeur est
mesurée en colonnes de terminal et non en caractères, car un emoji
occupe deux colonnes pour un seul caractère. Mesure réelle : 78
colonnes maximum sur toutes les pages. Un test automatique vérifie
cette limite sur chaque salle et chaque œuvre à chaque modification.

Pages : / (plan du musée), /salles/{id}, /oeuvres/{id}, /visite,
/aleatoire, et une page 404 qui liste les salles existantes. Chaque
page se termine par les commandes curl pour continuer la visite.
```

---

## 3. Défi « Un café, deux sucres, trois erreurs dans les logs. »

> **Mode de restitution officiel** : le lien du dépôt **avec une
> documentation** expliquant l'installation, la configuration et la
> consultation ; les **chemins de fichiers et de lignes** concernés et leur
> rôle ; un lien **avec login et mot de passe** pour la démonstration.

Dépôt — https://github.com/Ulrichjack/ndi-2026-3il
**Documentation** — https://github.com/Ulrichjack/ndi-2026-3il/blob/main/docs/logs.md
Console — https://chronos-2046.onrender.com/admin/logs

**Accès de démonstration**
```
identifiant : demo
mot de passe : nuitinfo2026
```

**Déclencher une erreur de test**
```bash
curl -i https://chronos-2046.onrender.com/api/demo/erreur
```

**Explication (à copier)**

```
Système d'enregistrement des erreurs du back et du front dans une base
SQLite : horodatage, niveau, source, composant, route, méthode, statut,
message, trace et identifiant de requête.

Chaque réponse porte un en-tête X-Request-ID que l'on retrouve
exactement dans la console : partant d'une erreur vue par un
utilisateur, l'administrateur retrouve la trace complète en une
recherche.

La console offre des filtres (niveau, source, composant, période), une
recherche texte, un résumé des erreurs de la dernière heure par
composant, le regroupement des erreurs identiques par empreinte, et
pour chaque type d'erreur une piste de cause.

Trois sources alimentent le journal : les exceptions du serveur avec
leur trace, les réponses 4xx et 5xx qui ne lèvent pas d'exception, et
les erreurs du navigateur (erreurs JavaScript, promesses rejetées,
appels réseau en échec) envoyées sur POST /api/logs.

La page est autonome : aucune ressource externe, aucun traceur. Le
contenu affiché est échappé, pour qu'un message d'erreur contenant du
script ne s'exécute pas dans le navigateur de l'administrateur.
```

**Démonstration à faire devant le jury**

```bash
# 1. Déclencher une erreur : noter le X-Request-ID renvoyé
curl -i https://chronos-2046.onrender.com/api/demo/erreur

# 2. Ouvrir la console, se connecter avec demo / nuitinfo2026
#    puis coller ce X-Request-ID dans le champ Recherche
#    -> la trace complète, le contexte et la piste de cause s'affichent
```

---

## 4. Défi « Développez façon TPS »

> **Mode de restitution officiel : aucun livrable à déposer.**
> « C'est votre repository qui est le livrable, évalué en continu par
> notre chaîne CI. » Le score est **figé sur le dernier scan de la nuit**.
> ⚠️ **Quality Gate rouge à la fin = malus.** Ne pas pousser de code non
> testé juste avant 5h30.

Dépôt — https://github.com/Ulrichjack/ndi-2026-3il
Classement — leaderboard de la page du défi, mis à jour toutes les 15 min

**Ce qu'il reste à brancher** (sans cela, l'équipe n'apparaît pas au classement) :

- [ ] Le fichier d'appel du workflow Toyota (3 lignes, strictement conforme)
- [ ] L'empreinte d'identité obtenue à l'inscription, dans ce fichier
- [ ] Un projet SonarCloud et son token dans le secret `SONAR_TOKEN`
- [ ] La branche `main` protégée, merge bloqué si le Quality Gate est rouge

**Ce qui est en place (à copier)**

```
Intégration continue GitHub Actions sur chaque pull request et chaque
arrivée sur main :
  - back : pytest avec mesure de couverture
  - front : npm ci, lint ESLint, puis build
  - sur main : construction de l'image Docker, démarrage du conteneur
    et vérification que l'API répond réellement à l'intérieur

68 tests automatiques, 98 % de couverture du back.

Qualité des données : le fichier de contenu du musée est validé au
démarrage par des modèles Pydantic qui vérifient aussi les liens entre
les listes (une œuvre renvoyant à une salle inexistante, un identifiant
dupliqué, une étape de visite fantôme). Un test exécuté sur chaque pull
request empêche un fichier invalide d'atteindre main. Ce filet a déjà
servi : un identifiant d'œuvre dupliqué a été intercepté avant d'être
fusionné, il aurait empêché l'application de démarrer.

Sécurité : image Docker exécutée sous un utilisateur non privilégié,
dépendances de test séparées des dépendances de production, licence MIT.

Déploiement continu : chaque fusion dans main redéploie le site en
moins de deux minutes, sans intervention manuelle.

Supervision : surveillance externe toutes les 5 minutes. Elle a détecté
un vrai défaut en moins d'une heure — les routes de l'API répondaient
405 aux requêtes HEAD utilisées par les superviseurs — défaut corrigé
et couvert par des tests.

Travail en équipe : quatre personnes, une branche par tâche, revue de
chaque pull request avant fusion, commits réguliers tout au long de la
nuit.
```

---

## 5. Défi « Le pingouin prend la page ! »

URL du jeu sur l’accueil — [Chronos 2046](https://chronos-2046.onrender.com/) · version plein écran — [Salle des jeux](https://chronos-2046.onrender.com/pingouin/)

1. Sur l’accueil du musée, « Réveiller Pingu » lance le jeu dans la page.
2. Les cartes des vraies œuvres deviennent des plateformes et le paragraphe des statistiques devient le sol.
3. La sortie s’ouvre quand Pingu, le pingouin de KPS, a récupéré les cartels des œuvres mises en avant.
4. Les flèches déplacent Pingu, Haut ou Espace le fait sauter et trois boutons permettent de jouer au toucher.
5. La version plein écran prolonge le parcours avec trois salles, des interrupteurs, un curseur-trampoline et des faisceaux.

---

## 6. Défi « Litha Coffee Loading »

**Paquet npm**
```
https://www.npmjs.com/package/litha-coffee-loader-spectres
npm install litha-coffee-loader-spectres
```

**Page de démonstration en ligne**
```
https://chronos-2046.onrender.com/litha/
```

**Où il apparaît dans le musée**
```
À l'ouverture d'une salle : https://chronos-2046.onrender.com/salles/energie
Le code source du paquet est aussi lisible sur
https://chronos-2046.onrender.com/litha/paquet/index.js
```

**Explication (à copier)**

```
Loader modal qui affiche une machine à café Litha Espresso remplissant
progressivement un verre, dessinée en SVG et animée en CSS. Composant
JavaScript autonome, sans aucune dépendance ni framework, publié sur npm.

    npm install litha-coffee-loader-spectres

    import { LithaLoader } from 'litha-coffee-loader-spectres'
    import 'litha-coffee-loader-spectres/style.css'

    const loader = new LithaLoader({ message: 'Préparation de la salle…' })
    loader.show()
    loader.hide()

Personnalisable : message, sous-message, couleurs et durée. Gère un
chargement de durée indéterminée comme une progression réelle.

Accessibilité : la modale repose sur l'élément dialog natif, le texte de
chargement est annoncé aux lecteurs d'écran, et le réglage système
prefers-reduced-motion arrête les animations.

Dans le musée, le loader s'affiche à l'ouverture d'une salle, le temps que
les œuvres de la collection arrivent.
```

---

## Avant chaque dépôt — vérifications

```bash
# 1. Le site répond
curl -s -o /dev/null -w "%{http_code}\n" https://chronos-2046.onrender.com/api/salles

# 2. La version curl répond dans les temps
curl -sL --max-time 10 https://chronos-2046.onrender.com | head -5

# 3. Le jeu du pingouin répond
curl -s -o /dev/null -w "%{http_code}\n" https://chronos-2046.onrender.com/pingouin/

# 4. Les tests passent
cd back && pytest
```

> ⚠️ **Gel des déploiements à partir de 5h00.** Chaque push sur `main` provoque
> une coupure de 20 à 60 secondes pendant que Render bascule. Si le jury teste
> pendant cette fenêtre, il conclura que le site est hors ligne.
> Dernier déploiement à 5h, vérification, puis plus aucun push.
