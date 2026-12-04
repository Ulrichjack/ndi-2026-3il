import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

async function chargeModuleNeuf() {
  vi.resetModules()
  return (await import('./pingouin.js')).chargerPingouin
}

describe('chargement du moteur du jeu', () => {
  beforeEach(() => {
    delete window.monterJeuPingouin
    document.head.innerHTML = ''
  })

  afterEach(() => {
    delete window.monterJeuPingouin
  })

  it('renvoie directement le moteur deja present', async () => {
    const moteur = () => {}
    window.monterJeuPingouin = moteur
    const chargerPingouin = await chargeModuleNeuf()

    await expect(chargerPingouin()).resolves.toBe(moteur)
    expect(document.head.querySelector('script')).toBeNull()
  })

  it('injecte le script puis resout avec le moteur', async () => {
    const chargerPingouin = await chargeModuleNeuf()
    const promesse = chargerPingouin()

    const script = document.head.querySelector('script')
    expect(script.src).toContain('/pingouin/game.js')

    const moteur = () => {}
    window.monterJeuPingouin = moteur
    script.onload()

    await expect(promesse).resolves.toBe(moteur)
  })

  it('echoue si le script se charge sans exposer le moteur', async () => {
    const chargerPingouin = await chargeModuleNeuf()
    const promesse = chargerPingouin()

    document.head.querySelector('script').onload()

    await expect(promesse).rejects.toThrow('Chargement du jeu impossible')
  })

  it('echoue si le script ne se charge pas', async () => {
    const chargerPingouin = await chargeModuleNeuf()
    const promesse = chargerPingouin()

    document.head.querySelector('script').onerror()

    await expect(promesse).rejects.toThrow('Chargement du jeu impossible')
  })

  it('permet un nouvel essai apres un echec', async () => {
    const chargerPingouin = await chargeModuleNeuf()
    const premier = chargerPingouin()
    document.head.querySelector('script').onerror()
    await expect(premier).rejects.toThrow()

    document.head.innerHTML = ''
    const second = chargerPingouin()
    expect(document.head.querySelector('script')).not.toBeNull()

    const moteur = () => {}
    window.monterJeuPingouin = moteur
    document.head.querySelector('script').onload()
    await expect(second).resolves.toBe(moteur)
  })
})
