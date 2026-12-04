const DONNEES_DEMO = {
  musee: {
    nom: 'Chronos 2046',
    accroche: "En 2046, regardons ce que l'Humanité a accompli de mieux depuis 2006."
  },
  salles: [
    {
      id: 'energie',
      nom: 'Énergie & Climat',
      description: 'Comment nous avons décarboné le monde entre 2006 et 2046.',
      emoji: '⚡',
      couleur: '#F2A93B'
    },
    {
      id: 'sante',
      nom: 'Santé & Vivant',
      description: 'Les grandes avancées médicales accessibles à tous.',
      emoji: '🧬',
      couleur: '#2A9D8F'
    }
  ],
  oeuvres: [
    {
      id: 'fusion-2034',
      salle: 'energie',
      titre: 'Premier réacteur à fusion net positif',
      annee: 2034,
      inventeur: 'Consortium ITER-2',
      resume: "Une source d'énergie propre, abondante et sans déchet à vie longue.",
      histoire: "En 2034, après trois décennies de coopération internationale, le premier démonstrateur produit dix fois plus d'énergie qu'il n'en consomme. Dès 2040, les premières centrales civiles remplacent les centrales à charbon.",
      image: '',
      alt: 'Illustration du cœur du réacteur à fusion en 2034'
    },
    {
      id: 'dessalement-solaire-2029',
      salle: 'energie',
      titre: 'Dessalement passif par membrane graphène',
      annee: 2029,
      inventeur: 'Dr. Amina Diallo & équipe',
      resume: "De l'eau potable pour les zones arides avec la seule énergie du soleil.",
      histoire: "Grâce à des membranes nanométriques inspirées des mangroves, le dessalement devient peu coûteux et sans saumure toxique. Des millions de personnes retrouvent un accès durable à l'eau potable.",
      image: '',
      alt: 'Station côtière de dessalement solaire'
    },
    {
      id: 'vaccin-universel-2031',
      salle: 'sante',
      titre: 'Plateforme vaccinale ARNm open-source',
      annee: 2031,
      inventeur: 'Réseau Santé Libre',
      resume: 'Des vaccins thermostables produits localement sur chaque continent.',
      histoire: "Libérés des contraintes de chaîne du froid et placés sous licence ouverte, ces vaccins éradiquent plusieurs maladies tropicales dès la fin des années 2030.",
      image: '',
      alt: 'Flacons de vaccin thermostable en laboratoire ouvert'
    }
  ],
  parcours: ['fusion-2034', 'dessalement-solaire-2029', 'vaccin-universel-2031']
};

async function fetchJson(url, signal) {
  const reponse = await fetch(url, { signal });
  if (!reponse.ok) {
    throw new Error(`Erreur API (${reponse.status}) sur ${url}`);
  }
  return reponse.json();
}

export async function getMusee({ signal, demo = true } = {}) {
  try {
    return await fetchJson('/api/musee', signal);
  } catch (erreur) {
    if (!demo || signal?.aborted) throw erreur;
    console.warn('[API] Back indisponible, utilisation des données de démo.');
    return DONNEES_DEMO;
  }
}

export async function getSalle(id) {
  try {
    return await fetchJson(`/api/salles/${encodeURIComponent(id)}`);
  } catch {
    const salle = DONNEES_DEMO.salles.find((s) => s.id === id);
    if (!salle) throw new Error('Salle introuvable');
    const oeuvres = DONNEES_DEMO.oeuvres.filter((o) => o.salle === id);
    return { ...salle, oeuvres };
  }
}

export async function getOeuvre(id) {
  try {
    return await fetchJson(`/api/oeuvres/${encodeURIComponent(id)}`);
  } catch {
    const oeuvre = DONNEES_DEMO.oeuvres.find((o) => o.id === id);
    if (!oeuvre) throw new Error('Œuvre introuvable');
    return oeuvre;
  }
}

/**
 * Classement des oeuvres choisies par les visiteurs.
 * Alimente la meme donnee que la version terminal (curl .../votes).
 * Renvoie un classement vide si l'API ne repond pas : l'accueil ne doit
 * jamais echouer a cause de cette section secondaire.
 */
export async function getVotes({ signal } = {}) {
  try {
    const reponse = await fetch('/api/votes', { signal })
    if (!reponse.ok) return { total: 0, classement: [] }
    return await reponse.json()
  } catch {
    return { total: 0, classement: [] }
  }
}
