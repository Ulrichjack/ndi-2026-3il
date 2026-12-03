"""Console d'administration des erreurs, sur /admin/logs.

Page HTML autonome : aucune ressource externe, aucun traceur. Elle doit
permettre a un administrateur de comprendre en quelques minutes ce qui
s'est passe, quel composant est en cause, et quoi faire.
"""

from __future__ import annotations

import html
import os
import secrets
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import HTMLResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials

from . import logs

router = APIRouter(prefix="/admin", tags=["admin"])
securite = HTTPBasic()

# Acces de demonstration, communique au jury. Surchargeable par variables
# d'environnement pour ne pas figer un secret dans le depot.
IDENTIFIANT = os.environ.get("ADMIN_USER", "demo")
MOT_DE_PASSE = os.environ.get("ADMIN_PASSWORD", "nuitinfo2026")


def verifie_acces(identifiants: HTTPBasicCredentials = Depends(securite)) -> str:
    """Comparaison a temps constant : ne renseigne pas sur le secret."""
    bon_nom = secrets.compare_digest(identifiants.username, IDENTIFIANT)
    bon_mdp = secrets.compare_digest(identifiants.password, MOT_DE_PASSE)
    if not (bon_nom and bon_mdp):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acces refuse",
            headers={"WWW-Authenticate": "Basic"},
        )
    return identifiants.username


def e(valeur: Any) -> str:
    """Echappe pour le HTML.

    Indispensable : un message d'erreur peut contenir du code envoye par un
    visiteur. Sans echappement, il s'executerait dans cette console.
    """
    return html.escape(str(valeur if valeur is not None else ""))


def _moment(horodatage: str) -> str:
    try:
        return datetime.fromisoformat(horodatage).strftime("%d/%m %H:%M:%S")
    except (ValueError, TypeError):
        return e(horodatage)


STYLE = """
:root {
  --fond: #14161c; --carte: #1c1f27; --bord: #2c313d;
  --texte: #e7e9ee; --doux: #9aa3b2;
  --erreur: #ff6b6b; --alerte: #f2a93b; --info: #4dabf7; --ok: #3bb273;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--fond); color: var(--texte);
  font: 15px/1.5 system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
header { padding: 1.2rem 1.5rem; border-bottom: 1px solid var(--bord);
  display: flex; flex-wrap: wrap; gap: 1rem; align-items: baseline; }
h1 { font-size: 1.2rem; margin: 0; }
h2 { font-size: .95rem; margin: 0 0 .6rem; color: var(--doux);
  text-transform: uppercase; letter-spacing: .06em; }
main { padding: 1.5rem; max-width: 1400px; margin: 0 auto; }
.grille { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  margin-bottom: 1.5rem; }
.carte { background: var(--carte); border: 1px solid var(--bord);
  border-radius: 10px; padding: 1rem; }
.nombre { font-size: 1.8rem; font-weight: 700; }
form { background: var(--carte); border: 1px solid var(--bord); border-radius: 10px;
  padding: 1rem; margin-bottom: 1.5rem; display: flex; flex-wrap: wrap; gap: .8rem; align-items: end; }
label { display: block; font-size: .8rem; color: var(--doux); margin-bottom: .25rem; }
input, select { background: var(--fond); color: var(--texte); border: 1px solid var(--bord);
  border-radius: 6px; padding: .5rem .6rem; font: inherit; min-width: 9rem; }
button { background: var(--info); color: #06131f; border: 0; border-radius: 6px;
  padding: .55rem 1.1rem; font: inherit; font-weight: 600; cursor: pointer; }
a { color: var(--info); }
table { width: 100%; border-collapse: collapse; background: var(--carte);
  border: 1px solid var(--bord); border-radius: 10px; overflow: hidden; }
th, td { padding: .6rem .7rem; text-align: left; border-bottom: 1px solid var(--bord);
  vertical-align: top; }
th { font-size: .78rem; text-transform: uppercase; letter-spacing: .05em; color: var(--doux); }
tr:last-child td { border-bottom: 0; }
code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .85em; }
pre { background: var(--fond); border: 1px solid var(--bord); border-radius: 8px;
  padding: .8rem; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
.etiquette { display: inline-block; padding: .1rem .5rem; border-radius: 999px;
  font-size: .74rem; font-weight: 700; }
.erreur { background: rgba(255,107,107,.18); color: var(--erreur); }
.alerte { background: rgba(242,169,59,.18); color: var(--alerte); }
.info   { background: rgba(77,171,247,.18); color: var(--info); }
.front  { background: rgba(155,93,229,.18); color: #b98cff; }
.back   { background: rgba(59,178,115,.18); color: var(--ok); }
.doux { color: var(--doux); }
.piste { border-left: 3px solid var(--alerte); padding: .7rem .9rem;
  background: rgba(242,169,59,.08); border-radius: 0 8px 8px 0; margin-top: .6rem; }
.vide { text-align: center; padding: 3rem 1rem; color: var(--doux); }
"""


def _page(titre: str, corps: str) -> HTMLResponse:
    return HTMLResponse(f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{e(titre)} - Chronos 2046</title>
<style>{STYLE}</style>
</head>
<body>
<header>
  <h1>Console des erreurs</h1>
  <span class="doux">Chronos 2046 &mdash; Nuit de l'Info 2026</span>
  <span style="margin-left:auto"><a href="/admin/logs">Toutes les erreurs</a></span>
</header>
<main>{corps}</main>
</body>
</html>""")


def _ligne_tableau(erreur: dict[str, Any]) -> str:
    return f"""<tr>
  <td class="doux"><code>{_moment(erreur['horodatage'])}</code></td>
  <td><span class="etiquette {e(erreur['niveau'])}">{e(erreur['niveau'])}</span></td>
  <td><span class="etiquette {e(erreur['source'])}">{e(erreur['source'])}</span></td>
  <td><code>{e(erreur['composant'])}</code></td>
  <td>{e(erreur['statut'] or '')}</td>
  <td>{e(erreur['message'][:140])}</td>
  <td><a href="/admin/logs/{erreur['id']}">ouvrir</a></td>
</tr>"""


@router.get("/logs", response_class=HTMLResponse, summary="Console des erreurs")
def console(
    _: str = Depends(verifie_acces),
    niveau: str = Query("", description="erreur, alerte ou info"),
    source: str = Query("", description="back ou front"),
    composant: str = Query(""),
    heures: int = Query(0, ge=0, le=720),
    texte: str = Query(""),
) -> HTMLResponse:
    erreurs = logs.recherche(
        niveau=niveau or None,
        source=source or None,
        composant=composant or None,
        depuis_heures=heures or None,
        texte=texte or None,
    )
    resume = logs.resume_derniere_heure()
    repetees = logs.repetitions()

    cartes = f"""<div class="carte"><h2>Total enregistre</h2>
        <div class="nombre">{logs.compte_total()}</div></div>
      <div class="carte"><h2>Derniere heure</h2>
        <div class="nombre">{sum(r['nombre'] for r in resume)}</div>
        <div class="doux">sur {len(resume)} composant(s)</div></div>"""

    if resume:
        lignes = "".join(
            f"<div><code>{e(r['composant'])}</code> "
            f"<span class='etiquette {e(r['source'])}'>{e(r['source'])}</span> "
            f"&mdash; <strong>{r['nombre']}</strong></div>"
            for r in resume[:6]
        )
        cartes += f'<div class="carte"><h2>Par composant (1 h)</h2>{lignes}</div>'

    if repetees:
        lignes = "".join(
            f"<div><strong>{r['nombre']}&times;</strong> <code>{e(r['composant'])}</code>"
            f"<br><span class='doux'>{e(r['message'][:70])}</span></div>"
            for r in repetees[:4]
        )
        cartes += (
            f'<div class="carte"><h2>Erreurs repetees</h2>{lignes}'
            f'<div class="doux" style="margin-top:.5rem">A traiter en priorite.</div></div>'
        )

    options_composants = "".join(
        f'<option value="{e(c)}"{" selected" if c == composant else ""}>{e(c)}</option>'
        for c in logs.composants_connus()
    )

    def choix(nom: str, valeurs: tuple[str, ...], actuel: str, libelle: str) -> str:
        options = '<option value="">tous</option>' + "".join(
            f'<option value="{v}"{" selected" if v == actuel else ""}>{v}</option>'
            for v in valeurs
        )
        return (f'<div><label for="{nom}">{libelle}</label>'
                f'<select id="{nom}" name="{nom}">{options}</select></div>')

    formulaire = f"""<form method="get" action="/admin/logs">
      {choix("niveau", logs.NIVEAUX, niveau, "Niveau")}
      {choix("source", logs.SOURCES, source, "Source")}
      <div><label for="composant">Composant</label>
        <select id="composant" name="composant">
          <option value="">tous</option>{options_composants}</select></div>
      <div><label for="heures">Periode</label>
        <select id="heures" name="heures">
          <option value="0">tout</option>
          <option value="1"{" selected" if heures == 1 else ""}>1 heure</option>
          <option value="6"{" selected" if heures == 6 else ""}>6 heures</option>
          <option value="24"{" selected" if heures == 24 else ""}>24 heures</option>
        </select></div>
      <div><label for="texte">Recherche</label>
        <input id="texte" name="texte" value="{e(texte)}" placeholder="message, route, trace"></div>
      <button type="submit">Filtrer</button>
    </form>"""

    if erreurs:
        tableau = f"""<table>
          <thead><tr><th>Quand</th><th>Niveau</th><th>Source</th><th>Composant</th>
            <th>Statut</th><th>Message</th><th></th></tr></thead>
          <tbody>{"".join(_ligne_tableau(x) for x in erreurs)}</tbody></table>"""
    else:
        tableau = """<div class="carte vide">
          <p>Aucune erreur ne correspond.</p>
          <p>Pour en declencher une : <code>curl -i /api/demo/erreur</code></p></div>"""

    return _page("Console des erreurs",
                 f'<div class="grille">{cartes}</div>{formulaire}{tableau}')


@router.get("/logs/{identifiant}", response_class=HTMLResponse, summary="Detail")
def detail(identifiant: int, _: str = Depends(verifie_acces)) -> HTMLResponse:
    erreur = logs.par_identifiant(identifiant)
    if erreur is None:
        raise HTTPException(status_code=404, detail="Erreur introuvable")

    voisines = (
        logs.recherche(request_id=erreur["request_id"])
        if erreur["request_id"]
        else []
    )

    champs = "".join(
        f"<tr><th>{e(libelle)}</th><td><code>{e(erreur[cle])}</code></td></tr>"
        for libelle, cle in (
            ("Horodatage", "horodatage"), ("Niveau", "niveau"),
            ("Source", "source"), ("Composant", "composant"),
            ("Route", "route"), ("Methode", "methode"),
            ("Statut", "statut"), ("Identifiant de requete", "request_id"),
            ("Empreinte", "empreinte"), ("Client", "user_agent"),
        )
        if erreur[cle] not in (None, "")
    )

    trace = (f"<h2>Trace</h2><pre>{e(erreur['trace'])}</pre>"
             if erreur["trace"] else "")

    liees = ""
    if len(voisines) > 1:
        liens = "".join(
            f"<li><a href='/admin/logs/{v['id']}'>{e(v['composant'])} &mdash; "
            f"{e(v['message'][:60])}</a></li>"
            for v in voisines if v["id"] != erreur["id"]
        )
        liees = f"<h2>Meme requete</h2><ul>{liens}</ul>"

    corps = f"""
      <p><a href="/admin/logs">&larr; Retour</a></p>
      <div class="carte">
        <h2>Message</h2>
        <p style="font-size:1.05rem">{e(erreur['message'])}</p>
        <div class="piste"><strong>Que faire ?</strong><br>{e(logs.piste(erreur))}</div>
      </div>
      <div class="carte" style="margin-top:1rem">
        <h2>Contexte</h2><table>{champs}</table>
      </div>
      <div class="carte" style="margin-top:1rem">{trace}{liees}</div>"""
    return _page(f"Erreur {identifiant}", corps)
