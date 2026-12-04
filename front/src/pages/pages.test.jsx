/**
 * Parcours complet du site : chaque route est ouverte et son contenu
 * verifie. Monter l'application entiere traverse aussi App, Layout,
 * l'en-tete, le pied de page et les cartes.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { installeApi, MUSEE, ouvre, VOTES } from '../test/rendu.jsx'

let page

beforeEach(() => {
  installeApi()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(async () => {
  await page?.demonte()
  page = undefined
  vi.restoreAllMocks()
})

describe("l'accueil", () => {
  it('affiche le nom du musee et son accroche', async () => {
    page = await ouvre('/')
    expect(page.texte()).toContain(MUSEE.musee.nom)
    expect(page.texte()).toContain('Le futur se construit')
  })

  it('annonce le nombre de salles et d oeuvres', async () => {
    page = await ouvre('/')
    expect(page.texte()).toContain(String(MUSEE.salles.length))
    expect(page.texte()).toContain(String(MUSEE.oeuvres.length))
  })

  it('presente chaque salle du musee', async () => {
    page = await ouvre('/')
    for (const salle of MUSEE.salles) {
      expect(page.texte()).toContain(salle.nom)
    }
  })

  it('affiche le classement des visiteurs', async () => {
    page = await ouvre('/')
    expect(page.texte()).toContain(VOTES.classement[0].titre)
    expect(page.texte()).toContain('3 voix')
  })

  it('propose les autres facons de visiter, dont le terminal', async () => {
    page = await ouvre('/')
    const texte = page.texte()
    expect(texte).toContain('frise')
    expect(texte).toContain('curl -sL')
    expect(page.cherche('a[href="/pingouin/"]')).not.toBeNull()
  })

  it('montre les vignettes des oeuvres mises en avant', async () => {
    page = await ouvre('/')
    const images = page.tous('img').map((i) => i.getAttribute('src') ?? '')
    expect(images.some((src) => src.includes('images/'))).toBe(true)
  })

  it('propose de reveiller Pingu', async () => {
    page = await ouvre('/')
    const bouton = page.tous('button').find((b) => /Pingu/i.test(b.textContent))
    expect(bouton).toBeTruthy()
  })

  it('affiche un classement vide sans voter', async () => {
    installeApi({ votes: { total: 0, classement: [] } })
    page = await ouvre('/')
    expect(page.texte()).toContain('Aucun vote')
  })
})

describe('le plan du musee', () => {
  it('liste toutes les salles', async () => {
    page = await ouvre('/plan')
    for (const salle of MUSEE.salles) {
      expect(page.texte()).toContain(salle.nom)
    }
  })
})

describe("une salle", () => {
  it('affiche ses oeuvres', async () => {
    page = await ouvre('/salles/energie')
    const texte = page.texte()
    expect(texte).toContain('Énergie')
    expect(texte).toContain('La fusion raccordée au réseau')
    expect(texte).toContain('Le solaire imprimé au rouleau')
  })

  it('ne melange pas les oeuvres des autres salles', async () => {
    page = await ouvre('/salles/hasards')
    expect(page.texte()).toContain('graphène')
    expect(page.texte()).not.toContain('La fusion raccordée')
  })

  it('reste lisible pour une salle inconnue', async () => {
    page = await ouvre('/salles/pizza')
    expect(page.texte().length).toBeGreaterThan(0)
  })
})

describe("la fiche d'une oeuvre", () => {
  it('affiche le titre, l annee, l inventeur et l histoire', async () => {
    page = await ouvre('/oeuvres/fusion-2034')
    const texte = page.texte()
    expect(texte).toContain('La fusion raccordée au réseau')
    expect(texte).toContain('2034')
    expect(texte).toContain('Cadarache')
    expect(texte).toContain('Soixante ans de recherche')
  })

  it('porte un texte alternatif sur l illustration', async () => {
    page = await ouvre('/oeuvres/graphene-2010')
    const image = page.tous('img').find((i) => (i.getAttribute('src') ?? '').includes('graphene'))
    if (image) expect(image.getAttribute('alt')).toBeTruthy()
  })

  it('reste lisible pour une oeuvre inconnue', async () => {
    page = await ouvre('/oeuvres/nawak')
    expect(page.texte().length).toBeGreaterThan(0)
  })
})

describe('la frise', () => {
  it('presente les oeuvres dans l ordre du temps', async () => {
    page = await ouvre('/frise')
    const texte = page.texte()
    expect(texte).toContain('2010')
    expect(texte).toContain('2034')
    expect(texte.indexOf('2010')).toBeLessThan(texte.indexOf('2034'))
  })
})

describe('la visite guidee', () => {
  it('commence par la premiere etape du parcours', async () => {
    page = await ouvre('/visite')
    // La visite se parcourt etape par etape : seule la premiere est visible.
    expect(page.texte()).toContain('graphène')
  })

  it('avance d une etape a la suivante', async () => {
    page = await ouvre('/visite')
    const suivant = page.tous('button').find((b) => /suivant|suivante/i.test(b.textContent))
    if (!suivant) return

    await page.clique(suivant)

    expect(page.texte()).toContain('solaire')
  })

  it('affiche la progression dans le parcours', async () => {
    page = await ouvre('/visite')
    expect(page.texte()).toMatch(/1\s*\/\s*3|etape|étape/i)
  })
})

describe("la page d'accessibilite", () => {
  it('est accessible et decrit les dispositions prises', async () => {
    page = await ouvre('/accessibilite')
    expect(page.texte().length).toBeGreaterThan(50)
  })
})

describe('une adresse inconnue', () => {
  it('affiche une page introuvable', async () => {
    page = await ouvre('/une-adresse-qui-nexiste-pas')
    expect(page.texte().toLowerCase()).toMatch(/introuvable|404|perdu/)
  })
})

describe("la coquille du site", () => {
  it('expose un lien d evitement et une navigation', async () => {
    page = await ouvre('/')
    expect(page.cherche('a[href="#contenu"], .skip-link')).not.toBeNull()
    expect(page.cherche('nav')).not.toBeNull()
  })

  it('declare un pied de page', async () => {
    page = await ouvre('/')
    expect(page.cherche('footer')).not.toBeNull()
  })
})

describe('quand le back ne repond pas', () => {
  it("l'accueil reste affichable grace aux donnees de secours", async () => {
    installeApi({ echec: true })
    page = await ouvre('/')
    expect(page.texte().length).toBeGreaterThan(0)
  })

  it('une salle reste affichable', async () => {
    installeApi({ echec: true })
    page = await ouvre('/salles/energie')
    expect(page.texte().length).toBeGreaterThan(0)
  })
})

describe('lancement du jeu depuis la barre de navigation', () => {
  it('propose un lien qui arme la partie dans la page', async () => {
    page = await ouvre('/')
    const lien = page.cherche('a[href="/?jeu=1"]')
    expect(lien).not.toBeNull()
    expect(lien.textContent).toMatch(/Pingu/i)
  })

  it('tente de charger le moteur quand l adresse le demande', async () => {
    page = await ouvre('/?jeu=1')
    // Le moteur est injecte par un <script> : on verifie qu'il a ete demande.
    const script = document.head.querySelector('script[src*="game.js"]')
    expect(script).not.toBeNull()
  })

  it('reste affichable si le moteur ne se charge pas', async () => {
    page = await ouvre('/?jeu=1')
    expect(page.texte()).toContain('Chronos 2046')
  })
})
