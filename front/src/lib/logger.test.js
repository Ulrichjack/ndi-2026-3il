import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Le logger s'installe a l'import : on recharge le module a chaque test
 *  pour repartir d'un compteur et d'un cache d'empreintes vierges.
 *
 *  Le module remplace window.fetch par son propre enrobage, qui appelle
 *  l'original. On garde donc une reference au mock avant l'import, sinon
 *  on inspecterait l'enrobage au lieu du mock. */
async function installeLogger() {
  vi.resetModules()
  const envoi = vi.fn().mockResolvedValue({ ok: true, status: 200 })
  globalThis.fetch = envoi
  window.fetch = envoi
  const module = await import('./logger.js')
  return { ...module, envoi }
}

function signalements(envoi) {
  return envoi.mock.calls.filter(([url]) => String(url) === '/api/logs')
}

describe('remontee des erreurs du navigateur', () => {
  let fetchOriginal

  beforeEach(() => {
    fetchOriginal = globalThis.fetch
    delete navigator.sendBeacon
  })

  afterEach(() => {
    globalThis.fetch = fetchOriginal
    vi.restoreAllMocks()
  })

  it('envoie un signalement sur POST /api/logs', async () => {
    const { signale, envoi } = await installeLogger()

    signale({ message: 'TypeError: x est indefini', composant: 'front.test' })

    const [url, options] = signalements(envoi).at(-1)
    expect(url).toBe('/api/logs')
    expect(options.method).toBe('POST')
    const corps = JSON.parse(options.body)
    expect(corps.message).toContain('TypeError')
    expect(corps.composant).toBe('front.test')
  })

  it('ignore un signalement sans message', async () => {
    const { signale, envoi } = await installeLogger()
    const avant = signalements(envoi).length

    signale({ message: '' })

    expect(signalements(envoi).length).toBe(avant)
  })

  it('n envoie qu une fois une erreur identique', async () => {
    const { signale, envoi } = await installeLogger()

    signale({ message: 'meme erreur', composant: 'front.test' })
    signale({ message: 'meme erreur', composant: 'front.test' })
    signale({ message: 'meme erreur', composant: 'front.test' })

    expect(signalements(envoi).length).toBe(1)
  })

  it('plafonne le nombre d envois par session', async () => {
    const { signale, envoi } = await installeLogger()

    for (let i = 0; i < 40; i += 1) {
      signale({ message: `erreur numero ${i}`, composant: 'front.test' })
    }

    expect(signalements(envoi).length).toBeLessThanOrEqual(25)
  })

  it('prefere sendBeacon quand il existe', async () => {
    navigator.sendBeacon = vi.fn().mockReturnValue(true)
    const { signale, envoi } = await installeLogger()

    signale({ message: 'via beacon', composant: 'front.test' })

    expect(navigator.sendBeacon).toHaveBeenCalled()
    expect(signalements(envoi).length).toBe(0)
  })

  it('retombe sur fetch si sendBeacon echoue', async () => {
    navigator.sendBeacon = vi.fn(() => { throw new Error('refuse') })
    const { signale, envoi } = await installeLogger()

    signale({ message: 'repli fetch', composant: 'front.test' })

    expect(signalements(envoi).length).toBe(1)
  })

  it('capture une erreur JavaScript non rattrapee', async () => {
    const { envoi } = await installeLogger()

    // ErrorEvent plutot qu'un Event enrichi : la propriete error n'est
    // pas assignable sur un Event ordinaire.
    window.dispatchEvent(
      new ErrorEvent('error', { error: new Error('plantage'), message: 'plantage' }),
    )

    // Chaque rechargement du module ajoute un ecouteur sur window sans
    // retirer le precedent : plusieurs instances repondent a l'evenement.
    // On verifie donc qu'au moins un signalement est parti, et son contenu.
    const appels = signalements(envoi)
    expect(appels.length).toBeGreaterThanOrEqual(1)
    expect(JSON.parse(appels[0][1].body).composant).toBe('front.javascript')
    expect(JSON.parse(appels[0][1].body).message).toContain('plantage')
  })

  it('capture une promesse rejetee sans gestionnaire', async () => {
    const { envoi } = await installeLogger()

    window.dispatchEvent(
      Object.assign(new Event('unhandledrejection'), { reason: new Error('oubliee') }),
    )

    const corps = JSON.parse(signalements(envoi).at(-1)[1].body)
    expect(corps.composant).toBe('front.promesse')
    expect(corps.message).toContain('oubliee')
  })

  it('capture une promesse rejetee sans objet Error', async () => {
    const { envoi } = await installeLogger()

    window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: 'texte brut' }))

    const corps = JSON.parse(signalements(envoi).at(-1)[1].body)
    expect(corps.message).toContain('texte brut')
  })

  it('signale une ressource introuvable', async () => {
    const { envoi } = await installeLogger()

    const image = document.createElement('img')
    image.src = 'https://exemple.test/absente.webp'
    const evenement = new Event('error')
    Object.defineProperty(evenement, 'target', { value: image })
    window.dispatchEvent(evenement)

    const corps = JSON.parse(signalements(envoi).at(-1)[1].body)
    expect(corps.composant).toBe('front.ressource')
    expect(corps.niveau).toBe('alerte')
  })

  it('signale un appel reseau en echec', async () => {
    const { envoi } = await installeLogger()
    envoi.mockImplementation(async (url) => {
      if (String(url).includes('/api/logs')) return { ok: true, status: 200 }
      return { ok: false, status: 503 }
    })

    await window.fetch('/api/salles')

    const appels = signalements(envoi)
    expect(appels.length).toBe(1)
    expect(JSON.parse(appels[0][1].body).statut).toBe(503)
  })

  it('ne signale pas l echec de la route de journalisation elle-meme', async () => {
    const { envoi } = await installeLogger()
    envoi.mockResolvedValue({ ok: false, status: 500 })

    await window.fetch('/api/logs', { method: 'POST' })

    expect(envoi.mock.calls.length).toBe(1)
  })
})
