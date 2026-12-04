# Retours sur le jeu du pingouin

> Relecture d'Ulrich, nuit du 3 au 4 décembre.
> Rien n'a été modifié dans `pingouin/` : ce sont des remarques, tu décides.

## D'abord : c'est du très bon travail

Techniquement, c'est le morceau le plus abouti du projet après l'API. Les
points qui le rendent solide :

**Le HTML devient réellement le niveau.** Un `<h2>` est une plateforme, un
`<form>` est un mur, un `<ul>` forme les marches, un `<input type="range">`
règle la puissance du rebond. C'est exactement l'esprit du défi — pas un
jeu posé *à côté* de la page, un jeu qui *se sert* de la page.

**L'accessibilité est au-dessus de la moyenne.** `aria-pressed`,
`aria-controls`, `aria-current`, `aria-labelledby`, `role="list"`,
`tabindex`, zones tactiles de 44 px, focus visible, et surtout
`prefers-reduced-motion` déjà pris en compte. Très peu d'équipes pensent à
ça sur un jeu, et le sujet national insiste sur l'ouverture au plus grand
nombre.

**Le moteur est découplé du contenu.** `INTEGRATION.md` documente un
contrat `data-*` clair : le moteur ne connaît pas les salles, il mesure des
éléments. C'est la même logique que le back, où les données sont séparées
de l'affichage. Cette qualité ouvre une possibilité décrite plus bas.

**Aucune dépendance externe.** Pas de bibliothèque, pas de CDN. Le site
applique depuis cette nuit une politique de sécurité stricte
(`script-src 'self'`) : j'ai vérifié, ton jeu passe sans rien changer,
parce qu'il n'y a ni script en ligne ni `onclick` dans le HTML.

**L'intégration est faite.** Stéphane a posé les liens vers `/pingouin/`
depuis l'en-tête et depuis la page Visite, et ton lien de retour `href="/"`
ramène au musée. La boucle est complète.

---

## À vérifier en priorité : relis la fiche du défi

Le défi s'appelle « **Le pingouin prend la page !** ».

Tu as construit **une page dédiée** avec ses propres éléments. Une autre
lecture possible est que le pingouin doive parcourir **les pages du site
lui-même** — les vraies pages du musée.

Je ne tranche pas : **lis la section « Mode de restitution » de la fiche**,
c'est elle qui fait foi.

**Si c'est la seconde lecture**, la bonne nouvelle est que ton architecture
le permet déjà : ton moteur fonctionne par attributs `data-*` sur n'importe
quel HTML. Il faudrait ajouter ces attributs aux composants React du musée
(en accord avec Stéphane) et charger `game.js` sur la page. Ce n'est pas une
réécriture, mais ce n'est pas non plus dix minutes — à évaluer selon le
temps restant.

## Deuxième point à vérifier : les droits sur l'image

`DESIGN.md` indique que `pingu-kps.png` vient de la fiche officielle.

Le règlement impose des **ressources libres de droit**. C'est très
probablement prévu par l'organisateur puisque c'est la mascotte du défi,
mais **vérifie ce que dit la fiche** sur l'usage de cette image. C'est le
genre de détail qui peut coûter un défi entier alors que le code est bon.

---

## Deux idées, si tu as du temps

### Relier le jeu au contenu du musée

Les neuf cartels pourraient porter le **titre d'une vraie œuvre** de
`musee.json`. Le jeu deviendrait une autre manière de visiter le musée, et
non un bonus détaché — un argument fort pour le rendu.

L'API est disponible et ne demande aucune authentification :

```js
const reponse = await fetch('/api/oeuvres')
const oeuvres = await reponse.json()
// chaque oeuvre : { id, titre, annee, salle, resume, ... }
```

Si l'appel échoue, garde les cartels actuels en repli : le jeu doit
fonctionner même si l'API ne répond pas.

### Un bouton de pause tactile

Tu gères `P` et `Échap`, mais sur téléphone il n'y a pas de clavier. Un
quatrième bouton à côté des trois commandes suffirait.

---

## Si tu veux signaler une erreur du jeu

Le site enregistre désormais les erreurs du navigateur. Si tu veux remonter
un problème volontairement :

```js
fetch('/api/logs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: 'Le niveau 2 ne se charge pas',
    composant: 'pingouin.niveau',
  }),
})
```

Les erreurs JavaScript non rattrapées sont déjà capturées automatiquement
sur les pages du musée. Elles apparaissent dans `/admin/logs`
(accès `demo` / `nuitinfo2026`).

---

## En résumé

| | |
|---|---|
| Qualité du code | très bonne, rien à corriger |
| Accessibilité | au-dessus de la moyenne, continue comme ça |
| **À faire en priorité** | **relire la fiche : page dédiée ou pages du site ?** |
| À vérifier | droits sur `pingu-kps.png` |
| Bonus si temps | cartels liés aux vraies œuvres, bouton pause tactile |
