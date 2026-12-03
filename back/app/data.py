"""Chargement et validation des donnees du musee.

Source unique de verite : back/data/musee.json.
api.py (sortie JSON) et curl_view.py (sortie texte) consomment tous les deux
ce module, jamais le fichier directement. C'est ce qui separe les donnees de
l'affichage, exigence du defi "curl-moi ca".
"""

from __future__ import annotations

import json
import os
from pathlib import Path

from pydantic import BaseModel, Field, ValidationError, model_validator

BACK_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = Path(os.environ.get("MUSEE_DATA") or BACK_DIR / "data" / "musee.json")

# Fenetre temporelle du sujet national : le musee couvre 2006 a 2046.
ANNEE_MIN = 2006
ANNEE_MAX = 2046

ID = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
TEXTE = Field(min_length=1)


class DonneesInvalides(RuntimeError):
    """musee.json est introuvable, illisible, ou ne respecte pas le format."""


class Musee(BaseModel):
    nom: str = TEXTE
    accroche: str = TEXTE


class Salle(BaseModel):
    id: str = ID
    nom: str = TEXTE
    description: str = TEXTE
    emoji: str = TEXTE
    couleur: str = Field(pattern=r"^#[0-9A-Fa-f]{6}$")


class Oeuvre(BaseModel):
    id: str = ID
    salle: str = TEXTE
    titre: str = TEXTE
    annee: int = Field(ge=ANNEE_MIN, le=ANNEE_MAX)
    inventeur: str = TEXTE
    resume: str = TEXTE
    histoire: str = TEXTE
    image: str = TEXTE
    alt: str = TEXTE


class DonneesMusee(BaseModel):
    """Le fichier complet, champ par champ puis liens entre les listes."""

    musee: Musee
    salles: list[Salle] = Field(min_length=1)
    oeuvres: list[Oeuvre]
    parcours: list[str]

    @model_validator(mode="after")
    def verifie_les_liens(self) -> DonneesMusee:
        ids_salles = [s.id for s in self.salles]
        doublons = _doublons(ids_salles)
        if doublons:
            raise ValueError(f"salles : id en double -> {', '.join(doublons)}")

        ids_oeuvres = [o.id for o in self.oeuvres]
        doublons = _doublons(ids_oeuvres)
        if doublons:
            raise ValueError(f"oeuvres : id en double -> {', '.join(doublons)}")

        connues = set(ids_salles)
        for oeuvre in self.oeuvres:
            if oeuvre.salle not in connues:
                raise ValueError(
                    f"oeuvres[{oeuvre.id}].salle = '{oeuvre.salle}' "
                    f"n'existe pas dans salles ({', '.join(sorted(connues))})"
                )

        existantes = set(ids_oeuvres)
        for id_oeuvre in self.parcours:
            if id_oeuvre not in existantes:
                raise ValueError(
                    f"parcours : '{id_oeuvre}' n'existe pas dans oeuvres"
                )

        doublons = _doublons(self.parcours)
        if doublons:
            raise ValueError(f"parcours : id en double -> {', '.join(doublons)}")

        return self


def _doublons(valeurs: list[str]) -> list[str]:
    vus: set[str] = set()
    trouves: list[str] = []
    for valeur in valeurs:
        if valeur in vus and valeur not in trouves:
            trouves.append(valeur)
        vus.add(valeur)
    return trouves


class Catalogue:
    """Donnees validees + index par id, construits une fois au demarrage.

    Les accesseurs distinguent deux cas que l'API doit traiter differemment :
    une salle qui existe mais n'a pas encore d'oeuvre renvoie une liste vide,
    une salle inconnue renvoie None (-> 404).
    """

    def __init__(self, donnees: DonneesMusee) -> None:
        self.musee = donnees.musee
        self._salles = {s.id: s for s in donnees.salles}
        self._oeuvres = {o.id: o for o in donnees.oeuvres}
        self._ids_parcours = list(donnees.parcours)

        self._par_salle: dict[str, list[Oeuvre]] = {s.id: [] for s in donnees.salles}
        for oeuvre in donnees.oeuvres:
            self._par_salle[oeuvre.salle].append(oeuvre)
        for oeuvres in self._par_salle.values():
            oeuvres.sort(key=lambda o: (o.annee, o.titre))

    def salles(self) -> list[Salle]:
        """Dans l'ordre du fichier : c'est l'ordre editorial voulu par Blaise."""
        return list(self._salles.values())

    def salle(self, id_salle: str) -> Salle | None:
        return self._salles.get(id_salle)

    def oeuvres(self) -> list[Oeuvre]:
        """Toutes les oeuvres, de la plus ancienne a la plus recente."""
        return sorted(self._oeuvres.values(), key=lambda o: (o.annee, o.titre))

    def oeuvre(self, id_oeuvre: str) -> Oeuvre | None:
        return self._oeuvres.get(id_oeuvre)

    def oeuvres_de_salle(self, id_salle: str) -> list[Oeuvre] | None:
        if id_salle not in self._salles:
            return None
        return list(self._par_salle[id_salle])

    def parcours(self) -> list[Oeuvre]:
        """La visite guidee, dans l'ordre choisi dans le fichier."""
        return [self._oeuvres[i] for i in self._ids_parcours]


def charge(chemin: Path | None = None) -> Catalogue:
    """Relit et valide le fichier. Leve DonneesInvalides avec un message lisible."""
    chemin = Path(chemin) if chemin else DATA_PATH
    try:
        brut = json.loads(chemin.read_text(encoding="utf-8"))
    except FileNotFoundError as err:
        raise DonneesInvalides(f"{chemin} est introuvable") from err
    except json.JSONDecodeError as err:
        raise DonneesInvalides(
            f"{chemin} n'est pas du JSON valide : ligne {err.lineno}, "
            f"colonne {err.colno} -> {err.msg}"
        ) from err

    try:
        donnees = DonneesMusee.model_validate(brut)
    except ValidationError as err:
        raise DonneesInvalides(
            f"{chemin} ne respecte pas le format attendu :\n{_lisible(err)}"
        ) from err

    return Catalogue(donnees)


def _lisible(err: ValidationError) -> str:
    lignes = []
    for erreur in err.errors():
        champ = ".".join(str(p) for p in erreur["loc"]) or "(racine)"
        lignes.append(f"  - {champ} : {erreur['msg']}")
    return "\n".join(lignes)


_catalogue: Catalogue | None = None


def catalogue() -> Catalogue:
    """Le catalogue charge au demarrage. Utilise partout dans l'application."""
    global _catalogue
    if _catalogue is None:
        _catalogue = charge()
    return _catalogue


def recharge(chemin: Path | None = None) -> Catalogue:
    """Force un rechargement. Sert au demarrage et dans les tests."""
    global _catalogue
    _catalogue = charge(chemin)
    return _catalogue
