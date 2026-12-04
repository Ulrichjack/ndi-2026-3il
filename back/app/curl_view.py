"""Version texte du musee, pour les clients en ligne de commande.

Le meme site repond en HTML a un navigateur et en texte mis en page a curl.
Les deux lisent exactement les memes donnees, via le catalogue de data.py :
seule la mise en forme change. C'est ce que demande le defi "curl-moi ca".

Regle de mise en page : aucune ligne ne depasse 80 colonnes.
"""

from __future__ import annotations

import random
import textwrap
import unicodedata

from fastapi import Request
from fastapi.responses import PlainTextResponse

from .data import Catalogue, Oeuvre, Salle, catalogue

LARGEUR = 78  # marge de securite sous la limite de 80 colonnes

# Clients a qui l'on sert du texte, reconnus par leur User-Agent.
AGENTS_TEXTE = ("curl/", "wget", "httpie/", "libcurl", "powershell", "lwp-request")

# Prefixes qui gardent leur comportement normal : l'API doit continuer a
# repondre du JSON a curl, sinon le front et le health check cassent.
PREFIXES_INTACTS = ("api", "admin", "pingouin", "docs", "redoc", "openapi.json",
                    "assets", "favicon.ico", "favicon.svg", "icons.svg",
                    "robots.txt", "sitemap.xml", "llms.txt",
                    "fonts", "images", "manifest.json", "sw.js")

TITRE = [
    r"  ___ _  _ ___  ___  _  _  ___  ___",
    r" / __| || | _ \/ _ \| \| |/ _ \/ __|",
    r"| (__| __ |   / (_) | .` | (_) \__ \ ",
    r" \___|_||_|_|_\\___/|_|\_|\___/|___/ ",
]


# --- Largeur d'affichage ----------------------------------------------------


def largeur(ligne: str) -> int:
    """Largeur reelle en colonnes de terminal.

    len() ne suffit pas : un caractere asiatique ou un emoji occupe deux
    colonnes. C'est ce qui permet de garantir vraiment la limite de 80.
    """
    return sum(2 if unicodedata.east_asian_width(c) in "WF" else 1 for c in ligne)


def _enveloppe(texte: str, retrait: str = "") -> list[str]:
    """Coupe un paragraphe pour qu'il tienne dans la largeur, retrait inclus."""
    lignes = textwrap.wrap(
        texte,
        width=LARGEUR - len(retrait),
        break_long_words=False,
        break_on_hyphens=False,
    )
    return [retrait + ligne for ligne in lignes] or [retrait.rstrip()]


def _regle(caractere: str = "-") -> str:
    return caractere * LARGEUR


def _section(titre: str) -> list[str]:
    return ["", titre.upper(), _regle(), ""]


# --- Briques de contenu -----------------------------------------------------


def _entete(cat: Catalogue, titre_page: str | None = None) -> list[str]:
    lignes = [_regle("=")]
    lignes += TITRE
    lignes.append("")
    lignes += _enveloppe(f"{cat.musee.nom} - {cat.musee.accroche}", "  ")
    if titre_page:
        lignes.append("")
        lignes += _enveloppe(titre_page, "  >> ")
    lignes.append(_regle("="))
    return lignes


def _pied(base: str, commandes: list[tuple[str, str]]) -> list[str]:
    """Les commandes pour continuer la visite, sous forme copiable."""
    lignes = ["", _regle("="), "POUR CONTINUER LA VISITE", ""]
    for description, chemin in commandes:
        lignes += _enveloppe(description, "  ")
        lignes.append(f"    curl -sL {base}{chemin}")
        lignes.append("")
    lignes += _enveloppe(
        "Ce musee repond en HTML dans un navigateur et en texte a curl : "
        "memes donnees, deux mises en page.",
        "  ",
    )
    lignes.append(_regle("="))
    return lignes


def _ligne_salle(salle: Salle, nb: int) -> list[str]:
    etiquette = f"  [{salle.id}]"
    comptage = f"{nb} oeuvre" + ("s" if nb != 1 else "")
    lignes = [f"{etiquette} {salle.nom}  ({comptage})"]
    lignes += _enveloppe(salle.description, "      ")
    return lignes


def _ligne_oeuvre(oeuvre: Oeuvre, base: str) -> list[str]:
    lignes = _enveloppe(f"{oeuvre.annee}  {oeuvre.titre}", "  - ")
    lignes += _enveloppe(oeuvre.resume, "      ")
    lignes.append(f"      curl -sL {base}/oeuvres/{oeuvre.id}")
    return lignes


# --- Les pages --------------------------------------------------------------


def page_accueil(cat: Catalogue, base: str) -> list[str]:
    lignes = _entete(cat)

    lignes += _section("Plan du musee")
    for salle in cat.salles():
        lignes += _ligne_salle(salle, len(cat.oeuvres_de_salle(salle.id) or []))
        lignes.append(f"      curl -sL {base}/salles/{salle.id}")
        lignes.append("")

    lignes += _section("Visite guidee")
    lignes += _enveloppe(
        f"{len(cat.parcours())} etapes, de {cat.parcours()[0].annee} a "
        f"{cat.parcours()[-1].annee}, pour traverser tout le musee.",
        "  ",
    )
    lignes.append("")
    lignes.append(f"    curl -sL {base}/visite")

    lignes += _section("En chiffres")
    lignes.append(f"  {len(cat.salles())} salles")
    lignes.append(f"  {len(cat.oeuvres())} oeuvres de "
                  f"{cat.oeuvres()[0].annee} a {cat.oeuvres()[-1].annee}")
    lignes.append(f"  {len(cat.parcours())} etapes de visite guidee")

    lignes += _pied(base, [
        ("Une salle, avec toutes ses oeuvres :", "/salles/energie"),
        ("Une oeuvre en detail :", f"/oeuvres/{cat.oeuvres()[0].id}"),
        ("La visite guidee complete :", "/visite"),
        ("Une oeuvre au hasard :", "/aleatoire"),
        ("Les donnees brutes, en JSON :", "/api/musee"),
    ])
    return lignes


def page_salle(cat: Catalogue, salle: Salle, base: str) -> list[str]:
    oeuvres = cat.oeuvres_de_salle(salle.id) or []
    lignes = _entete(cat, salle.nom)

    lignes.append("")
    lignes += _enveloppe(salle.description, "  ")

    lignes += _section(f"{len(oeuvres)} oeuvre" + ("s" if len(oeuvres) != 1 else ""))
    if not oeuvres:
        lignes += _enveloppe(
            "Cette salle est en cours d'installation : ses oeuvres arrivent.", "  "
        )
    for oeuvre in oeuvres:
        lignes += _ligne_oeuvre(oeuvre, base)
        lignes.append("")

    autres = [s for s in cat.salles() if s.id != salle.id]
    lignes += _section("Les autres salles")
    for autre in autres:
        lignes.append(f"  [{autre.id}]  {autre.nom}")

    lignes += _pied(base, [
        ("Une autre salle :", f"/salles/{autres[0].id}" if autres else "/"),
        ("Revenir au plan du musee :", "/"),
        ("Cette salle en JSON :", f"/api/salles/{salle.id}"),
    ])
    return lignes


def page_oeuvre(cat: Catalogue, oeuvre: Oeuvre, base: str) -> list[str]:
    salle = cat.salle(oeuvre.salle)
    lignes = _entete(cat, oeuvre.titre)

    lignes += _section("Fiche")
    for champ, valeur in (("Annee", str(oeuvre.annee)),
                          ("Inventeur", oeuvre.inventeur),
                          ("Salle", salle.nom if salle else oeuvre.salle)):
        # Les suites de ligne s'alignent sous la valeur, pas sous l'etiquette.
        enveloppees = _enveloppe(valeur, " " * 14)
        lignes.append(f"  {champ:<12}{enveloppees[0].lstrip()}")
        lignes += enveloppees[1:]

    lignes += _section("En une phrase")
    lignes += _enveloppe(oeuvre.resume, "  ")

    lignes += _section("L'histoire")
    for paragraphe in oeuvre.histoire.split("\n"):
        lignes += _enveloppe(paragraphe, "  ")

    lignes += _section("Image")
    lignes += _enveloppe(oeuvre.alt, "  ")

    voisines = [o for o in (cat.oeuvres_de_salle(oeuvre.salle) or [])
                if o.id != oeuvre.id]
    if voisines:
        lignes += _section("Dans la meme salle")
        for voisine in voisines:
            lignes.append(f"  {voisine.annee}  {voisine.titre}")
            lignes.append(f"      curl -sL {base}/oeuvres/{voisine.id}")

    lignes += _pied(base, [
        ("Retour a la salle :", f"/salles/{oeuvre.salle}"),
        ("Le plan du musee :", "/"),
        ("Cette oeuvre en JSON :", f"/api/oeuvres/{oeuvre.id}"),
    ])
    return lignes


def page_visite(cat: Catalogue, base: str) -> list[str]:
    etapes = cat.parcours()
    lignes = _entete(cat, "La visite guidee")

    lignes.append("")
    lignes += _enveloppe(
        f"{len(etapes)} etapes dans l'ordre du temps, de {etapes[0].annee} a "
        f"{etapes[-1].annee}. Chaque etape traverse une salle differente.",
        "  ",
    )

    lignes += _section("Le parcours")
    for numero, oeuvre in enumerate(etapes, 1):
        salle = cat.salle(oeuvre.salle)
        lignes.append(f"  {numero:>2}. {oeuvre.annee}  {oeuvre.titre}")
        lignes += _enveloppe(
            f"salle : {salle.nom if salle else oeuvre.salle}", "      "
        )
        lignes += _enveloppe(oeuvre.resume, "      ")
        lignes.append(f"      curl -sL {base}/oeuvres/{oeuvre.id}")
        lignes.append("")

    lignes += _pied(base, [
        ("Commencer par la premiere etape :", f"/oeuvres/{etapes[0].id}"),
        ("Le plan du musee :", "/"),
        ("La visite en JSON :", "/api/parcours"),
    ])
    return lignes


def page_introuvable(cat: Catalogue, chemin: str, base: str) -> list[str]:
    lignes = _entete(cat, "Page introuvable")
    lignes.append("")
    lignes += _enveloppe(f"Rien a cette adresse : /{chemin}", "  ")

    lignes += _section("Les salles existantes")
    for salle in cat.salles():
        lignes.append(f"  [{salle.id}]  {salle.nom}")

    lignes += _pied(base, [
        ("Le plan du musee :", "/"),
        ("La visite guidee :", "/visite"),
    ])
    return lignes


# --- Detection du client et routage texte -----------------------------------


def veut_du_texte(request: Request) -> bool:
    """Decide si ce client prefere du texte brut au HTML."""
    if request.query_params.get("texte") in ("1", "oui", "true"):
        return True

    agent = request.headers.get("user-agent", "").lower()
    if any(agent.startswith(prefixe) or prefixe in agent for prefixe in AGENTS_TEXTE):
        return True

    accept = request.headers.get("accept", "")
    if "text/plain" in accept:
        return True
    # Un Accept explicite qui ne veut ni HTML ni n'importe quoi : du texte.
    if accept and "text/html" not in accept and "*/*" not in accept:
        return True

    return False


def chemin_reserve(chemin: str) -> bool:
    return chemin.strip("/").split("/", 1)[0] in PREFIXES_INTACTS


def rendu(lignes: list[str]) -> str:
    """Assemble les lignes en coupant tout ce qui depasserait 80 colonnes."""
    sortie = []
    for ligne in lignes:
        ligne = ligne.rstrip()
        while largeur(ligne) > 80:
            ligne = ligne[:-1]
        sortie.append(ligne)
    return "\n".join(sortie) + "\n"


def reponse(request: Request) -> PlainTextResponse | None:
    """Renvoie la page texte si ce client en veut une, sinon None.

    None signifie "continue le traitement normal" : le navigateur recoit
    son HTML, l'API son JSON.
    """
    if not veut_du_texte(request):
        return None

    chemin = request.url.path.strip("/")
    if chemin_reserve(chemin):
        return None

    cat = catalogue()
    base = str(request.base_url).rstrip("/")
    segments = chemin.split("/") if chemin else []
    code = 200

    if not segments:
        lignes = page_accueil(cat, base)
    elif segments[0] == "visite":
        lignes = page_visite(cat, base)
    elif segments[0] == "aleatoire":
        lignes = page_oeuvre(cat, random.choice(cat.oeuvres()), base)
    elif segments[0] == "salles" and len(segments) == 1:
        lignes = page_accueil(cat, base)
    elif segments[0] == "salles" and (salle := cat.salle(segments[1])):
        lignes = page_salle(cat, salle, base)
    elif segments[0] == "oeuvres" and len(segments) == 1:
        lignes = page_visite(cat, base)
    elif segments[0] == "oeuvres" and (oeuvre := cat.oeuvre(segments[1])):
        lignes = page_oeuvre(cat, oeuvre, base)
    else:
        lignes = page_introuvable(cat, chemin, base)
        code = 404

    return PlainTextResponse(
        rendu(lignes),
        status_code=code,
        media_type="text/plain; charset=utf-8",
    )
