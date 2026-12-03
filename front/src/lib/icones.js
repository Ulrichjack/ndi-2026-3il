/**
 * Icones SVG des salles du musee.
 *
 * lucide-react fournit des SVG : plus nets que des emojis, de taille et de
 * couleur reglables, et correctement ignores par les lecteurs d'ecran grace
 * a aria-hidden (le nom de la salle est deja dans le texte a cote).
 *
 * Le champ "emoji" de musee.json reste le repli : si Blaise ajoute une
 * salle sans qu'on ait choisi d'icone, l'emoji s'affiche au lieu de rien.
 * Le JSON n'a donc pas besoin de changer.
 *
 *   import { IconeSalle } from '../lib/icones.js'
 *   <IconeSalle salle={salle} size={32} strokeWidth={1.5} />
 */

import { Bot, Clover, Dna, Rocket, Zap } from 'lucide-react'

const ICONES = {
  energie: Zap,        // remplace ⚡
  sante: Dna,          // remplace 🧬
  espace: Rocket,      // remplace 🚀
  quotidien: Bot,      // remplace 🤖
  hasards: Clover,     // remplace 🍀
}

export function IconeSalle({ salle, ...props }) {
  if (!salle) return null

  const Icone = ICONES[salle.id]
  if (!Icone) {
    // Salle inconnue du mapping : on retombe sur l'emoji du JSON.
    return <span aria-hidden="true">{salle.emoji}</span>
  }

  // aria-hidden : l'icone est decorative, le nom de la salle est lu a cote.
  return <Icone aria-hidden="true" strokeWidth={1.5} {...props} />
}

export { ICONES }
