import { createElement } from 'react';
import { Bot, Clover, Dna, Rocket, Zap } from 'lucide-react';

const ICONES = {
  energie: Zap,        // remplace ⚡
  sante: Dna,          // remplace 🧬
  espace: Rocket,      // remplace 🚀
  quotidien: Bot,      // remplace 🤖
  hasards: Clover,     // remplace 🍀
};

export function IconeSalle({ salle, ...props }) {
  if (!salle) return null;

  const Icone = ICONES[salle.id];
  if (!Icone) {
    // Salle inconnue du mapping : on retombe sur l'emoji du JSON.
    return createElement('span', { 'aria-hidden': 'true' }, salle.emoji);
  }

  // aria-hidden : l'icone est decorative, le nom de la salle est lu a cote.
  return createElement(Icone, { 'aria-hidden': 'true', strokeWidth: 1.5, ...props });
}

export { ICONES };