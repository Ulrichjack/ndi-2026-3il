/**
 * Remontee des erreurs du navigateur vers POST /api/logs.
 *
 * Capture trois choses : les erreurs JavaScript non rattrapees, les
 * promesses rejetees sans gestionnaire, et les appels reseau en echec.
 * Chaque envoi est volontairement silencieux : un probleme de
 * journalisation ne doit jamais degrader la visite du musee.
 *
 * Importer une seule fois, au demarrage : `import './lib/logger.js'`
 */

const ROUTE = '/api/logs'

// Garde-fous : une boucle de rendu en erreur pourrait sinon inonder le back.
const MAX_PAR_SESSION = 25
const dejaEnvoyees = new Set()
let envoyees = 0

function signale({ message, composant = 'front', route, trace, statut, niveau = 'erreur' }) {
  if (!message || envoyees >= MAX_PAR_SESSION) return

  // Une meme erreur repetee a chaque rendu n'est envoyee qu'une fois.
  const empreinte = `${composant}|${message}|${statut ?? ''}`
  if (dejaEnvoyees.has(empreinte)) return
  dejaEnvoyees.add(empreinte)
  envoyees += 1

  const corps = JSON.stringify({
    message: String(message).slice(0, 2000),
    composant,
    niveau,
    route: route ?? window.location.pathname,
    trace: trace ? String(trace).slice(0, 20000) : undefined,
    statut,
  })

  // sendBeacon survit a la fermeture de l'onglet ; fetch sert de repli.
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(ROUTE, new Blob([corps], { type: 'application/json' }))
      return
    }
  } catch {
    // On passe au repli ci-dessous.
  }

  fetch(ROUTE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: corps,
    keepalive: true,
  }).catch(() => {
    // Silence volontaire : signaler l'echec d'un signalement bouclerait.
  })
}

// 1. Erreurs JavaScript non rattrapees
window.addEventListener('error', (evenement) => {
  // Les erreurs de chargement d'image ou de script n'ont pas d'objet Error.
  if (!evenement.error && evenement.target !== window) {
    const source = evenement.target?.src || evenement.target?.href
    if (source) {
      signale({
        message: `Ressource introuvable : ${source}`,
        composant: 'front.ressource',
        niveau: 'alerte',
      })
    }
    return
  }
  signale({
    message: evenement.message || String(evenement.error),
    composant: 'front.javascript',
    trace: evenement.error?.stack,
  })
}, true)

// 2. Promesses rejetees sans gestionnaire
window.addEventListener('unhandledrejection', (evenement) => {
  const raison = evenement.reason
  signale({
    message: raison?.message ? `Promesse rejetee : ${raison.message}` : `Promesse rejetee : ${raison}`,
    composant: 'front.promesse',
    trace: raison?.stack,
  })
})

// 3. Appels reseau en echec
const fetchOriginal = window.fetch.bind(window)
window.fetch = async (ressource, options) => {
  const url = typeof ressource === 'string' ? ressource : ressource?.url ?? ''
  try {
    const reponse = await fetchOriginal(ressource, options)
    // On ne signale pas les echecs de la route de journalisation elle-meme.
    if (!reponse.ok && !url.includes(ROUTE)) {
      signale({
        message: `HTTP ${reponse.status} sur ${url}`,
        composant: 'front.reseau',
        statut: reponse.status,
        niveau: reponse.status >= 500 ? 'erreur' : 'alerte',
      })
    }
    return reponse
  } catch (erreur) {
    if (!url.includes(ROUTE)) {
      signale({
        message: `Appel reseau impossible vers ${url} : ${erreur.message}`,
        composant: 'front.reseau',
        trace: erreur.stack,
      })
    }
    throw erreur
  }
}

export { signale }
