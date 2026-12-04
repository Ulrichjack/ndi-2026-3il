import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getMusee, getOeuvre, getSalle, getVotes } from './api.js'

function reponseOk(donnees) {
  return { ok: true, status: 200, json: async () => donnees }
}

describe('client API', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('getMusee', () => {
    it('renvoie les donnees du back quand il repond', async () => {
      const attendu = { musee: { nom: 'Chronos 2046' }, salles: [], oeuvres: [], parcours: [] }
      globalThis.fetch = vi.fn().mockResolvedValue(reponseOk(attendu))

      const recu = await getMusee()

      expect(globalThis.fetch).toHaveBeenCalledWith('/api/musee', { signal: undefined })
      expect(recu).toEqual(attendu)
    })

    it('retombe sur les donnees de demonstration si le back est muet', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      const recu = await getMusee()

      expect(recu.musee.nom).toBeTruthy()
      expect(recu.salles.length).toBeGreaterThan(0)
      expect(console.warn).toHaveBeenCalled()
    })

    it('retombe aussi sur la demonstration sur une reponse en erreur', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) })

      const recu = await getMusee()

      expect(recu.salles.length).toBeGreaterThan(0)
    })

    it('propage l erreur quand la demonstration est refusee', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      await expect(getMusee({ demo: false })).rejects.toThrow('injoignable')
    })

    it('propage l erreur quand la requete a ete annulee', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('abandon'))
      const signal = { aborted: true }

      await expect(getMusee({ signal })).rejects.toThrow('abandon')
    })
  })

  describe('getSalle', () => {
    it('renvoie la salle du back', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(reponseOk({ id: 'energie', oeuvres: [] }))

      expect(await getSalle('energie')).toEqual({ id: 'energie', oeuvres: [] })
    })

    it('reconstruit la salle depuis la demonstration si le back est muet', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      const salle = await getSalle('energie')

      expect(salle.id).toBe('energie')
      expect(Array.isArray(salle.oeuvres)).toBe(true)
    })

    it('leve une erreur pour une salle absente de la demonstration', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      await expect(getSalle('pizza')).rejects.toThrow('Salle introuvable')
    })

    it('encode l identifiant dans l URL', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(reponseOk({}))

      await getSalle('a b/c')

      expect(globalThis.fetch).toHaveBeenCalledWith('/api/salles/a%20b%2Fc', { signal: undefined })
    })
  })

  describe('getOeuvre', () => {
    it('renvoie l oeuvre du back', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue(reponseOk({ id: 'fusion-2034' }))

      expect(await getOeuvre('fusion-2034')).toEqual({ id: 'fusion-2034' })
    })

    it('retombe sur la demonstration si le back est muet', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      await expect(getOeuvre('introuvable-xyz')).rejects.toThrow('introuvable')
    })
  })

  describe('getVotes', () => {
    it('renvoie le classement du back', async () => {
      const attendu = { total: 3, classement: [{ oeuvre: 'fusion-2034', voix: 3 }] }
      globalThis.fetch = vi.fn().mockResolvedValue(reponseOk(attendu))

      expect(await getVotes()).toEqual(attendu)
    })

    it('renvoie un classement vide plutot que d echouer', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('injoignable'))

      expect(await getVotes()).toEqual({ total: 0, classement: [] })
    })

    it('renvoie un classement vide sur une reponse en erreur', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503 })

      expect(await getVotes()).toEqual({ total: 0, classement: [] })
    })
  })
})
