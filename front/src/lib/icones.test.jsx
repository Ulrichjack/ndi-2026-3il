import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ICONES, IconeSalle } from './icones.js'

describe('IconeSalle', () => {
  it('rend une icone SVG pour une salle connue', () => {
    const html = renderToStaticMarkup(<IconeSalle salle={{ id: 'energie', emoji: '⚡' }} />)
    expect(html).toContain('<svg')
    expect(html).toContain('aria-hidden="true"')
  })

  it('retombe sur l emoji du JSON pour une salle inconnue', () => {
    const html = renderToStaticMarkup(<IconeSalle salle={{ id: 'inconnue', emoji: '🌟' }} />)
    expect(html).toContain('🌟')
    expect(html).not.toContain('<svg')
  })

  it('ne rend rien sans salle', () => {
    expect(renderToStaticMarkup(<IconeSalle salle={null} />)).toBe('')
  })

  it('couvre les cinq salles du musee', () => {
    for (const id of ['energie', 'sante', 'espace', 'quotidien', 'hasards']) {
      expect(ICONES[id]).toBeTruthy()
      expect(renderToStaticMarkup(<IconeSalle salle={{ id }} size={24} />)).toContain('<svg')
    }
  })
})
