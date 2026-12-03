import { useCallback, useEffect, useRef, useState } from 'react'
import '../styles/visite.css'

function ParcoursGuide({ parcours }) {
  const [position, setPosition] = useState(0)
  const contenu = useRef(null)
  const titre = useRef(null)
  const positionPrecedente = useRef(0)
  const total = parcours.length
  const terminee = position === total
  const progression = Math.min(position + 1, total)
  const oeuvre = parcours[position]

  const deplacer = useCallback((direction) => {
    setPosition((courante) => Math.min(total, Math.max(0, courante + direction)))
  }, [total])

  useEffect(() => {
    function gererFleche(event) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return
      }
      if (event.target !== document.body && !contenu.current?.contains(event.target)) {
        return
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        deplacer(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }

    window.addEventListener('keydown', gererFleche)
    return () => window.removeEventListener('keydown', gererFleche)
  }, [deplacer])

  useEffect(() => {
    if (position !== positionPrecedente.current) {
      positionPrecedente.current = position
      titre.current?.focus()
    }
  }, [position])

  return (
    <div ref={contenu}>
      <div className="visite-progression">
        <progress
          value={progression}
          max={total}
          aria-label="Progression de la visite"
          aria-valuetext={`${progression} sur ${total}`}
        />
        <span aria-hidden="true">{progression} / {total}</span>
      </div>

      {terminee ? (
        <section className="visite-etape">
          <h2 tabIndex={-1} ref={titre}>Visite terminée</h2>
          <p>Merci d’avoir visité le musée !</p>
          <a className="visite-lien" href="/pingouin">Découvrir la Salle des jeux</a>
        </section>
      ) : (
        <article className="visite-etape">
          <h2 tabIndex={-1} ref={titre}>{oeuvre.titre}</h2>
          <p className="visite-details">
            <time dateTime={String(oeuvre.annee)}>{oeuvre.annee}</time>
            {oeuvre.inventeur && ` · ${oeuvre.inventeur}`}
          </p>
          {oeuvre.image && (
            <img
              key={oeuvre.image}
              className="visite-image"
              src={`${import.meta.env.BASE_URL}images/${encodeURIComponent(oeuvre.image)}`}
              alt={oeuvre.alt ?? ''}
              onError={(event) => { event.currentTarget.hidden = true }}
            />
          )}
          <p>{oeuvre.histoire || oeuvre.resume}</p>
        </article>
      )}

      <nav className="visite-commandes" aria-label="Étapes de la visite">
        <button type="button" aria-keyshortcuts="ArrowLeft" disabled={position === 0} onClick={() => deplacer(-1)}>
          Précédent
        </button>
        {!terminee && (
          <button type="button" aria-keyshortcuts="ArrowRight" onClick={() => deplacer(1)}>
            {position === total - 1 ? 'Terminer la visite' : 'Suivant'}
          </button>
        )}
      </nav>
    </div>
  )
}

export default function Visite() {
  const [parcours, setParcours] = useState(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function chargerParcours() {
      try {
        const reponse = await fetch('/api/musee', { signal: controller.signal })
        if (!reponse.ok) {
          throw new Error('Le musée est indisponible.')
        }

        const donnees = await reponse.json()
        if (!Array.isArray(donnees?.parcours) || !Array.isArray(donnees?.oeuvres)) {
          throw new Error('Les données du musée sont invalides.')
        }

        const oeuvresParId = new Map(donnees.oeuvres.map((oeuvre) => [oeuvre.id, oeuvre]))
        if (!controller.signal.aborted) {
          setParcours(donnees.parcours.map((id) => oeuvresParId.get(id)).filter(Boolean))
        }
      } catch {
        if (!controller.signal.aborted) {
          setErreur(true)
        }
      }
    }

    chargerParcours()
    return () => controller.abort()
  }, [])

  return (
    <main className="visite" lang="fr">
      <h1>Visite guidée</h1>

      {!parcours && !erreur && <p role="status">Chargement de la visite…</p>}
      {erreur && <p role="alert">Impossible de charger la visite. Réessayez plus tard.</p>}
      {parcours?.length === 0 && <p role="status">La visite guidée est en préparation.</p>}
      {parcours?.length > 0 && <ParcoursGuide parcours={parcours} />}
    </main>
  )
}
