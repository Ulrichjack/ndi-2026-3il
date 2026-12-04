"""Outils communs aux tests."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import main
from app import data, logs, votes

# Un musee minimal mais valide, point de depart des tests de validation.
# La salle "vide" existe sans contenir d'oeuvre : ce cas doit renvoyer une
# liste vide, pas une 404.
MUSEE_MINIMAL: dict = {
    "musee": {"nom": "Musee de test", "accroche": "Une accroche."},
    "salles": [
        {
            "id": "alpha",
            "nom": "Salle Alpha",
            "description": "Une description.",
            "emoji": "A",
            "couleur": "#112233",
        },
        {
            "id": "vide",
            "nom": "Salle Vide",
            "description": "Une description.",
            "emoji": "V",
            "couleur": "#445566",
        },
    ],
    "oeuvres": [
        {
            "id": "oeuvre-un",
            "salle": "alpha",
            "titre": "Oeuvre un",
            "annee": 2020,
            "inventeur": "Quelqu'un",
            "resume": "Un resume.",
            "histoire": "Une histoire.",
            "image": "un.webp",
            "alt": "Une description d'image.",
        }
    ],
    "parcours": ["oeuvre-un"],
}


@pytest.fixture
def ecrit_musee(tmp_path: Path):
    """Ecrit un musee sur mesure et renvoie son chemin.

    `modifie` recoit une copie du musee minimal et la casse comme on veut.
    """

    def _ecrit(modifie=None) -> Path:
        donnees = json.loads(json.dumps(MUSEE_MINIMAL))
        if modifie is not None:
            modifie(donnees)
        chemin = tmp_path / "musee.json"
        chemin.write_text(json.dumps(donnees, ensure_ascii=False), encoding="utf-8")
        return chemin

    return _ecrit


@pytest.fixture
def client():
    """Un client HTTP sur l'application, avec les vraies donnees.

    Entrer dans le TestClient declenche le demarrage de l'application, donc
    le chargement de musee.json.
    """
    with TestClient(main.app) as client:
        yield client


@pytest.fixture
def catalogue(client):
    """Le catalogue que l'application sert reellement pendant ce test.

    Depend de `client` volontairement : sinon on observerait une autre
    instance que celle utilisee par les routes, et un test pourrait passer
    pour de mauvaises raisons.
    """
    return data.catalogue()


@pytest.fixture(autouse=True)
def _bases_isolees(tmp_path_factory):
    """Chaque test ecrit dans ses propres bases.

    Sans cela, les tests rempliraient back/data/logs.db et les erreurs
    volontaires des uns fausseraient les comptages des autres.
    """
    logs.initialise(tmp_path_factory.mktemp("logs") / "logs.db")
    votes.initialise(tmp_path_factory.mktemp("votes") / "votes.db")
    yield


@pytest.fixture(autouse=True)
def _remet_les_vraies_donnees():
    """Un test qui charge un faux musee ne doit pas contaminer les suivants."""
    yield
    data.recharge()
