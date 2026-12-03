"""Enregistrement et consultation des erreurs.

Objectif du defi : en quelques minutes, un administrateur doit savoir ce
qui s'est passe, quel composant est en cause, et avoir de quoi corriger
ou transmettre.

Stockage SQLite : un seul fichier, aucun serveur a administrer, inclus
dans Python. Le disque de l'hebergeur etant ephemere, les erreurs sont
conservees le temps de la demonstration, pas indefiniment.
"""

from __future__ import annotations

import hashlib
import os
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

BACK_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get("LOGS_DB") or BACK_DIR / "data" / "logs.db")

NIVEAUX = ("erreur", "alerte", "info")
SOURCES = ("back", "front")

# Un ecran de console affiche au plus ce nombre de lignes.
LIMITE_PAR_DEFAUT = 100

_verrou = threading.Lock()
_initialisee = False

SCHEMA = """
CREATE TABLE IF NOT EXISTS erreurs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    horodatage  TEXT    NOT NULL,
    niveau      TEXT    NOT NULL,
    source      TEXT    NOT NULL,
    composant   TEXT    NOT NULL,
    route       TEXT,
    methode     TEXT,
    statut      INTEGER,
    message     TEXT    NOT NULL,
    trace       TEXT,
    user_agent  TEXT,
    request_id  TEXT,
    empreinte   TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_horodatage ON erreurs (horodatage DESC);
CREATE INDEX IF NOT EXISTS idx_request_id ON erreurs (request_id);
CREATE INDEX IF NOT EXISTS idx_empreinte  ON erreurs (empreinte);
CREATE INDEX IF NOT EXISTS idx_composant  ON erreurs (composant);
"""


@contextmanager
def _connexion() -> Iterator[sqlite3.Connection]:
    """Une connexion par operation : SQLite est rapide, et c'est sans piege
    avec les threads d'uvicorn."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connexion = sqlite3.connect(DB_PATH, timeout=5)
    connexion.row_factory = sqlite3.Row
    try:
        yield connexion
        connexion.commit()
    finally:
        connexion.close()


def initialise(chemin: Path | None = None) -> None:
    """Cree la base si besoin. Appele au demarrage de l'application."""
    global _initialisee, DB_PATH
    with _verrou:
        if chemin is not None:
            DB_PATH = Path(chemin)
            _initialisee = False
        if _initialisee:
            return
        with _connexion() as connexion:
            connexion.executescript(SCHEMA)
            # WAL : lectures et ecritures simultanees sans blocage.
            connexion.execute("PRAGMA journal_mode=WAL")
        _initialisee = True


def _empreinte(composant: str, message: str, trace: str | None) -> str:
    """Identifie les erreurs identiques pour pouvoir les regrouper.

    Fondee sur la trace quand elle existe : deux occurrences du meme bug
    ont la meme empreinte meme si l'URL appelee differe.
    """
    base = f"{composant}|{(trace or message).strip()[:800]}"
    return hashlib.sha256(base.encode("utf-8")).hexdigest()[:16]


def enregistre(
    *,
    message: str,
    niveau: str = "erreur",
    source: str = "back",
    composant: str = "inconnu",
    route: str | None = None,
    methode: str | None = None,
    statut: int | None = None,
    trace: str | None = None,
    user_agent: str | None = None,
    request_id: str | None = None,
) -> int:
    """Enregistre une erreur et renvoie son identifiant.

    Ne leve jamais : un probleme d'enregistrement ne doit pas transformer
    une erreur geree en panne du site.
    """
    try:
        initialise()
        niveau = niveau if niveau in NIVEAUX else "erreur"
        source = source if source in SOURCES else "back"
        with _connexion() as connexion:
            curseur = connexion.execute(
                """INSERT INTO erreurs (horodatage, niveau, source, composant,
                       route, methode, statut, message, trace, user_agent,
                       request_id, empreinte)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
                (
                    datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    niveau,
                    source,
                    composant[:120],
                    route,
                    methode,
                    statut,
                    message[:2000],
                    trace[:20000] if trace else None,
                    user_agent[:300] if user_agent else None,
                    request_id,
                    _empreinte(composant, message, trace),
                ),
            )
            return int(curseur.lastrowid or 0)
    except Exception:  # noqa: BLE001 - journaliser ne doit jamais casser le site
        return 0


def recherche(
    *,
    niveau: str | None = None,
    source: str | None = None,
    composant: str | None = None,
    depuis_heures: int | None = None,
    texte: str | None = None,
    request_id: str | None = None,
    limite: int = LIMITE_PAR_DEFAUT,
) -> list[dict[str, Any]]:
    """Les erreurs les plus recentes correspondant aux filtres."""
    initialise()
    conditions: list[str] = []
    valeurs: list[Any] = []

    if niveau:
        conditions.append("niveau = ?")
        valeurs.append(niveau)
    if source:
        conditions.append("source = ?")
        valeurs.append(source)
    if composant:
        conditions.append("composant = ?")
        valeurs.append(composant)
    if request_id:
        conditions.append("request_id = ?")
        valeurs.append(request_id)
    if depuis_heures:
        limite_temps = datetime.now(timezone.utc) - timedelta(hours=depuis_heures)
        conditions.append("horodatage >= ?")
        valeurs.append(limite_temps.isoformat(timespec="seconds"))
    if texte:
        conditions.append("(message LIKE ? OR trace LIKE ? OR route LIKE ?)")
        valeurs += [f"%{texte}%"] * 3

    ou = (" WHERE " + " AND ".join(conditions)) if conditions else ""
    with _connexion() as connexion:
        lignes = connexion.execute(
            f"SELECT * FROM erreurs{ou} ORDER BY id DESC LIMIT ?",
            (*valeurs, max(1, min(limite, 500))),
        ).fetchall()
    return [dict(ligne) for ligne in lignes]


def par_identifiant(identifiant: int) -> dict[str, Any] | None:
    initialise()
    with _connexion() as connexion:
        ligne = connexion.execute(
            "SELECT * FROM erreurs WHERE id = ?", (identifiant,)
        ).fetchone()
    return dict(ligne) if ligne else None


def resume_derniere_heure() -> list[dict[str, Any]]:
    """Combien d'erreurs, par composant, sur la derniere heure."""
    initialise()
    depuis = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat(
        timespec="seconds"
    )
    with _connexion() as connexion:
        lignes = connexion.execute(
            """SELECT composant, source, COUNT(*) AS nombre,
                      MAX(horodatage) AS derniere
               FROM erreurs WHERE horodatage >= ?
               GROUP BY composant, source ORDER BY nombre DESC""",
            (depuis,),
        ).fetchall()
    return [dict(ligne) for ligne in lignes]


def repetitions() -> list[dict[str, Any]]:
    """Les erreurs identiques qui reviennent : a traiter en priorite."""
    initialise()
    with _connexion() as connexion:
        lignes = connexion.execute(
            """SELECT empreinte, composant, message, COUNT(*) AS nombre,
                      MAX(horodatage) AS derniere, MAX(id) AS dernier_id
               FROM erreurs GROUP BY empreinte
               HAVING nombre > 1 ORDER BY nombre DESC LIMIT 10"""
        ).fetchall()
    return [dict(ligne) for ligne in lignes]


def composants_connus() -> list[str]:
    initialise()
    with _connexion() as connexion:
        lignes = connexion.execute(
            "SELECT DISTINCT composant FROM erreurs ORDER BY composant"
        ).fetchall()
    return [ligne["composant"] for ligne in lignes]


def compte_total() -> int:
    initialise()
    with _connexion() as connexion:
        return int(connexion.execute("SELECT COUNT(*) FROM erreurs").fetchone()[0])


def vide() -> None:
    """Efface tout. Reserve aux tests."""
    initialise()
    with _connexion() as connexion:
        connexion.execute("DELETE FROM erreurs")


# --- Aide au diagnostic -----------------------------------------------------

PISTES: tuple[tuple[str, str], ...] = (
    (
        "404",
        "L'adresse demandee n'existe pas. Verifier l'identifiant utilise "
        "(une salle ou une oeuvre a pu etre renommee dans musee.json), et "
        "les liens du front qui pointent vers cette adresse.",
    ),
    (
        "validation",
        "Les donnees envoyees ne respectent pas le format attendu. Comparer "
        "le corps de la requete avec le modele Pydantic correspondant : le "
        "message nomme le champ fautif.",
    ),
    (
        "donnees",
        "musee.json ne respecte pas le format. Lancer 'pytest "
        "tests/test_donnees.py' dans back/ : le message nomme le champ en "
        "cause. Causes frequentes : identifiant duplique, salle inexistante, "
        "etape de visite pointant vers une oeuvre supprimee.",
    ),
    (
        "reseau",
        "Le front n'a pas pu joindre l'API. Verifier que le back repond "
        "(curl /api/salles), puis la console du navigateur pour une erreur "
        "CORS ou une URL mal formee.",
    ),
    (
        "500",
        "Erreur inattendue du serveur. La trace ci-dessous indique le fichier "
        "et la ligne. Reproduire en local avec le meme identifiant de requete.",
    ),
)


def piste(erreur: dict[str, Any]) -> str:
    """Que faire face a cette erreur : une phrase actionnable."""
    statut = erreur.get("statut")
    texte = f"{erreur.get('message', '')} {erreur.get('composant', '')}".lower()

    if statut == 404 or "404" in texte or "inconnu" in texte:
        return PISTES[0][1]
    if "validation" in texte or statut == 422:
        return PISTES[1][1]
    if "donnees" in texte or "musee.json" in texte or "invalide" in texte:
        return PISTES[2][1]
    if erreur.get("source") == "front" or "fetch" in texte or "network" in texte:
        return PISTES[3][1]
    return PISTES[4][1]
