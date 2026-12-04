"""Votes des visiteurs : quelle reussite de l'Humanite vous marque le plus.

Seule action du musee qui modifie l'etat. Elle est accessible depuis le
terminal comme depuis le navigateur, et son resultat se voit des deux
cotes : c'est l'interaction demandee par le defi "curl-moi ca".

Stockage SQLite, comme les journaux : un fichier, aucun serveur.
"""

from __future__ import annotations

import hashlib
import os
import sqlite3
import threading
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

BACK_DIR = Path(__file__).resolve().parent.parent
DB_PATH = Path(os.environ.get("VOTES_DB") or BACK_DIR / "data" / "votes.db")

# Sel du hachage des adresses : on ne conserve jamais une adresse en clair.
SEL = os.environ.get("VOTES_SEL", "chronos-2046")

_verrou = threading.Lock()
_initialisee = False

SCHEMA = """
CREATE TABLE IF NOT EXISTS votes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    oeuvre     TEXT NOT NULL,
    votant     TEXT NOT NULL,
    horodatage TEXT NOT NULL,
    UNIQUE (oeuvre, votant)
);
CREATE INDEX IF NOT EXISTS idx_votes_oeuvre ON votes (oeuvre);
"""


@contextmanager
def _connexion() -> Iterator[sqlite3.Connection]:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connexion = sqlite3.connect(DB_PATH, timeout=5)
    connexion.row_factory = sqlite3.Row
    try:
        yield connexion
        connexion.commit()
    finally:
        connexion.close()


def initialise(chemin: Path | None = None) -> None:
    global _initialisee, DB_PATH
    with _verrou:
        if chemin is not None:
            DB_PATH = Path(chemin)
            _initialisee = False
        if _initialisee:
            return
        with _connexion() as connexion:
            connexion.executescript(SCHEMA)
            connexion.execute("PRAGMA journal_mode=WAL")
        _initialisee = True


def _empreinte(adresse: str | None) -> str:
    """Identifie un votant sans conserver son adresse.

    Empeche de voter deux fois pour la meme oeuvre, sans stocker de donnee
    personnelle : seul un condense sale est enregistre.
    """
    return hashlib.sha256(f"{SEL}|{adresse or 'inconnu'}".encode()).hexdigest()[:24]


def vote(oeuvre: str, adresse: str | None) -> tuple[bool, str]:
    """Enregistre un vote. Renvoie (accepte, message)."""
    initialise()
    votant = _empreinte(adresse)
    try:
        with _connexion() as connexion:
            connexion.execute(
                "INSERT INTO votes (oeuvre, votant, horodatage) VALUES (?,?,?)",
                (oeuvre, votant, datetime.now(timezone.utc).isoformat(timespec="seconds")),
            )
        return True, "Vote enregistre."
    except sqlite3.IntegrityError:
        # La contrainte d'unicite a joue : ce votant a deja choisi cette oeuvre.
        return False, "Vous avez deja vote pour cette oeuvre."


def classement(limite: int = 10) -> list[dict[str, object]]:
    """Les oeuvres les plus citees, de la plus choisie a la moins choisie."""
    initialise()
    with _connexion() as connexion:
        lignes = connexion.execute(
            """SELECT oeuvre, COUNT(*) AS voix FROM votes
               GROUP BY oeuvre ORDER BY voix DESC, oeuvre ASC LIMIT ?""",
            (max(1, min(limite, 50)),),
        ).fetchall()
    return [dict(ligne) for ligne in lignes]


def voix(oeuvre: str) -> int:
    initialise()
    with _connexion() as connexion:
        ligne = connexion.execute(
            "SELECT COUNT(*) AS n FROM votes WHERE oeuvre = ?", (oeuvre,)
        ).fetchone()
    return int(ligne["n"])


def total() -> int:
    initialise()
    with _connexion() as connexion:
        return int(connexion.execute("SELECT COUNT(*) FROM votes").fetchone()[0])


def a_vote(oeuvre: str, adresse: str | None) -> bool:
    initialise()
    with _connexion() as connexion:
        ligne = connexion.execute(
            "SELECT 1 FROM votes WHERE oeuvre = ? AND votant = ?",
            (oeuvre, _empreinte(adresse)),
        ).fetchone()
    return ligne is not None


def vide() -> None:
    """Efface tout. Reserve aux tests."""
    initialise()
    with _connexion() as connexion:
        connexion.execute("DELETE FROM votes")
