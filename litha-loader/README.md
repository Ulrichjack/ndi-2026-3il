# litha-coffee-loader-spectres ☕

Composant JavaScript pur (sans framework) affichant un **loader en fenêtre modale** animé en SVG/CSS : une machine à café **Litha Espresso** prépare et remplit progressivement un verre, puis disparaît quand le chargement est terminé.

Créé lors de la **Nuit de l'Info 2026** par l'équipe **Les Spectres d'Hadès** (3iL Ingénieurs).

## Fonctionnalités
- **Zéro dépendance** : fonctionne en HTML/JS natif, React, Vue, Svelte…
- **Style auto-injecté** (ou importable via `litha-coffee-loader-spectres/style.css`).
- **Personnalisable** : messages, couleur du café/boisson, crema, machine, durée, thème clair ou sombre.
- **Accessible** : `role="dialog"`, `aria-modal="true"`, `aria-live="polite"`, gestion et restauration du focus clavier, support de `prefers-reduced-motion`.

## Installation

```bash
npm install litha-coffee-loader-spectres