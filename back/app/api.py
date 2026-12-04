"""Routes JSON du musee, sous /api.

Ce module ne fait que de l'affichage : il lit le catalogue valide expose par
data.py et le serialise en JSON. Aucune logique de donnees ici.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from . import logs, votes
from .data import Musee, Oeuvre, Salle, catalogue

router = APIRouter(prefix="/api", tags=["musee"])


class SalleResume(BaseModel):
    """Une salle dans une liste : de quoi afficher une carte."""

    id: str
    nom: str
    description: str
    emoji: str
    couleur: str
    nb_oeuvres: int


class SalleDetail(BaseModel):
    """Une salle et les oeuvres qu'elle contient, de la plus ancienne a la plus recente."""

    id: str
    nom: str
    description: str
    emoji: str
    couleur: str
    oeuvres: list[Oeuvre]
 
class MuseeComplet(BaseModel):
    """Tout le musee en une requete, pour le front et la visite hors ligne."""

    musee: Musee
    salles: list[Salle]
    oeuvres: list[Oeuvre]
    parcours: list[str]


def _resume(salle: Salle, nb_oeuvres: int) -> SalleResume:
    return SalleResume(**salle.model_dump(), nb_oeuvres=nb_oeuvres)


@router.get("/musee", response_model=MuseeComplet, summary="Tout le musee")
def lire_musee() -> MuseeComplet:
    cat = catalogue()
    return MuseeComplet(
        musee=cat.musee,
        salles=cat.salles(),
        oeuvres=cat.oeuvres(),
        parcours=[o.id for o in cat.parcours()],
    )


@router.get("/salles", response_model=list[SalleResume], summary="Les salles du musee")
def lister_salles() -> list[SalleResume]:
    cat = catalogue()
    return [_resume(s, len(cat.oeuvres_de_salle(s.id) or [])) for s in cat.salles()]


@router.get(
    "/salles/{id_salle}",
    response_model=SalleDetail,
    summary="Une salle et ses oeuvres",
    responses={404: {"description": "Cette salle n'existe pas"}},
)
def lire_salle(id_salle: str) -> SalleDetail:
    cat = catalogue()
    salle = cat.salle(id_salle)
    if salle is None:
        raise HTTPException(
            status_code=404,
            detail=f"Salle inconnue : '{id_salle}'. Salles disponibles : "
            + ", ".join(s.id for s in cat.salles()),
        )
    # Une salle qui existe mais n'a pas encore d'oeuvre renvoie une liste vide.
    return SalleDetail(**salle.model_dump(), oeuvres=cat.oeuvres_de_salle(id_salle) or [])


@router.get("/oeuvres", response_model=list[Oeuvre], summary="Toutes les oeuvres")
def lister_oeuvres() -> list[Oeuvre]:
    return catalogue().oeuvres()


@router.get(
    "/oeuvres/{id_oeuvre}",
    response_model=Oeuvre,
    summary="Une oeuvre",
    responses={404: {"description": "Cette oeuvre n'existe pas"}},
)
def lire_oeuvre(id_oeuvre: str) -> Oeuvre:
    oeuvre = catalogue().oeuvre(id_oeuvre)
    if oeuvre is None:
        raise HTTPException(
            status_code=404, detail=f"Oeuvre inconnue : '{id_oeuvre}'"
        )
    return oeuvre


@router.get("/parcours", response_model=list[Oeuvre], summary="La visite guidee")
def lire_parcours() -> list[Oeuvre]:
    """Les oeuvres de la visite guidee, dans l'ordre voulu par le musee."""
    return catalogue().parcours()


# --- Journalisation ---------------------------------------------------------


class ErreurFront(BaseModel):
    """Une erreur remontee par le navigateur."""

    message: str
    composant: str = "front"
    niveau: str = "erreur"
    route: str | None = None
    trace: str | None = None
    statut: int | None = None


@router.post("/logs", status_code=201, summary="Signaler une erreur du front")
def signale_erreur(erreur: ErreurFront, request: Request) -> dict[str, object]:
    """Recoit les erreurs attrapees par le navigateur.

    Le front envoie ici ce qu'il capture : window.onerror, les promesses
    rejetees et les appels fetch en echec.
    """
    request_id = getattr(request.state, "request_id", None)
    identifiant = logs.enregistre(
        message=erreur.message,
        niveau=erreur.niveau,
        source="front",
        composant=erreur.composant,
        route=erreur.route,
        statut=erreur.statut,
        trace=erreur.trace,
        user_agent=request.headers.get("user-agent"),
        request_id=request_id,
    )
    return {"enregistre": identifiant > 0, "id": identifiant, "request_id": request_id}


@router.get("/demo/erreur", summary="Declencher une erreur de demonstration")
def declenche_une_erreur() -> dict[str, str]:
    """Provoque volontairement une erreur, pour montrer la chaine complete.

    La reponse porte un identifiant de requete que l'on retrouve tel quel
    dans /admin/logs, avec la trace.
    """
    raise RuntimeError(
        "Erreur de demonstration declenchee depuis /api/demo/erreur : "
        "elle doit apparaitre dans /admin/logs avec le meme identifiant."
    )


@router.get("/votes", summary="Le choix des visiteurs")
def lire_votes() -> dict[str, object]:
    """Classement des oeuvres les plus choisies par les visiteurs.

    Alimente la page du site comme la version terminal : une seule source.
    """
    cat = catalogue()
    palmares = []
    for entree in votes.classement(20):
        oeuvre = cat.oeuvre(str(entree["oeuvre"]))
        if oeuvre is not None:
            palmares.append(
                {"oeuvre": oeuvre.id, "titre": oeuvre.titre,
                 "annee": oeuvre.annee, "salle": oeuvre.salle,
                 "voix": int(entree["voix"])}
            )
    return {"total": votes.total(), "classement": palmares}
