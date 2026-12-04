import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMusee } from '../lib/api'
import '../styles/frise.css'

const premiereAnnee = 2006
const derniereAnnee = 2046

function CatalogueFrise({ salles, oeuvres }) {
  const [salleActive, setSalleActive] = useState(null)
  const sallesParId = new Map(salles.map((salle) => [salle.id, salle]))
  const oeuvresVisibles = oeuvres
    .filter(({ annee, salle }) => (
      annee >= premiereAnnee && annee <= derniereAnnee &&
      (salleActive === null || salle === salleActive)
    ))
    .sort((a, b) => a.annee - b.annee)
  const decennies = new Map()

  for (const oeuvre of oeuvresVisibles) {
    const decennie = Math.floor(oeuvre.annee / 10) * 10
    if (!decennies.has(decennie)) {
      decennies.set(decennie, [])
    }
    decennies.get(decennie).push(oeuvre)
  }

  const nombreOeuvres = oeuvresVisibles.length

  return (
    <>
      <div className="frise-filtres" role="group" aria-label="Filtrer par salle">
        <button
          type="button"
          aria-pressed={salleActive === null}
          onClick={() => setSalleActive(null)}
        >
          Toutes les salles
        </button>
        {salles.map(({ id, nom }) => (
          <button
            key={id}
            type="button"
            aria-pressed={salleActive === id}
            onClick={() => setSalleActive(id)}
          >
            {nom}
          </button>
        ))}
      </div>

      <p className="frise-resultats" role="status">
        {nombreOeuvres === 0
          ? 'Aucune œuvre à afficher.'
          : `${nombreOeuvres} ${nombreOeuvres === 1 ? 'œuvre' : 'œuvres'}`}
      </p>

      {[...decennies].map(([decennie, oeuvresDecennie]) => (
        <section className="frise-decennie" key={decennie}>
          <h2>Années {decennie}</h2>
          <ol className="frise-oeuvres" role="list">
            {oeuvresDecennie.map(({ id, annee, salle, titre, resume }) => (
              <li key={id}>
                <time dateTime={String(annee)}>{annee}</time>
                <h3>
                  <Link to={`/oeuvres/${encodeURIComponent(id)}`}>{titre}</Link>
                </h3>
                <p className="frise-salle">{sallesParId.get(salle)?.nom}</p>
                {resume && <p>{resume}</p>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  )
}

export default function Frise() {
  const [musee, setMusee] = useState(null)
  const [erreur, setErreur] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function chargerMusee() {
      try {
        const donnees = await getMusee({ signal: controller.signal, demo: false })
        if (!Array.isArray(donnees?.salles) || !Array.isArray(donnees?.oeuvres)) {
          throw new Error('Les données du musée sont invalides.')
        }

        if (!controller.signal.aborted) {
          setMusee(donnees)
        }
      } catch {
        if (!controller.signal.aborted) {
          setErreur(true)
        }
      }
    }

    // La fonction traite ses propres erreurs ; le catch final evite
    // une promesse rejetee sans gestionnaire si l'appel est interrompu.
    chargerMusee().catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <section className="frise" aria-labelledby="titre-frise">
      <header className="frise-entete">
        <h1 id="titre-frise">Frise chronologique</h1>
        <p>Les œuvres du musée de {premiereAnnee} à {derniereAnnee}</p>
      </header>

      {!musee && !erreur && <p role="status">Chargement des œuvres…</p>}
      {erreur && <p role="alert">Impossible de charger la frise. Réessayez plus tard.</p>}
      {musee && <CatalogueFrise salles={musee.salles} oeuvres={musee.oeuvres} />}
    </section>
  )
}
