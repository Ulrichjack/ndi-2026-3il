/**
 * Outils de rendu pour les tests.
 *
 * On monte l'application entiere dans un MemoryRouter plutot que chaque
 * composant isolement : un seul test traverse alors App, Layout, l'en-tete,
 * le pied de page et la page visee, en declenchant les effets de chargement.
 */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import App from '../App.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

export const MUSEE = {
  musee: { nom: 'Chronos 2046', accroche: 'Le futur se construit avec les victoires du passé.' },
  salles: [
    {
      id: 'energie', nom: 'Énergie & Climat', description: 'Produire sans brûler le ciel.',
      emoji: '⚡', couleur: '#F2A93B', nb_oeuvres: 2,
    },
    {
      id: 'hasards', nom: 'Les Hasards Heureux', description: "Nées d'une erreur.",
      emoji: '🍀', couleur: '#9B5DE5', nb_oeuvres: 1,
    },
  ],
  oeuvres: [
    {
      id: 'graphene-2010', salle: 'hasards', titre: "Le graphène, né d'un ruban adhésif",
      annee: 2010, inventeur: 'Geim et Novoselov', resume: 'Le matériau le plus fin du monde.',
      histoire: 'Deux physiciens consacraient leurs vendredis soirs à des expériences farfelues.',
      image: 'graphene.webp', alt: 'Grillage hexagonal de carbone',
    },
    {
      id: 'fusion-2034', salle: 'energie', titre: 'La fusion raccordée au réseau',
      annee: 2034, inventeur: 'Consortium de Cadarache', resume: 'Plus d\'énergie rendue que consommée.',
      histoire: 'Soixante ans de recherche et trente-cinq pays.',
      image: 'fusion.webp', alt: 'Plasma bleu dans un tore',
    },
    {
      id: 'solaire-2029', salle: 'energie', titre: 'Le solaire imprimé au rouleau',
      annee: 2029, inventeur: 'Consortium Pérovskite Ouvert', resume: 'Imprimé comme un journal.',
      histoire: 'Le verrou tombe avec un procédé publié sans brevet.',
      image: 'solaire.webp', alt: 'Film photovoltaïque souple',
    },
  ],
  parcours: ['graphene-2010', 'solaire-2029', 'fusion-2034'],
}

export const VOTES = {
  total: 4,
  classement: [
    { oeuvre: 'fusion-2034', titre: 'La fusion raccordée au réseau', annee: 2034, salle: 'energie', voix: 3 },
    { oeuvre: 'graphene-2010', titre: "Le graphène, né d'un ruban adhésif", annee: 2010, salle: 'hasards', voix: 1 },
  ],
}

/** Repond comme le vrai back pour toutes les routes utilisees par le front. */
export function installeApi({ echec = false, votes = VOTES } = {}) {
  const appels = []
  const mock = vi.fn(async (url) => {
    const adresse = String(url)
    appels.push(adresse)
    if (echec) throw new Error('back injoignable')

    if (adresse.startsWith('/api/musee')) return reponse(MUSEE)
    if (adresse.startsWith('/api/votes')) return reponse(votes)
    if (adresse.startsWith('/api/logs')) return reponse({ enregistre: true })
    if (adresse.startsWith('/api/salles/')) {
      const id = decodeURIComponent(adresse.split('/api/salles/')[1])
      const salle = MUSEE.salles.find((s) => s.id === id)
      if (!salle) return { ok: false, status: 404, json: async () => ({}) }
      return reponse({ ...salle, oeuvres: MUSEE.oeuvres.filter((o) => o.salle === id) })
    }
    if (adresse.startsWith('/api/oeuvres/')) {
      const id = decodeURIComponent(adresse.split('/api/oeuvres/')[1])
      const oeuvre = MUSEE.oeuvres.find((o) => o.id === id)
      if (!oeuvre) return { ok: false, status: 404, json: async () => ({}) }
      return reponse(oeuvre)
    }
    return reponse({})
  })
  globalThis.fetch = mock
  window.fetch = mock
  return { mock, appels }
}

function reponse(donnees) {
  return { ok: true, status: 200, json: async () => donnees }
}

/** Monte l'application sur une route et attend la fin des effets. */
export async function ouvre(route = '/') {
  const conteneur = document.createElement('div')
  document.body.append(conteneur)
  const racine = createRoot(conteneur)

  await act(async () => {
    racine.render(
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>,
    )
  })

  return {
    conteneur,
    texte: () => conteneur.textContent ?? '',
    html: () => conteneur.innerHTML,
    cherche: (selecteur) => conteneur.querySelector(selecteur),
    tous: (selecteur) => [...conteneur.querySelectorAll(selecteur)],
    clique: async (element) => { await act(async () => { element.click() }) },
    demonte: async () => { await act(async () => { racine.unmount() }); conteneur.remove() },
  }
}
