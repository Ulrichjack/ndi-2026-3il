window.monterJeuPingouin = function monterJeuPingouin(jeu, { integre = false } = {}) {
  if (!jeu) return;

  const lire = (selecteur) => jeu.querySelector(selecteur);
  const niveau = lire('[data-niveau]');
  const pingu = lire('[data-pingu]');
  const salles = [...jeu.querySelectorAll('[data-scene]')];
  if (!niveau || !pingu || !salles.length) return;

  const vie = new AbortController();
  const ecouter = (cible, evenement, traiter) => cible?.addEventListener(evenement, traiter, { signal: vie.signal });

  const etapes = [...jeu.querySelectorAll('.salles li')];
  const panneaux = [...jeu.querySelectorAll('[data-panneau]')];
  const boutons = [...jeu.querySelectorAll('[data-commande]')];
  const totalCartels = jeu.querySelectorAll('[data-objet]').length;
  const scoreAffiche = lire('[data-score]');
  const cartelsAffiches = lire('[data-cartels]');
  const tempsAffiche = lire('[data-temps]');
  const annonce = lire('[data-annonce]');
  const boutonPause = lire('[data-pause]');
  const boutonSon = lire('[data-son]');
  const commandes = new Map();
  const joueur = { x: 0, y: 0, largeur: 0, hauteur: 0, vx: 0, vy: 0, auSol: false, saut: false };
  const touches = new Map([
    ['arrowleft', 'gauche'], ['a', 'gauche'], ['q', 'gauche'],
    ['arrowright', 'droite'], ['d', 'droite'],
    ['arrowup', 'saut'], [' ', 'saut'], ['w', 'saut'], ['z', 'saut'],
  ]);
  const pas = 1 / 120;
  const marge = 0.01;
  const gravite = 1450;
  const recordCle = integre ? null : 'chronos-pingu-nuit-v1';
  const sons = { cartel: [620, 880], porte: [290, 420, 580], rebond: [380, 660], chute: [380, 220], fin: [523, 659, 784, 1047] };
  const selecteurTerrain = '[data-plateforme], [data-mur], [data-trampoline], [data-interrupteur], [data-objet], [data-danger], [data-sortie]';
  let salle = null;
  let indexSalle = 0;
  let geometrie = null;
  let aMesurer = true;
  let etat = 'pret';
  let animation = null;
  let derniereImage = null;
  let reste = 0;
  let temps = 0;
  let tempsSalle = 0;
  let cartels = 0;
  let score = 0;
  let retours = 0;
  let coyote = 0;
  let sautEnAttente = 0;
  let reactionJusqua = 0;
  let sonActif = false;
  let audio;
  let record = chargerRecord();

  function borner(valeur, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, valeur));
  }

  function formaterTemps(secondes, avecDixieme = false) {
    const dixiemes = Math.floor(secondes * 10);
    const minutes = String(Math.floor(dixiemes / 600)).padStart(2, '0');
    const s = String(Math.floor(dixiemes / 10) % 60).padStart(2, '0');
    return avecDixieme ? `${minutes}:${s},${dixiemes % 10}` : `${minutes}:${s}`;
  }

  function chargerRecord() {
    if (!recordCle) return null;

    try {
      const valeur = JSON.parse(localStorage.getItem(recordCle));
      if (Number.isFinite(valeur?.score) && valeur.score >= 0 && Number.isFinite(valeur.temps) && valeur.temps > 0) return valeur;
    } catch { /* Le navigateur peut interdire le stockage local. */ }
    return null;
  }

  function afficherRecord() {
    const affichage = lire('[data-record]');
    if (!affichage) return;

    affichage.hidden = !record;
    affichage.textContent = record ? `Record sur cet appareil · ${record.score} points en ${formaterTemps(record.temps, true)}` : '';
  }

  function jouerSon(nom) {
    if (!sonActif || audio?.state !== 'running') return;

    sons[nom].forEach((frequence, indice) => {
      const debut = audio.currentTime + 0.075 * indice;
      const oscillateur = audio.createOscillator();
      const volume = audio.createGain();
      oscillateur.type = 'triangle';
      oscillateur.frequency.value = frequence;
      volume.gain.setValueAtTime(0.001, debut);
      volume.gain.linearRampToValueAtTime(0.08, debut + 0.014);
      volume.gain.exponentialRampToValueAtTime(0.001, debut + 0.13);
      oscillateur.connect(volume).connect(audio.destination);
      oscillateur.start(debut);
      oscillateur.stop(debut + 0.14);
    });
  }

  function mettreAJourCompteurs() {
    if (scoreAffiche && scoreAffiche.textContent !== String(score)) scoreAffiche.textContent = String(score);
    if (cartelsAffiches.textContent !== String(cartels)) cartelsAffiches.textContent = String(cartels);
    const affiche = formaterTemps(temps);
    if (tempsAffiche.textContent !== affiche) tempsAffiche.textContent = affiche;
  }

  function mesurer() {
    const cadre = niveau.getBoundingClientRect();
    const x0 = cadre.left + niveau.clientLeft;
    const y0 = cadre.top + niveau.clientTop;
    const largeurAvant = geometrie?.largeur;
    const mesurerElement = (element) => {
      const rect = element.getBoundingClientRect();
      return { element, x: rect.left - x0, y: rect.top - y0, largeur: rect.width, hauteur: rect.height };
    };
    const rectangles = [...salle.querySelectorAll(selecteurTerrain)]
      .filter((element) => !element.matches('[data-ouvert], [data-ramasse]'))
      .map(mesurerElement)
      .filter(({ largeur, hauteur }) => largeur && hauteur);

    geometrie = {
      largeur: niveau.clientWidth,
      hauteur: niveau.clientHeight,
      depart: mesurerElement(salle.querySelector('[data-depart]')),
      murs: rectangles.filter(({ element }) => element.hasAttribute('data-mur')),
      surfaces: rectangles.filter(({ element }) => element.matches('[data-plateforme], [data-mur], [data-trampoline], [data-interrupteur]')),
      objets: rectangles.filter(({ element }) => element.hasAttribute('data-objet')),
      dangers: rectangles.filter(({ element }) => element.hasAttribute('data-danger')),
      sorties: rectangles.filter(({ element }) => element.hasAttribute('data-sortie')),
    };
    joueur.largeur = pingu.offsetWidth;
    joueur.hauteur = pingu.offsetHeight;
    if (largeurAvant && largeurAvant !== geometrie.largeur) joueur.x *= geometrie.largeur / largeurAvant;
    joueur.x = borner(joueur.x, 0, geometrie.largeur - joueur.largeur);
    aMesurer = false;
  }

  function chevaucheHorizontalement(rect) {
    return joueur.x + joueur.largeur > rect.x + marge && joueur.x < rect.x + rect.largeur - marge;
  }

  function chevaucheVerticalement(rect) {
    return joueur.y + joueur.hauteur > rect.y + marge && joueur.y < rect.y + rect.hauteur - marge;
  }

  function touche(rect) {
    return chevaucheHorizontalement(rect) && chevaucheVerticalement(rect);
  }

  function retournerAuDepart() {
    joueur.x = borner(geometrie.depart.x, 0, geometrie.largeur - joueur.largeur);
    joueur.y = geometrie.depart.y - joueur.hauteur;
    joueur.vx = 0;
    joueur.vy = 0;
    joueur.auSol = false;
    joueur.saut = false;
    sautEnAttente = 0;
    coyote = 0;
  }

  function deplacerHorizontalement(distance) {
    let mouvement = distance;
    for (const mur of geometrie.murs) {
      if (!chevaucheVerticalement(mur)) continue;

      const bordDroit = joueur.x + joueur.largeur;
      const bordDroitMur = mur.x + mur.largeur;
      if (distance > 0 && bordDroit <= mur.x + marge) {
        mouvement = Math.min(mouvement, Math.max(0, mur.x - bordDroit));
      } else if (distance < 0 && joueur.x >= bordDroitMur - marge) {
        mouvement = Math.max(mouvement, Math.min(0, bordDroitMur - joueur.x));
      }
    }

    joueur.x = borner(joueur.x + mouvement, 0, geometrie.largeur - joueur.largeur);
    if (mouvement !== distance) joueur.vx = 0;
  }

  function puissanceTrampoline(element) {
    if (!(element instanceof HTMLInputElement) || element.type !== 'range') return 900;

    const min = element.min === '' ? 0 : Number(element.min);
    const max = element.max === '' ? 100 : Number(element.max);
    const proportion = max > min ? borner((element.valueAsNumber - min) / (max - min), 0, 1) : 0;
    return 650 + 400 * proportion;
  }

  function deplacerVerticalement(distance) {
    let mouvement = distance;
    let surfaceAuSol = null;
    let touchePlafond = false;

    for (const surface of geometrie.surfaces) {
      if (!chevaucheHorizontalement(surface)) continue;

      if (distance > 0) {
        const ecart = surface.y - (joueur.y + joueur.hauteur);
        const interactive = surface.element.matches('[data-trampoline], [data-interrupteur]');
        const memeHauteur = surfaceAuSol && Math.abs(ecart - mouvement) <= marge;
        if (ecart >= -marge && ecart <= mouvement && (!memeHauteur || interactive)) {
          mouvement = Math.max(0, ecart);
          surfaceAuSol = surface.element;
        }
      } else if (distance < 0 && surface.element.hasAttribute('data-mur')) {
        const ecart = surface.y + surface.hauteur - joueur.y;
        if (ecart <= marge && ecart >= mouvement) {
          mouvement = Math.min(0, ecart);
          touchePlafond = true;
        }
      }
    }

    joueur.y += mouvement;
    joueur.auSol = surfaceAuSol !== null;
    if (touchePlafond || joueur.auSol) joueur.vy = 0;
    if (joueur.auSol) joueur.saut = false;

    if (surfaceAuSol?.matches('[data-interrupteur]:not([aria-pressed="true"])')) ouvrirPorte(surfaceAuSol);
    if (surfaceAuSol?.hasAttribute('data-trampoline')) {
      joueur.vy = -puissanceTrampoline(surfaceAuSol);
      joueur.auSol = false;
      coyote = 0;
      jouerSon('rebond');
    }
  }

  function phaseFaisceau(element) {
    const position = (tempsSalle + Number(element.dataset.cycle)) % 4.6;
    if (position < 0.55 || position >= 2.45) return 'eteint';
    if (position < 1.15) return 'alerte';
    return 'actif';
  }

  function verrouillerSorties() {
    for (const sortie of salle.querySelectorAll('[data-sortie]')) {
      const porte = document.getElementById(sortie.dataset.porte ?? '');
      const ferme = sortie.hasAttribute('data-porte') && !porte?.hasAttribute('data-ouvert');
      const incomplet = cartels < Number(sortie.dataset.cartelsRequis || 0);
      sortie.toggleAttribute('data-verrouille', ferme || incomplet);

      const verrou = sortie.querySelector('[data-sortie-verrou]');
      if (verrou) verrou.textContent = incomplet ? `${cartels}/${totalCartels}` : 'Ouverte';
    }
  }

  function ouvrirPorte(bouton) {
    if (etat !== 'en-cours' || !salle.contains(bouton) || bouton.getAttribute('aria-pressed') === 'true') return;

    const porte = document.getElementById(bouton.dataset.interrupteur);
    if (!porte || !salle.contains(porte)) return;

    bouton.setAttribute('aria-pressed', 'true');
    porte.setAttribute('data-ouvert', '');
    verrouillerSorties();
    aMesurer = true;
    annonce.textContent = 'Porte ouverte.';
    jouerSon('porte');
  }

  function ramasserCartels() {
    for (const rect of geometrie.objets) {
      if (!touche(rect)) continue;

      rect.element.setAttribute('data-ramasse', '');
      cartels += 1;
      score += Number(rect.element.dataset.objet) || 100;
      aMesurer = true;
      reactionJusqua = temps + 0.22;
      verrouillerSorties();
      // Le cartel porte le titre de l'oeuvre quand la page le fournit :
      // ramasser un cartel fait alors decouvrir une reussite du musee.
      const oeuvre = rect.element.dataset.oeuvre;
      annonce.textContent = oeuvre
        ? `Cartel retrouvé : ${oeuvre}. ${cartels} sur ${totalCartels}.`
        : `Cartel retrouvé. ${cartels} sur ${totalCartels}.`;
      jouerSon('cartel');
    }
  }

  function chute() {
    retours += 1;
    retournerAuDepart();
    commandes.clear();
    annonce.textContent = `Retour à l’entrée de la salle. ${cartels} cartels conservés.`;
    jouerSon('chute');
  }

  function avancer() {
    if (aMesurer) {
      mesurer();
      if (geometrie.murs.some(touche)) retournerAuDepart();
    }

    temps += pas;
    tempsSalle += pas;
    const actions = new Set(commandes.values());
    const direction = Number(actions.has('droite')) - Number(actions.has('gauche'));
    const cible = direction * 255;
    const acceleration = (joueur.auSol ? 2550 : 1750) * pas;
    joueur.vx += borner(cible - joueur.vx, -acceleration, acceleration);

    coyote = joueur.auSol ? 0.105 : Math.max(0, coyote - pas);
    if (sautEnAttente > 0 && coyote > 0) {
      joueur.vy = -520;
      joueur.auSol = false;
      joueur.saut = true;
      sautEnAttente = 0;
      coyote = 0;
    }
    sautEnAttente = Math.max(0, sautEnAttente - pas);
    if (joueur.saut && !actions.has('saut') && joueur.vy < -365) joueur.vy = -365;

    deplacerHorizontalement(joueur.vx * pas);
    joueur.vy = Math.min(joueur.vy + gravite * pas, 1250);
    deplacerVerticalement(joueur.vy * pas);

    if (joueur.y > geometrie.hauteur + 48 || geometrie.dangers.some(({ element, ...rect }) => (
      (!element.hasAttribute('data-cycle') || phaseFaisceau(element) === 'actif') && touche(rect)
    ))) {
      chute();
      return;
    }

    ramasserCartels();
    if (geometrie.sorties.some((rect) => !rect.element.hasAttribute('data-verrouille') && touche(rect))) terminerSalle();
  }

  function dessiner() {
    pingu.style.translate = `${joueur.x}px ${joueur.y}px`;
    pingu.toggleAttribute('data-cartel-retrouve', temps < reactionJusqua);
    for (const element of salle.querySelectorAll('[data-cycle]')) {
      const phase = phaseFaisceau(element);
      if (element.dataset.phase !== phase) {
        element.dataset.phase = phase;
        element.querySelector('span').textContent = { actif: 'Actif', alerte: 'Alerte', eteint: 'Éteint' }[phase];
      }
    }
    const actions = new Set(commandes.values());
    for (const bouton of boutons) bouton.toggleAttribute('data-appuye', actions.has(bouton.dataset.commande));
    mettreAJourCompteurs();
  }

  function imageSuivante(maintenant) {
    animation = null;
    const delta = derniereImage === null ? 0 : Math.min((maintenant - derniereImage) / 1000, 0.1);
    derniereImage = maintenant;
    reste += delta;

    // Un pas fixe stabilise les collisions même si l’écran rafraîchit irrégulièrement.
    // La borne évite la spirale de la mort : si une image tarde, on rattrape
    // au plus quelques pas au lieu de bloquer la boucle de rendu.
    let pasRestants = 8;
    while (reste >= pas && pasRestants > 0) {
      // avancer() peut mettre fin à la partie : on quitte alors tout de suite.
      if (etat !== 'en-cours') break;
      pasRestants -= 1;
      reste -= pas;
      avancer();
    }

    dessiner();
    if (etat === 'en-cours') animation = requestAnimationFrame(imageSuivante);
  }

  function changerEtat(nouvelEtat, focus = true) {
    etat = nouvelEtat;
    jeu.dataset.etat = etat;
    const joue = etat === 'en-cours';
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    derniereImage = null;
    reste = 0;
    commandes.clear();
    sautEnAttente = 0;

    salle.inert = !joue;
    boutonPause.disabled = !joue && etat !== 'pause';
    boutonPause.textContent = etat === 'pause' ? 'Reprendre' : 'Pause';
    for (const bouton of boutons) bouton.disabled = !joue;

    for (const panneau of panneaux) panneau.hidden = panneau.dataset.panneau !== etat;
    dessiner();

    if (joue) {
      niveau.focus({ preventScroll: true });
      if (window.matchMedia('(max-width: 36rem)').matches && lire('.commandes').getBoundingClientRect().bottom > window.innerHeight) {
        lire('.compteurs').scrollIntoView({ block: 'start' });
      }
      animation = requestAnimationFrame(imageSuivante);
    } else if (focus) {
      panneaux.find((panneau) => !panneau.hidden)?.querySelector('button')?.focus({ preventScroll: true });
    }
  }

  function chargerSalle(index) {
    indexSalle = index;
    salle = salles[index];
    tempsSalle = 0;
    geometrie = null;
    for (const [position, scene] of salles.entries()) scene.hidden = position !== index;
    for (const [position, etape] of etapes.entries()) {
      if (position === index) etape.setAttribute('aria-current', 'step');
      else etape.removeAttribute('aria-current');
      etape.toggleAttribute('data-visitee', position < index);
    }
    lire('[data-objectif]').textContent = salle.dataset.objectif;
    mesurer();
    retournerAuDepart();
    verrouillerSorties();
  }

  function terminerSalle() {
    if (indexSalle < salles.length - 1) {
      chargerSalle(indexSalle + 1);
      lire('[data-prochaine-salle]').textContent = etapes[indexSalle].lastChild.textContent.trim();
      lire('[data-prochain-objectif]').textContent = salle.dataset.objectif;
      changerEtat('transition');
      annonce.textContent = `Salle terminée. ${cartels} cartels retrouvés.`;
      jouerSon('porte');
      return;
    }

    const meilleur = recordCle && (!record || score > record.score || (score === record.score && temps < record.temps));
    if (meilleur) {
      record = { score, temps };
      try { localStorage.setItem(recordCle, JSON.stringify(record)); }
      catch { /* Le record reste disponible pendant la session. */ }
    }
    const recordFinal = lire('[data-record-fin]');
    if (recordFinal) recordFinal.hidden = !meilleur;
    lire('[data-bilan]').textContent = `${cartels} cartels sur ${totalCartels} · ${score} points · ${formaterTemps(temps, true)} · ${retours} retour${retours > 1 ? 's' : ''} au départ`;
    afficherRecord();
    changerEtat('gagne');
    annonce.textContent = `Partie terminée. ${score} points.`;
    jouerSon('fin');
  }

  function preparerPartie(lancer = false) {
    for (const element of jeu.querySelectorAll('[data-ramasse], [data-ouvert]')) {
      element.removeAttribute('data-ramasse');
      element.removeAttribute('data-ouvert');
    }
    for (const bouton of jeu.querySelectorAll('[data-interrupteur]')) bouton.setAttribute('aria-pressed', 'false');
    temps = 0;
    cartels = 0;
    score = 0;
    retours = 0;
    reactionJusqua = 0;
    annonce.textContent = '';
    chargerSalle(0);
    changerEtat(lancer ? 'en-cours' : 'pret', false);
  }

  function demarrerCommande(source, action) {
    if (etat !== 'en-cours' || commandes.has(source)) return;

    commandes.set(source, action);
    if (action === 'saut') sautEnAttente = 0.13;
  }

  function basculerPause() {
    if (etat === 'en-cours') changerEtat('pause');
    else if (etat === 'pause') changerEtat('en-cours');
  }

  ecouter(niveau, 'keydown', (event) => {
    const action = touches.get(event.key.toLowerCase());
    if (etat !== 'en-cours' || event.target !== niveau || !action || event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();
    if (!event.repeat || !commandes.has(event.code)) demarrerCommande(event.code, action);
  });
  ecouter(window, 'keyup', (event) => commandes.delete(event.code));
  ecouter(window, 'keydown', (event) => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !jeu.contains(event.target)) return;
    if (etat !== 'en-cours' && etat !== 'pause') return;

    if (event.key === 'Escape' || event.key.toLowerCase() === 'p') {
      event.preventDefault();
      basculerPause();
    }
  });
  ecouter(niveau, 'blur', () => {
    for (const source of commandes.keys()) if (typeof source === 'string') commandes.delete(source);
  });
  ecouter(window, 'blur', () => {
    commandes.clear();
    sautEnAttente = 0;
  });
  ecouter(document, 'visibilitychange', () => {
    if (document.hidden && etat === 'en-cours') changerEtat('pause', false);
  });
  ecouter(niveau, 'pointerdown', (event) => {
    if (etat === 'en-cours' && !event.target.closest('button, input, a')) niveau.focus({ preventScroll: true });
  });

  for (const bouton of boutons) {
    ecouter(bouton, 'pointerdown', (event) => {
      if (event.button !== 0 || etat !== 'en-cours') return;

      event.preventDefault();
      bouton.setPointerCapture(event.pointerId);
      demarrerCommande(event.pointerId, bouton.dataset.commande);
    });
    for (const evenement of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      ecouter(bouton, evenement, (event) => commandes.delete(event.pointerId));
    }
    ecouter(bouton, 'click', (event) => {
      if (event.detail !== 0 || etat !== 'en-cours') return;

      const source = Symbol();
      demarrerCommande(source, bouton.dataset.commande);
      setTimeout(() => commandes.delete(source), 150);
    });
  }

  for (const bouton of jeu.querySelectorAll('[data-interrupteur]')) {
    ecouter(bouton, 'click', () => {
      ouvrirPorte(bouton);
      if (etat === 'en-cours') niveau.focus({ preventScroll: true });
    });
  }

  ecouter(boutonSon, 'click', async () => {
    if (!window.AudioContext) return;

    audio ??= new AudioContext();
    sonActif = !sonActif;
    boutonSon.setAttribute('aria-pressed', String(sonActif));
    lire('[data-son-etat]').textContent = sonActif ? 'activé' : 'coupé';
    if (sonActif) {
      try { await audio.resume(); jouerSon('cartel'); }
      catch { /* Le son reste facultatif. */ }
    }
  });
  if (boutonSon && !window.AudioContext) boutonSon.hidden = true;
  ecouter(boutonPause, 'click', basculerPause);
  ecouter(lire('[data-commencer]'), 'click', () => changerEtat('en-cours'));
  ecouter(lire('[data-continuer]'), 'click', () => changerEtat('en-cours'));
  ecouter(lire('[data-reprendre]'), 'click', basculerPause);
  ecouter(lire('[data-recommencer]'), 'click', () => preparerPartie(true));
  ecouter(lire('[data-rejouer]'), 'click', () => preparerPartie(true));

  const observateur = new ResizeObserver(() => {
    aMesurer = true;
    if (etat === 'pret' || etat === 'transition') {
      mesurer();
      retournerAuDepart();
      dessiner();
    }
  });
  observateur.observe(niveau);
  afficherRecord();
  preparerPartie(integre);

  return () => {
    vie.abort();
    observateur.disconnect();
    if (animation !== null) cancelAnimationFrame(animation);
    if (audio) void audio.close().catch(() => {});
    commandes.clear();
    salle.inert = false;
    delete jeu.dataset.etat;
  };
};

window.monterJeuPingouin(document.querySelector('[data-jeu-pingouin]:not([data-jeu-integre])'));
