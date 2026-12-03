# Charte & Concept — Le Musée des Réussites (2006–2046)

## Concept (à compléter avec Blaise)
- **Nom du musée :** La Galerie Demain *(provisoire)*
- **Accroche :** « En 2046, regardons ce que l'Humanité a accompli de mieux depuis 2006. »
- **Ambiance :** Épurée, chaleureuse et lumineuse, inspirée d'un musée d'art contemporain et de sciences.

## Palette de couleurs (Contrastes vérifiés WCAG AA ≥ 4.5:1)
- **Fond principal (`--fond`) :** `#FAF8F5` (Blanc cassé / pierre claire)
- **Fond secondaire / cartes (`--surface`) :** `#FFFFFF`
- **Texte principal (`--texte`) :** `#1A1D24` (Anthracite profond — contraste > 14:1 sur `--fond`)
- **Texte secondaire (`--texte-leger`) :** `#4B5563` (Gris ardoise — contraste > 7:1 sur `--fond`)
- **Couleur principale (`--primaire`) :** `#1E3A5F` (Bleu nuit profond — contraste > 10:1 avec texte blanc)
- **Couleur d'accent (`--accent`) :** `#9A3412` (Cuivre / terracotta — contraste > 7:1 avec texte blanc et sur `--fond`)
- **Bordure (`--bordure`) :** `#E5E0D8`

## Typographie (100 % locale, zéro CDN)
- **Titres :** `'Georgia', 'Times New Roman', serif` (touche muséale et éditoriale)
- **Corps de texte :** `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` (lisibilité optimale)

## Iconographie
- Bibliothèque **Lucide React** (`lucide-react`, licence ISC/libre).
- Émojis en complément visuel sur les cartes de salles.

## Écrans clés (maquettes dans `docs/maquettes/`)
1. **Accueil (`/`)** : Titre du musée, accroche, bouton « Commencer la visite », accès rapide au plan.
2. **Plan (`/plan`)** : Grille des salles thématiques (cartes cliquables avec couleur et emoji).
3. **Salle (`/salles/:id`)** : En-tête aux couleurs de la salle + grille des œuvres.
4. **Fiche œuvre (`/oeuvres/:id`)** : Image, année, inventeur, résumé, histoire détaillée, navigation retour.


# Chronos 2046 — Le musée des réussites de l'Humanité

> « Le futur se construit avec les victoires du passé. »

## Ambiance
Un musée futuriste mais chaleureux et lumineux, comme un voyage temporel plein d'espoir entre 2006 et 2046 : du verre, de la lumière dorée et des touches de couleurs vives par salle.

## Les 5 salles thématiques
1. ⚡ **Énergie & Climat** (`energie`) — Comment l'Humanité a réinventé son énergie et préservé ses ressources.
2. 🧬 **Santé & Vivant** (`sante`) — Les percées médicales qui ont sauvé des millions de vies.
3. 🚀 **Espace & Horizon** (`espace`) — De la première photo d'un trou noir aux nouveaux horizons spatiaux.
4. 🤖 **IA & Vie quotidienne** (`quotidien`) — Les innovations qui ont rendu le quotidien plus simple, solidaire et humain.
5. 🍀 **Les Hasards Heureux** (`hasards`) — Ces découvertes géniales nées d'une erreur ou d'un coup de folie.