let chargement;

export function chargerPingouin() {
  if (window.monterJeuPingouin) return Promise.resolve(window.monterJeuPingouin);

  if (!chargement) {
    chargement = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/pingouin/game.js';
      const echec = () => {
        script.remove();
        reject(new Error('Chargement du jeu impossible.'));
      };
      script.onload = () => {
        if (window.monterJeuPingouin) resolve(window.monterJeuPingouin);
        else echec();
      };
      script.onerror = echec;
      document.head.append(script);
    }).catch((erreur) => {
      chargement = undefined;
      throw erreur;
    });
  }

  return chargement;
}
