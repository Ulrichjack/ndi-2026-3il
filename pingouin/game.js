(() => {
  const jeu = document.querySelector('[data-jeu-pingouin]')
  if (!jeu) return

  const niveau = jeu.querySelector('[data-niveau]')
  const pingu = niveau?.querySelector('[data-pingu]')
  const depart = niveau?.querySelector('[data-depart]')
  if (!pingu || !depart || !niveau.querySelector('[data-sortie]')) {
    console.warn('Le niveau de Pingu doit contenir un joueur, un départ et une sortie.')
    return
  }

  const scoreAffiche = jeu.querySelector('[data-score]')
  const tempsAffiche = jeu.querySelector('[data-temps]')
  const fin = jeu.querySelector('[data-fin]')
  const scoreFinal = fin?.querySelector('[data-score-final]')
  const tempsFinal = fin?.querySelector('[data-temps-final]')
  const elements = [...niveau.querySelectorAll(
    '[data-plateforme], [data-mur], [data-trampoline], button[data-interrupteur], [data-objet], [data-danger], [data-sortie]',
  )]
  const interrupteurs = elements.filter((element) => element.matches('button[data-interrupteur]'))
  const commandesTactiles = jeu.querySelectorAll('button[data-commande]')
  const touches = new Map([
    ['ArrowLeft', 'gauche'], ['ArrowRight', 'droite'], ['ArrowUp', 'saut'], ['Space', 'saut'],
  ])

  const pas = 1 / 120
  const vitesse = 240
  const gravite = 1450
  const impulsionSaut = 510
  const margeContact = 0.01
  const joueur = { x: 0, y: 0, largeur: 0, hauteur: 0, vitesseY: 0, auSol: false }
  const commandes = new Map()
  const ouverts = new Set()
  const ramasses = new Set()
  let geometrie
  let aMesurer = true
  let sautEnAttente = 0
  let score = 0
  let debut = null
  let gagne = false
  let tempsPrecedent = null
  let reste = 0

  function borner(valeur, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, valeur))
  }

  function mesureNecessaire() {
    aMesurer = true
  }

  function mesurer() {
    const cadre = niveau.getBoundingClientRect()
    const origineX = cadre.left + niveau.clientLeft - niveau.scrollLeft
    const origineY = cadre.top + niveau.clientTop - niveau.scrollTop

    function mesurerElement(element) {
      const { left, top, width, height } = element.getBoundingClientRect()
      const x = left - origineX
      const y = top - origineY
      return { element, x, y, largeur: width, hauteur: height }
    }

    const rectangles = elements
      .filter((element) => !ouverts.has(element) && !ramasses.has(element))
      .map(mesurerElement)
      .filter(({ largeur, hauteur }) => largeur > 0 && hauteur > 0)
    geometrie = {
      depart: mesurerElement(depart),
      murs: rectangles.filter(({ element }) => element.hasAttribute('data-mur')),
      surfaces: rectangles.filter(({ element }) => element.matches(
        '[data-plateforme], [data-mur], [data-trampoline], button[data-interrupteur]',
      )),
      objets: rectangles.filter(({ element }) => element.hasAttribute('data-objet')),
      dangers: rectangles.filter(({ element }) => element.hasAttribute('data-danger')),
      sorties: rectangles.filter(({ element }) => element.hasAttribute('data-sortie')),
      largeur: niveau.clientWidth,
      hauteur: niveau.clientHeight,
    }
    joueur.largeur = pingu.offsetWidth
    joueur.hauteur = pingu.offsetHeight
    joueur.x = borner(joueur.x, 0, geometrie.largeur - joueur.largeur)
    aMesurer = false
  }

  function chevaucheHorizontalement(rectangle) {
    return joueur.x + joueur.largeur > rectangle.x + margeContact &&
      joueur.x < rectangle.x + rectangle.largeur - margeContact
  }

  function chevaucheVerticalement(rectangle) {
    return joueur.y + joueur.hauteur > rectangle.y + margeContact &&
      joueur.y < rectangle.y + rectangle.hauteur - margeContact
  }

  function touche(rectangle) {
    return chevaucheHorizontalement(rectangle) && chevaucheVerticalement(rectangle)
  }

  function retournerAuDepart() {
    joueur.x = borner(geometrie.depart.x, 0, geometrie.largeur - joueur.largeur)
    joueur.y = geometrie.depart.y - joueur.hauteur
    joueur.vitesseY = 0
    joueur.auSol = false
    sautEnAttente = 0
  }

  function deplacerHorizontalement(distance) {
    let mouvement = distance
    for (const mur of geometrie.murs) {
      if (!chevaucheVerticalement(mur)) continue

      const bordDroit = joueur.x + joueur.largeur
      const bordDroitMur = mur.x + mur.largeur
      if (distance > 0 && bordDroit <= mur.x + margeContact) {
        mouvement = Math.min(mouvement, Math.max(0, mur.x - bordDroit))
      } else if (distance < 0 && joueur.x >= bordDroitMur - margeContact) {
        mouvement = Math.max(mouvement, Math.min(0, bordDroitMur - joueur.x))
      }
    }

    joueur.x = borner(joueur.x + mouvement, 0, geometrie.largeur - joueur.largeur)
  }

  function puissanceTrampoline(element) {
    if (!(element instanceof HTMLInputElement) || element.type !== 'range') return 900

    const min = element.min === '' ? 0 : Number(element.min)
    const max = element.max === '' ? 100 : Number(element.max)
    const proportion = max > min ? borner((element.valueAsNumber - min) / (max - min), 0, 1) : 0
    return 650 + 400 * proportion
  }

  function deplacerVerticalement(distance) {
    let mouvement = distance
    let surfaceAuSol = null
    let touchePlafond = false

    for (const surface of geometrie.surfaces) {
      if (!chevaucheHorizontalement(surface)) continue

      if (distance > 0) {
        const ecart = surface.y - (joueur.y + joueur.hauteur)
        const surfaceActive = surface.element.matches('[data-trampoline], button[data-interrupteur]')
        const memeHauteur = surfaceAuSol && Math.abs(ecart - mouvement) <= margeContact
        if (ecart >= -margeContact && ecart <= mouvement && (!memeHauteur || surfaceActive)) {
          mouvement = Math.max(0, ecart)
          surfaceAuSol = surface.element
        }
      } else if (distance < 0 && surface.element.hasAttribute('data-mur')) {
        const ecart = surface.y + surface.hauteur - joueur.y
        if (ecart <= margeContact && ecart >= mouvement) {
          mouvement = Math.min(0, ecart)
          touchePlafond = true
        }
      }
    }

    joueur.y += mouvement
    joueur.auSol = surfaceAuSol !== null
    if (touchePlafond || joueur.auSol) joueur.vitesseY = 0

    if (surfaceAuSol?.matches('button[data-interrupteur]:not([aria-pressed="true"])')) {
      surfaceAuSol.click()
    }
    if (surfaceAuSol?.hasAttribute('data-trampoline')) {
      joueur.vitesseY = -puissanceTrampoline(surfaceAuSol)
      joueur.auSol = false
    }
  }

  function afficherScore() {
    if (scoreAffiche) scoreAffiche.textContent = String(score)
  }

  function afficherTemps(maintenant) {
    const secondes = debut === null ? 0 : Math.max(0, Math.floor((maintenant - debut) / 1000))
    const minutes = String(Math.floor(secondes / 60)).padStart(2, '0')
    const temps = `${minutes}:${String(secondes % 60).padStart(2, '0')}`
    if (tempsAffiche && tempsAffiche.textContent !== temps) tempsAffiche.textContent = temps
    return temps
  }

  function terminer(maintenant) {
    gagne = true
    jeu.dataset.etat = 'gagne'
    commandes.clear()
    const temps = afficherTemps(maintenant)
    if (scoreFinal) scoreFinal.textContent = String(score)
    if (tempsFinal) tempsFinal.textContent = temps
    if (fin) {
      fin.hidden = false
      fin.focus()
    }
  }

  function avancer(maintenant) {
    if (aMesurer) {
      mesurer()
      if (geometrie.murs.some(touche)) retournerAuDepart()
    }

    const actions = [...commandes.values()]
    const direction = Number(actions.includes('droite')) - Number(actions.includes('gauche'))
    if (sautEnAttente > 0 && joueur.auSol) {
      joueur.vitesseY = -impulsionSaut
      sautEnAttente = 0
    }
    sautEnAttente = Math.max(0, sautEnAttente - pas)

    deplacerHorizontalement(direction * vitesse * pas)
    joueur.vitesseY = Math.min(joueur.vitesseY + gravite * pas, 1200)
    deplacerVerticalement(joueur.vitesseY * pas)

    if (joueur.y > geometrie.hauteur + 48 || geometrie.dangers.some(touche)) {
      retournerAuDepart()
      return
    }

    for (const objet of geometrie.objets) {
      if (!touche(objet)) continue

      ramasses.add(objet.element)
      objet.element.setAttribute('data-ramasse', '')
      const points = Number(objet.element.dataset.objet)
      score += Number.isInteger(points) && points > 0 ? points : 1
      afficherScore()
      mesureNecessaire()
    }

    if (geometrie.sorties.some(touche)) terminer(maintenant)
  }

  function dessiner() {
    pingu.style.translate = `${joueur.x}px ${joueur.y}px`
  }

  function imageSuivante(maintenant) {
    const delta = tempsPrecedent === null ? 0 : Math.min((maintenant - tempsPrecedent) / 1000, 0.1)
    tempsPrecedent = maintenant
    reste += delta

    // Des pas courts gardent les collisions stables quand le rafraîchissement ralentit.
    while (reste >= pas && !gagne) {
      avancer(maintenant)
      reste -= pas
    }

    dessiner()
    afficherTemps(maintenant)
    if (!gagne) requestAnimationFrame(imageSuivante)
  }

  function demarrerCommande(source, action) {
    if (gagne || commandes.has(source)) return

    commandes.set(source, action)
    if (action === 'saut') sautEnAttente = 0.1
    if (debut === null) {
      debut = performance.now()
      jeu.dataset.etat = 'en-cours'
    }
  }

  niveau.addEventListener('keydown', (event) => {
    const action = touches.get(event.code)
    if (event.target !== niveau || !action || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    event.preventDefault()
    if (!event.repeat) demarrerCommande(event.code, action)
  })
  window.addEventListener('keyup', (event) => commandes.delete(event.code))
  niveau.addEventListener('blur', () => {
    for (const touche of touches.keys()) commandes.delete(touche)
    sautEnAttente = 0
  })
  window.addEventListener('blur', () => {
    commandes.clear()
    sautEnAttente = 0
  })
  niveau.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('a, button, input, select, textarea, [contenteditable]')) {
      niveau.focus({ preventScroll: true })
    }
  })

  for (const bouton of commandesTactiles) {
    bouton.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || gagne) return

      event.preventDefault()
      bouton.setPointerCapture(event.pointerId)
      demarrerCommande(event.pointerId, bouton.dataset.commande)
    })
    for (const evenement of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      bouton.addEventListener(evenement, (event) => commandes.delete(event.pointerId))
    }
  }

  for (const bouton of interrupteurs) {
    bouton.setAttribute('aria-pressed', 'false')
    bouton.addEventListener('click', () => {
      if (gagne || bouton.getAttribute('aria-pressed') === 'true') return

      bouton.setAttribute('aria-pressed', 'true')
      const porte = document.getElementById(bouton.dataset.interrupteur)
      if (porte && niveau.contains(porte) && porte.hasAttribute('data-mur')) {
        porte.setAttribute('data-ouvert', '')
        ouverts.add(porte)
        mesureNecessaire()
      }
    })
  }

  function preparerPartie() {
    for (const objet of ramasses) objet.removeAttribute('data-ramasse')
    for (const porte of ouverts) porte.removeAttribute('data-ouvert')
    for (const bouton of interrupteurs) bouton.setAttribute('aria-pressed', 'false')

    ramasses.clear()
    ouverts.clear()
    commandes.clear()
    gagne = false
    score = 0
    debut = null
    tempsPrecedent = null
    reste = 0
    jeu.dataset.etat = 'pret'
    if (fin) fin.hidden = true
    afficherScore()
    afficherTemps(0)
    mesurer()
    retournerAuDepart()
    dessiner()
    requestAnimationFrame(imageSuivante)
  }

  jeu.querySelector('[data-rejouer]')?.addEventListener('click', () => {
    if (!gagne) return

    preparerPartie()
    niveau.focus({ preventScroll: true })
  })
  window.addEventListener('resize', mesureNecessaire)
  window.addEventListener('scroll', mesureNecessaire, { capture: true, passive: true })
  const observateur = new ResizeObserver(mesureNecessaire)
  for (const element of [niveau, pingu, depart, ...elements]) observateur.observe(element)
  preparerPartie()
})()
