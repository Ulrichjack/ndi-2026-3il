"""Defi curl : l'action qui modifie l'etat, visible des deux cotes."""

from __future__ import annotations

import re

import pytest

from app import votes

CURL = {"User-Agent": "curl/8.5.0"}
NAVIGATEUR = {"User-Agent": "Mozilla/5.0", "Accept": "text/html"}
ANSI = re.compile(r"\x1b\[[0-9;]*m")


def test_voter_depuis_un_terminal(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    reponse = client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)

    assert reponse.status_code == 201
    assert reponse.headers["content-type"] == "text/plain; charset=utf-8"
    assert votes.voix(oeuvre.id) == 1


def test_la_reponse_au_vote_montre_le_classement_mis_a_jour(client, catalogue):
    """Le defi demande que l'effet de l'action se voie immediatement."""
    oeuvre = catalogue.oeuvres()[0]
    texte = ANSI.sub("", client.post("/vote", data={"oeuvre": oeuvre.id},
                                     headers=CURL).text)
    assert "CLASSEMENT" in texte.upper()
    assert oeuvre.titre[:30] in texte
    assert "1 voix" in texte


def test_voter_depuis_le_navigateur_renvoie_du_json(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    reponse = client.post("/vote", json={"oeuvre": oeuvre.id}, headers=NAVIGATEUR)

    assert reponse.status_code == 201
    assert reponse.headers["content-type"].startswith("application/json")
    corps = reponse.json()
    assert corps["accepte"] is True
    assert corps["voix"] == 1
    assert corps["classement"][0]["oeuvre"] == oeuvre.id


def test_le_meme_visiteur_ne_vote_qu_une_fois_par_oeuvre(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)
    seconde = client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)

    assert seconde.status_code == 200
    assert "deja vote" in ANSI.sub("", seconde.text)
    assert votes.voix(oeuvre.id) == 1


def test_on_peut_voter_pour_plusieurs_oeuvres(client, catalogue):
    for oeuvre in catalogue.oeuvres()[:3]:
        client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)
    assert votes.total() == 3


def test_voter_pour_une_oeuvre_inconnue_explique_la_commande(client):
    reponse = client.post("/vote", data={"oeuvre": "nawak"}, headers=CURL)
    assert reponse.status_code == 404
    texte = ANSI.sub("", reponse.text)
    assert "nawak" in texte
    assert 'curl -d "oeuvre=' in texte


def test_un_vote_sans_oeuvre_est_refuse(client):
    assert client.post("/vote", data={}, headers=CURL).status_code == 404


def test_l_adresse_du_visiteur_n_est_jamais_stockee_en_clair(client, catalogue):
    """Seul un condense sale est conserve."""
    oeuvre = catalogue.oeuvres()[0]
    client.post("/vote", data={"oeuvre": oeuvre.id},
                headers={**CURL, "X-Forwarded-For": "203.0.113.42"})

    with votes._connexion() as connexion:
        ligne = connexion.execute("SELECT votant FROM votes").fetchone()
    assert "203.0.113.42" not in ligne["votant"]
    assert len(ligne["votant"]) == 24


# --- Le classement se voit des deux cotes ----------------------------------


def test_le_classement_apparait_dans_le_terminal(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)

    texte = ANSI.sub("", client.get("/votes", headers=CURL).text)
    assert oeuvre.titre[:30] in texte
    assert "1 voix" in texte


def test_le_classement_apparait_cote_web(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    client.post("/vote", json={"oeuvre": oeuvre.id})

    corps = client.get("/api/votes").json()
    assert corps["total"] == 1
    assert corps["classement"][0]["titre"] == oeuvre.titre


def test_la_fiche_d_une_oeuvre_affiche_ses_voix(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    client.post("/vote", data={"oeuvre": oeuvre.id}, headers=CURL)

    texte = ANSI.sub("", client.get(f"/oeuvres/{oeuvre.id}", headers=CURL).text)
    assert "1 visiteur" in texte
    assert f'curl -d "oeuvre={oeuvre.id}"' in texte


def test_l_accueil_annonce_le_vote(client):
    texte = ANSI.sub("", client.get("/", headers=CURL).text)
    assert 'curl -d "oeuvre=' in texte


# --- Couleurs ANSI ---------------------------------------------------------


@pytest.mark.parametrize("chemin", ["/", "/votes", "/visite"])
def test_les_couleurs_sont_actives_par_defaut(client, chemin):
    """Le jury restitue les couleurs : elles doivent etre la sans option."""
    assert "\x1b[" in client.get(chemin, headers=CURL).text


def test_le_parametre_couleur_0_retire_les_couleurs(client):
    assert "\x1b[" not in client.get("/?couleur=0", headers=CURL).text


@pytest.mark.parametrize("chemin", ["/", "/votes", "/visite", "/salles/energie"])
def test_les_couleurs_ne_font_pas_depasser_80_colonnes(client, chemin):
    """Les codes ANSI n'occupent aucune colonne : ils ne doivent pas
    compter dans la mesure, sinon les lignes seraient tronquees."""
    texte = client.get(chemin, headers=CURL).text
    assert max(len(ANSI.sub("", l)) for l in texte.split("\n")) <= 80


def test_un_vote_ne_passe_pas_par_la_vue_texte_en_get(client):
    """Le middleware de vue ne sert que des pages de lecture."""
    assert client.get("/vote", headers=CURL).status_code == 200
