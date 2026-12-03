import { useEffect, useState } from 'react';

export default function useRessource(charger, id) {
  const [resultat, setResultat] = useState(null);

  useEffect(() => {
    let active = true;
    const requete = id === undefined ? charger() : charger(id);

    requete.then(
      (donnees) => { if (active) setResultat({ id, donnees }); },
      (erreur) => { if (active) setResultat({ id, erreur }); },
    );

    return () => { active = false; };
  }, [charger, id]);

  return resultat && resultat.id === id ? resultat : {};
}
