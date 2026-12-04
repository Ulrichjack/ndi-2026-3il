# Journalisation des erreurs — documentation

> Défi « Un café, deux sucres, trois erreurs dans les logs. »
> Dépôt : https://github.com/Ulrichjack/ndi-2026-3il
> Console : https://chronos-2046.onrender.com/admin/logs — accès `demo` / `nuitinfo2026`

La solution est **intégrée au projet du sujet général**, sans service externe ni
projet annexe : tout vit dans le dépôt ci-dessus. Ce document indique, fichier
par fichier et ligne par ligne, ce qui enregistre, transmet et affiche les
erreurs.

---

## 1. Le problème traité

> « Des utilisateurs ont dit que ça a planté hier. » Pas d'heure, pas de capture.

La réponse apportée : **chaque réponse du serveur porte un identifiant de
requête**, renvoyé à l'utilisateur dans l'en-tête `X-Request-ID` et dans le corps
JSON en cas d'erreur. L'utilisateur n'a plus à dire « ça a planté », il donne un
identifiant. L'administrateur le colle dans la console et obtient la trace
complète, le composant, l'heure à la seconde et une piste de correction.

---

## 2. Où se trouve quoi — chemins et lignes

### Enregistrement — `back/app/logs.py`

| Ligne | Élément | Rôle |
|---|---|---|
| 24 | `DB_PATH` | Emplacement de la base SQLite, surchargeable par `LOGS_DB` |
| 35-56 | `SCHEMA` | Table `erreurs` et ses quatre index (horodatage, request_id, empreinte, composant) |
| 59-70 | `_connexion()` | Une connexion par opération : sans piège avec les threads du serveur |
| 72-86 | `initialise()` | Création de la base et passage en mode WAL (lectures et écritures simultanées) |
| 88-96 | `_empreinte()` | Condensé de la trace : regroupe les occurrences d'un même défaut |
| 98-144 | `enregistre()` | Écriture d'une erreur. **Ne lève jamais** : un problème de journalisation ne doit pas devenir une panne du site |
| 146-188 | `recherche()` | Filtres niveau, source, composant, période, recherche plein texte, `request_id` |
| 199-214 | `resume_derniere_heure()` | Nombre d'erreurs par composant sur la dernière heure |
| 216-227 | `repetitions()` | Erreurs identiques regroupées par empreinte, les plus fréquentes d'abord |
| 253-285 | `PISTES` | Les cinq pistes de cause : 404, validation, données, réseau, 500 |
| 287-301 | `piste()` | Choisit la piste selon le statut et le message de l'erreur |

### Capture côté serveur — `back/main.py`

| Ligne | Élément | Rôle |
|---|---|---|
| 59 | `logs.initialise()` | Création de la base au démarrage de l'application |
| 78-89 | `_composant()` | Déduit le composant depuis le chemin : `/api/salles/pizza` → `api.salles` |
| 92-145 | `journalise()` | **Le cœur du dispositif.** Middleware qui attribue un identifiant à chaque requête, capture les exceptions avec leur trace, enregistre aussi les réponses 4xx et 5xx, et renvoie une erreur JSON propre portant l'identifiant |
| 126, 144 | en-tête `X-Request-ID` | L'identifiant renvoyé à l'utilisateur, celui qu'il communiquera |

### Réception des erreurs du navigateur — `back/app/api.py`

| Ligne | Élément | Rôle |
|---|---|---|
| 117-126 | `ErreurFront` | Format attendu : message, composant, niveau, route, trace, statut |
| 128-148 | `POST /api/logs` | Enregistre une erreur signalée par le navigateur |
| 150-160 | `GET /api/demo/erreur` | Erreur volontaire, pour éprouver la chaîne complète |

### Capture côté navigateur — `front/src/lib/logger.js`

| Ligne | Élément | Rôle |
|---|---|---|
| 12 | `ROUTE` | `/api/logs` |
| 15 | `MAX_PAR_SESSION` | 25 envois maximum : une boucle de rendu en erreur n'inonde pas le serveur |
| 19-56 | `signale()` | Déduplication par empreinte, envoi par `sendBeacon` avec repli sur `fetch` |
| 58-77 | écouteur `error` | Erreurs JavaScript non rattrapées **et** ressources introuvables (images, scripts) |
| 79-88 | écouteur `unhandledrejection` | Promesses rejetées sans gestionnaire |
| 90-112 | enrobage de `window.fetch` | Appels réseau en échec, avec leur code de statut |

Le module est activé par une seule ligne dans `front/src/main.jsx` :
`import './lib/logger.js'`.

### Console d'administration — `back/app/admin.py`

| Ligne | Élément | Rôle |
|---|---|---|
| 27-28 | `IDENTIFIANT`, `MOT_DE_PASSE` | Accès de démonstration, surchargeables par `ADMIN_USER` et `ADMIN_PASSWORD` |
| 31-42 | `verifie_acces()` | Authentification Basic à comparaison en temps constant (`secrets.compare_digest`) |
| 44-51 | `e()` | **Échappement HTML.** Un message d'erreur peut contenir du code envoyé par un visiteur : sans échappement, il s'exécuterait dans le navigateur de l'administrateur |
| 144-232 | `GET /admin/logs` | La console : résumé de la dernière heure, erreurs répétées, filtres, recherche, tableau |
| 234-290 | `GET /admin/logs/{id}` | Détail : message, piste de cause, contexte complet, trace, autres erreurs de la même requête |

### Tests — `back/tests/test_logs.py`

29 tests couvrent l'enregistrement, le lien par `request_id`, les filtres, le
regroupement, les pistes de cause, l'authentification, l'échappement HTML, et le
fait que le site continue de fonctionner si la base est indisponible.

---

## 3. Installation et configuration

La journalisation **n'exige aucune installation séparée** : elle fait partie de
l'application et n'utilise que la bibliothèque standard de Python (`sqlite3`).

```bash
git clone https://github.com/Ulrichjack/ndi-2026-3il.git
cd ndi-2026-3il/back
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

La base est créée automatiquement au premier démarrage, dans
`back/data/logs.db`.

### Variables d'environnement

| Variable | Défaut | Rôle |
|---|---|---|
| `LOGS_DB` | `back/data/logs.db` | Emplacement de la base |
| `ADMIN_USER` | `demo` | Identifiant de la console |
| `ADMIN_PASSWORD` | `nuitinfo2026` | Mot de passe de la console |

En production, définir `ADMIN_USER` et `ADMIN_PASSWORD` : les valeurs par défaut
ne sont qu'un accès de démonstration pour le jury.

---

## 4. Comment consulter les erreurs

### Depuis le navigateur

1. Ouvrir **https://chronos-2046.onrender.com/admin/logs**
2. S'identifier avec `demo` / `nuitinfo2026`
3. La page affiche, de haut en bas :
   - le nombre total d'erreurs et celles de la dernière heure ;
   - la répartition **par composant** sur la dernière heure ;
   - les **erreurs répétées**, à traiter en priorité ;
   - les filtres : niveau, source (serveur ou navigateur), composant, période,
     et une recherche plein texte ;
   - le tableau des erreurs, de la plus récente à la plus ancienne.
4. Cliquer sur **ouvrir** sur une ligne donne le détail : message, **« Que
   faire ? »**, contexte complet, trace, et les autres erreurs de la même requête.

### Le parcours complet, à refaire en une minute

```bash
# 1. Provoquer une erreur
curl -i https://chronos-2046.onrender.com/api/demo/erreur
```

La réponse contient :

```
HTTP/2 500
x-request-id: afe6baff2bc9

{"detail":"Erreur interne du serveur.","request_id":"afe6baff2bc9",
 "aide":"Communiquez cet identifiant : il permet de retrouver la trace
         complete dans /admin/logs."}
```

```bash
# 2. Retrouver cette erreur précise
#    Ouvrir /admin/logs et coller afe6baff2bc9 dans le champ Recherche
```

La trace complète, le composant (`api.demo`), la route, l'heure à la seconde et
la piste de cause s'affichent.

### Depuis la ligne de commande

```bash
curl -s -u demo:nuitinfo2026 "https://chronos-2046.onrender.com/admin/logs?source=front"
curl -s -u demo:nuitinfo2026 "https://chronos-2046.onrender.com/admin/logs?niveau=erreur&heures=1"
curl -s -u demo:nuitinfo2026 "https://chronos-2046.onrender.com/admin/logs?texte=VOTRE_REQUEST_ID"
```

---

## 5. Ce qui est enregistré

| Champ | Exemple |
|---|---|
| `horodatage` | `2026-12-04T05:22:31+00:00` |
| `niveau` | `erreur`, `alerte`, `info` |
| `source` | `back` ou `front` |
| `composant` | `api.salles`, `front.javascript`, `pingouin.physique` |
| `route`, `methode`, `statut` | `/api/salles/pizza`, `GET`, `404` |
| `message` | `RuntimeError: Erreur de demonstration…` |
| `trace` | la pile d'appels complète |
| `user_agent` | le client |
| `request_id` | `afe6baff2bc9` |
| `empreinte` | condensé qui regroupe les occurrences d'un même défaut |

### Les trois niveaux de capture

1. **Exceptions du serveur** — `back/main.py` ligne 92 : attrapées avec leur
   trace, l'utilisateur reçoit une erreur JSON propre et non une page blanche.
2. **Réponses 4xx et 5xx** — `back/main.py` ligne 136 : une 404 ne lève pas
   d'exception, elle est reconnue à son code de statut.
3. **Erreurs du navigateur** — `front/src/lib/logger.js` : erreurs JavaScript,
   promesses rejetées, appels réseau en échec, ressources introuvables.

---

## 6. Limite connue

L'hébergement gratuit utilisé (Render) fournit un **disque éphémère** : la base
est remise à zéro à chaque redéploiement. Les erreurs sont donc conservées entre
deux déploiements, ce qui suffit à la démonstration mais pas à une exploitation
réelle.

Pour conserver l'historique sur plusieurs jours, il suffit de pointer `LOGS_DB`
vers un volume persistant, ou de remplacer les quatre fonctions d'accès de
`back/app/logs.py` (lignes 98, 146, 190, 199) par un équivalent PostgreSQL :
le reste de l'application ne connaît que ces fonctions.
