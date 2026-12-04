"""Point d'entree de l'application.

Un seul serveur sert tout : l'API JSON sous /api, le jeu du pingouin sous
/pingouin, et le build React pour tout le reste (avec repli SPA).
"""

from __future__ import annotations

import json
import os
import re
import sys
import traceback
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import parse_qs
from xml.sax.saxutils import escape as echappe_xml

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import (
    FileResponse,
    JSONResponse,
    PlainTextResponse,
    RedirectResponse,
)
from fastapi.staticfiles import StaticFiles

from app import curl_view, data, logs, votes
from app.admin import router as admin_router
from app.api import router as api_router

BACK_DIR = Path(__file__).resolve().parent
REPO_DIR = BACK_DIR.parent

FRONT_DIST = Path(os.environ.get("FRONT_DIST") or REPO_DIR / "front" / "dist")
PINGOUIN_DIR = Path(os.environ.get("PINGOUIN_DIR") or REPO_DIR / "pingouin")
# Demonstration du loader Litha : la fiche du defi exige une page en ligne.
LITHA_DIR = Path(os.environ.get("LITHA_DIR") or REPO_DIR / "litha-loader")

# Prefixes qui ne doivent jamais tomber dans le repli SPA : une URL /api
# inconnue doit renvoyer une 404, pas la page React.
PREFIXES_RESERVES = ("api", "admin", "pingouin", "litha", "docs", "redoc",
                     "openapi.json")


@asynccontextmanager
async def demarrage(app: FastAPI):
    """Charge et valide musee.json une fois, au demarrage.

    Si le fichier est casse on s'arrete ici avec un message lisible, plutot
    que de servir des donnees incoherentes a tout le monde.
    """
    try:
        catalogue = data.recharge()
    except data.DonneesInvalides as err:
        print(f"\n[ERREUR] Donnees du musee invalides :\n{err}\n", file=sys.stderr)
        raise
    logs.initialise()
    votes.initialise()
    print(
        f"[OK] {catalogue.musee.nom} : {len(catalogue.salles())} salles, "
        f"{len(catalogue.oeuvres())} oeuvres, {len(catalogue.parcours())} etapes de visite"
    )
    yield


app = FastAPI(
    title="Chronos 2046 - Le musee des reussites de l'Humanite",
    description=(
        "API du musee en ligne des inventions et decouvertes de 2006 a 2046. "
        "Nuit de l'Info 2026, equipe Les Spectres d'Hades (3iL Ingenieurs)."
    ),
    version="1.0.0",
    lifespan=demarrage,
)

def _composant(chemin: str) -> str:
    """Nomme la partie de l'application concernee, pour filtrer les erreurs.

    /api/salles/pizza -> api.salles    /visite -> site.visite
    """
    morceaux = [m for m in chemin.strip("/").split("/") if m][:2]
    if not morceaux:
        return "site.accueil"
    if morceaux[0] == "api":
        return "api." + (morceaux[1] if len(morceaux) > 1 else "racine")
    return "site." + morceaux[0]


@app.middleware("http")
async def journalise(request: Request, call_next):
    """Donne un identifiant a chaque requete et enregistre ce qui echoue.

    L'identifiant part dans l'en-tete X-Request-ID de la reponse et se
    retrouve tel quel dans /admin/logs : en partant d'une erreur vue par un
    utilisateur, on remonte a la trace complete en une recherche.
    """
    request_id = uuid.uuid4().hex[:12]
    request.state.request_id = request_id
    chemin = request.url.path

    try:
        reponse = await call_next(request)
    except Exception as erreur:  # noqa: BLE001 - on journalise puis on repond proprement
        logs.enregistre(
            message=f"{type(erreur).__name__}: {erreur}",
            niveau="erreur",
            source="back",
            composant=_composant(chemin),
            route=chemin,
            methode=request.method,
            statut=500,
            trace="".join(traceback.format_exception(erreur)),
            user_agent=request.headers.get("user-agent"),
            request_id=request_id,
        )
        return JSONResponse(
            status_code=500,
            content={
                "detail": "Erreur interne du serveur.",
                "request_id": request_id,
                "aide": "Communiquez cet identifiant : il permet de retrouver "
                        "la trace complete dans /admin/logs.",
            },
            headers={"X-Request-ID": request_id},
        )

    # Les erreurs geres (404, 422...) ne levent pas d'exception : on les
    # reconnait a leur code de statut.
    if reponse.status_code >= 400:
        logs.enregistre(
            message=f"HTTP {reponse.status_code} sur {chemin}",
            niveau="erreur" if reponse.status_code >= 500 else "alerte",
            source="back",
            composant=_composant(chemin),
            route=chemin,
            methode=request.method,
            statut=reponse.status_code,
            user_agent=request.headers.get("user-agent"),
            request_id=request_id,
        )

    reponse.headers["X-Request-ID"] = request_id
    return reponse


@app.middleware("http")
async def repond_aux_requetes_head(request: Request, call_next):
    """Traite une requete HEAD comme un GET.

    FastAPI, contrairement a Starlette dont il derive, n'ajoute pas HEAD aux
    routes declarees en GET. Or les superviseurs (UptimeRobot), les health
    checkers et les robots d'indexation interrogent en HEAD : sans cela ils
    recoivent un 405 et concluent que le site est hors ligne alors qu'il
    repond parfaitement aux vrais visiteurs.

    Enregistre apres le middleware de vue, donc execute avant lui : la
    conversion a lieu en amont de tout le reste.
    """
    if request.method == "HEAD":
        request.scope["method"] = "GET"
    return await call_next(request)


@app.middleware("http")
async def vue_selon_le_client(request: Request, call_next):
    """Sert la version texte aux clients en ligne de commande.

    curl, wget et HTTPie recoivent une page texte de 80 colonnes ; les
    navigateurs continuent de recevoir le site React. Les prefixes /api,
    /admin, /pingouin et /docs gardent leur comportement normal, pour que
    l'API reponde toujours du JSON, meme a curl.
    """
    reponse_texte = curl_view.reponse(request)
    if reponse_texte is not None:
        return reponse_texte
    return await call_next(request)


app.include_router(api_router)
app.include_router(admin_router)

if PINGOUIN_DIR.is_dir():
    @app.api_route("/pingouin", methods=["GET", "HEAD"], include_in_schema=False)
    def accueil_pingouin():
        return RedirectResponse("/pingouin/", status_code=308)

    app.mount("/pingouin", StaticFiles(directory=PINGOUIN_DIR, html=True), name="pingouin")

# Demonstration du loader Litha : la fiche du defi exige une page en ligne.
# /litha/paquet expose le code source du paquet npm, pour qui veut le lire
# sans passer par une installation.
if (LITHA_DIR / "demo").is_dir():

    @app.api_route("/litha", methods=["GET", "HEAD"], include_in_schema=False)
    def accueil_litha():
        return RedirectResponse("/litha/", status_code=308)

    if (LITHA_DIR / "src").is_dir():
        app.mount("/litha/paquet", StaticFiles(directory=LITHA_DIR / "src"), name="litha-src")
    app.mount("/litha", StaticFiles(directory=LITHA_DIR / "demo", html=True), name="litha")


# En-tetes de securite appliques a toutes les reponses. La politique de
# contenu autorise le style en ligne, que Vite et la console des erreurs
# produisent, mais interdit tout script ou toute connexion vers l'exterieur.
CSP = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "font-src 'self' data:; "
    "connect-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'self'; "
    "frame-ancestors 'none'"
)

EN_TETES_SECURITE = {
    "Content-Security-Policy": CSP,
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
}


@app.middleware("http")
async def entetes_de_securite(request: Request, call_next):
    """Durcit chaque reponse : pas de script externe, pas d'inclusion en
    cadre, pas de deduction de type de contenu, HTTPS obligatoire."""
    reponse = await call_next(request)
    for nom, valeur in EN_TETES_SECURITE.items():
        reponse.headers.setdefault(nom, valeur)
    return reponse


def _adresse(request: Request) -> str | None:
    """Adresse du visiteur, meme derriere le proxy de l'hebergeur."""
    transmise = request.headers.get("x-forwarded-for")
    if transmise:
        return transmise.split(",")[0].strip()
    return request.client.host if request.client else None


@app.post("/vote", include_in_schema=False)
async def enregistre_un_vote(request: Request):
    """Seule action du musee qui modifie l'etat.

    Accepte un formulaire (curl -d "oeuvre=...") comme du JSON (le front).
    Repond en texte a un client terminal, en JSON a un navigateur : la
    meme action, servie dans les deux langages.
    """
    brut = (await request.body()).decode("utf-8", errors="replace")
    type_contenu = request.headers.get("content-type", "")

    identifiant = ""
    if "application/json" in type_contenu:
        try:
            identifiant = str(json.loads(brut or "{}").get("oeuvre", ""))
        except json.JSONDecodeError:
            identifiant = ""
    else:
        champs = parse_qs(brut)
        identifiant = (champs.get("oeuvre") or champs.get("id") or [""])[0]
    identifiant = identifiant.strip()

    cat = data.catalogue()
    oeuvre = cat.oeuvre(identifiant)
    en_texte = curl_view.veut_du_texte(request)

    if oeuvre is None:
        exemple = cat.parcours()[0].id
        if en_texte:
            lignes = curl_view.page_introuvable_vote(cat, identifiant, str(request.base_url).rstrip("/"))
            return PlainTextResponse(
                curl_view.rendu(lignes),
                status_code=404,
                media_type="text/plain; charset=utf-8",
            )
        raise HTTPException(
            status_code=404,
            detail=f"Oeuvre inconnue : '{identifiant}'. Exemple : oeuvre={exemple}",
        )

    accepte, message = votes.vote(oeuvre.id, _adresse(request))

    if en_texte:
        lignes = curl_view.page_vote_enregistre(
            cat, oeuvre, str(request.base_url).rstrip("/"), accepte, message
        )
        return PlainTextResponse(
            curl_view.rendu(lignes),
            status_code=201 if accepte else 200,
            media_type="text/plain; charset=utf-8",
        )

    return JSONResponse(
        status_code=201 if accepte else 200,
        content={
            "accepte": accepte,
            "message": message,
            "oeuvre": oeuvre.id,
            "voix": votes.voix(oeuvre.id),
            "classement": votes.classement(10),
        },
    )


@app.get("/robots.txt", include_in_schema=False)
def robots(request: Request) -> PlainTextResponse:
    """Sans cette route, le repli SPA renvoyait la page d'accueil aux
    robots d'indexation, qui lisaient du texte au lieu de directives."""
    return PlainTextResponse(
        "User-agent: *\n"
        "Allow: /\n"
        "Disallow: /admin/\n"
        "Disallow: /api/demo/\n"
        "\n"
        f"Sitemap: {_adresse_du_site(request)}/sitemap.xml\n",
        media_type="text/plain; charset=utf-8",
    )


@app.get("/llms.txt", include_in_schema=False)
def llms() -> PlainTextResponse:
    """Presentation du musee pour les agents automatiques.

    Meme principe que la vue curl : le musee doit rester consultable sans
    navigateur, y compris par un programme.
    """
    cat = data.catalogue()
    salles = "\n".join(
        f"- [{s.nom}](/salles/{s.id}) : {s.description}" for s in cat.salles()
    )
    return PlainTextResponse(
        f"""# {cat.musee.nom}

> {cat.musee.accroche} Musee en ligne des inventions, decouvertes et
> aventures humaines de 2006 a 2046, realise pendant la Nuit de l'Info 2026
> par l'equipe Les Spectres d'Hades (3iL Ingenieurs).

Le musee compte {len(cat.salles())} salles, {len(cat.oeuvres())} oeuvres et une
visite guidee de {len(cat.parcours())} etapes. Les oeuvres jusqu'a 2021 sont
reelles ; les suivantes sont imaginees a partir des recherches en cours.

Toutes les adresses ci-dessous repondent en texte brut a un client sans
navigateur (curl, wget, agent automatique) et en HTML a un navigateur.

## Salles

{salles}

## Parcours

- [Visite guidee](/visite) : les {len(cat.parcours())} etapes dans l'ordre du temps
- [Une oeuvre au hasard](/aleatoire)

## Donnees structurees (JSON)

- [Tout le musee](/api/musee)
- [Les salles](/api/salles)
- [Les oeuvres](/api/oeuvres)
- [La visite guidee](/api/parcours)
- [Documentation de l'API](/docs)

## Licence

MIT. Code et contenu librement reutilisables.
Depot : https://github.com/Ulrichjack/ndi-2026-3il
""",
        media_type="text/plain; charset=utf-8",
    )


# Une adresse de site acceptable : schema, nom d'hote, port facultatif.
# Rien d'autre ne peut entrer dans la reponse.
ADRESSE_VALIDE = re.compile(r"^https?://[A-Za-z0-9](?:[A-Za-z0-9.\-]{0,252})(?::\d{1,5})?$")

SITE_URL = os.environ.get("SITE_URL", "https://chronos-2046.onrender.com")


def _adresse_du_site(request: Request) -> str:
    """Adresse publique du musee, validee avant tout usage.

    request.base_url derive de l'en-tete Host, que le client controle.
    L'inserer tel quel dans une reponse permettrait d'y injecter du
    contenu arbitraire. On n'accepte donc qu'une adresse conforme au
    motif ci-dessus, et on retombe sinon sur l'adresse configuree.
    """
    candidate = str(request.base_url).rstrip("/")
    if ADRESSE_VALIDE.fullmatch(candidate):
        return candidate
    return SITE_URL


@app.get("/sitemap.xml", include_in_schema=False)
def sitemap(request: Request) -> PlainTextResponse:
    cat = data.catalogue()
    base = _adresse_du_site(request)

    chemins = ["/", "/visite", "/votes"]
    chemins += [f"/salles/{s.id}" for s in cat.salles()]
    chemins += [f"/oeuvres/{o.id}" for o in cat.oeuvres()]

    # Echappement XML en plus de la validation : les identifiants viennent
    # du fichier de contenu, on ne les suppose pas inoffensifs.
    entrees = "".join(
        f"<url><loc>{echappe_xml(base + chemin)}</loc></url>" for chemin in chemins
    )
    return PlainTextResponse(
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f"{entrees}</urlset>",
        media_type="application/xml",
    )


@app.get("/{chemin:path}", include_in_schema=False)
def front(chemin: str):
    """Sert le build React, avec repli SPA sur index.html.

    react-router gere les URL cote navigateur : une URL comme /salles/energie
    n'existe pas sur le disque, il faut donc renvoyer index.html et laisser
    le routeur faire le reste.
    """
    premier_segment = chemin.split("/", 1)[0]
    if premier_segment in PREFIXES_RESERVES:
        raise HTTPException(status_code=404, detail=f"Route inconnue : /{chemin}")

    index = FRONT_DIST / "index.html"
    if not index.is_file():
        raise HTTPException(
            status_code=503,
            detail="Le front n'est pas construit. Lance 'npm run build' dans front/, "
            "ou utilise 'npm run dev' sur le port 5173 pendant le developpement.",
        )

    # Un fichier reel du build (JS, CSS, image) est servi tel quel ; sinon, SPA.
    if chemin:
        fichier = (FRONT_DIST / chemin).resolve()
        if fichier.is_file() and fichier.is_relative_to(FRONT_DIST.resolve()):
            return FileResponse(fichier)

    return FileResponse(index)
