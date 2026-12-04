"""Defi "curl-moi ca" : le meme site en HTML et en texte 80 colonnes."""

from __future__ import annotations

import re

import pytest
from fastapi.testclient import TestClient

import main
from app import curl_view, data

CURL = {"User-Agent": "curl/8.5.0"}
NAVIGATEUR = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/133.0",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

PAGES = ["/", "/visite", "/salles/energie", "/salles/hasards", "/aleatoire",
         "/page-inexistante"]

# Les couleurs sont actives par defaut : on les retire avant de comparer
# du texte.
ANSI_TEST = re.compile(r"\x1b\[[0-9;]*m")


# --- La contrainte du defi : 80 colonnes ------------------------------------


@pytest.mark.parametrize("chemin", PAGES)
def test_aucune_ligne_ne_depasse_80_colonnes(client, chemin):
    texte = client.get(chemin, headers=CURL).text
    lignes = texte.split("\n")
    assert max(curl_view.largeur(ligne) for ligne in lignes) <= 80


def test_80_colonnes_sur_toutes_les_oeuvres_et_toutes_les_salles(client, catalogue):
    """Une oeuvre au texte plus long ne doit pas casser la mise en page."""
    chemins = [f"/salles/{s.id}" for s in catalogue.salles()]
    chemins += [f"/oeuvres/{o.id}" for o in catalogue.oeuvres()]
    for chemin in chemins:
        texte = client.get(chemin, headers=CURL).text
        trop_large = [l for l in texte.split("\n") if curl_view.largeur(l) > 80]
        assert not trop_large, f"{chemin} : {trop_large}"


def test_la_largeur_compte_les_caracteres_a_deux_colonnes():
    """len() ne suffit pas : un emoji occupe deux colonnes a l'ecran."""
    assert curl_view.largeur("abc") == 3
    assert curl_view.largeur("⚡") == 2
    assert curl_view.largeur("a⚡b") == 4


# --- Detection du client ----------------------------------------------------


@pytest.mark.parametrize(
    "agent",
    ["curl/8.5.0", "Wget/1.21.4", "HTTPie/3.2.2", "curl/7.81.0-DEV"],
)
def test_les_clients_en_ligne_de_commande_recoivent_du_texte(client, agent):
    reponse = client.get("/", headers={"User-Agent": agent})
    assert reponse.status_code == 200
    assert reponse.headers["content-type"] == "text/plain; charset=utf-8"


def test_un_navigateur_ne_recoit_jamais_la_version_texte(client):
    reponse = client.get("/", headers=NAVIGATEUR)
    assert "text/plain" not in reponse.headers.get("content-type", "")


def test_accept_sans_html_donne_du_texte(client):
    reponse = client.get("/", headers={"Accept": "text/plain"})
    assert reponse.headers["content-type"] == "text/plain; charset=utf-8"


def test_le_parametre_texte_force_la_version_texte(client):
    """Permet de montrer la version curl au jury depuis un navigateur."""
    reponse = client.get("/?texte=1", headers=NAVIGATEUR)
    assert reponse.headers["content-type"] == "text/plain; charset=utf-8"


# --- L'API ne doit pas etre cassee ------------------------------------------


@pytest.mark.parametrize(
    "chemin",
    ["/api/salles", "/api/oeuvres", "/api/musee", "/api/parcours"],
)
def test_l_api_repond_toujours_du_json_meme_a_curl(client, chemin):
    """Sinon le front, le health check de l'hebergeur et l'API cassent."""
    reponse = client.get(chemin, headers=CURL)
    assert reponse.status_code == 200
    assert reponse.headers["content-type"].startswith("application/json")
    assert isinstance(reponse.json(), (list, dict))


def test_la_doc_reste_en_html_pour_curl(client):
    assert client.get("/docs", headers=CURL).status_code == 200


# --- Memes donnees, autre mise en page --------------------------------------


def test_l_accueil_affiche_toutes_les_salles(client, catalogue):
    texte = client.get("/", headers=CURL).text
    assert catalogue.musee.nom in texte
    for salle in catalogue.salles():
        assert f"[{salle.id}]" in texte, salle.id


def test_l_accueil_donne_les_commandes_pour_naviguer(client, catalogue):
    texte = client.get("/", headers=CURL).text
    assert "curl -sL" in texte
    for salle in catalogue.salles():
        assert f"/salles/{salle.id}" in texte


def test_une_salle_affiche_ses_oeuvres(client, catalogue):
    salle = next(s for s in catalogue.salles() if catalogue.oeuvres_de_salle(s.id))
    texte = client.get(f"/salles/{salle.id}", headers=CURL).text
    for oeuvre in catalogue.oeuvres_de_salle(salle.id):
        assert str(oeuvre.annee) in texte
        assert f"/oeuvres/{oeuvre.id}" in texte


def test_une_salle_vide_le_dit_au_lieu_de_planter(monkeypatch, ecrit_musee):
    """Blaise ajoutera des salles avant leurs oeuvres : ne pas afficher du vide."""
    monkeypatch.setattr(data, "DATA_PATH", ecrit_musee())
    with TestClient(main.app) as client:
        texte = client.get("/salles/vide", headers=CURL).text
    assert "installation" in texte


def test_une_oeuvre_affiche_sa_fiche_complete(client, catalogue):
    oeuvre = catalogue.oeuvres()[0]
    texte = client.get(f"/oeuvres/{oeuvre.id}", headers=CURL).text
    assert str(oeuvre.annee) in texte
    assert oeuvre.inventeur in texte
    # L'histoire est repliee sur plusieurs lignes : on verifie ses premiers mots.
    assert " ".join(oeuvre.histoire.split()[:6]) in " ".join(texte.split())


def test_la_visite_affiche_les_etapes_dans_l_ordre(client, catalogue):
    texte = client.get("/visite", headers=CURL).text
    positions = [texte.index(f"/oeuvres/{o.id}") for o in catalogue.parcours()]
    assert positions == sorted(positions)


def test_une_oeuvre_au_hasard_est_une_vraie_oeuvre(client, catalogue):
    texte = client.get("/aleatoire", headers=CURL).text
    assert any(o.inventeur in texte for o in catalogue.oeuvres())


def test_une_page_inconnue_renvoie_404_et_propose_les_salles(client, catalogue):
    reponse = client.get("/nawak", headers=CURL)
    assert reponse.status_code == 404
    for salle in catalogue.salles():
        assert f"[{salle.id}]" in reponse.text


def test_la_sortie_est_bien_du_texte_brut(client):
    """Aucune balise HTML ne doit traverser la mise en page texte."""
    texte = client.get("/", headers=CURL).text
    assert "<" not in texte.replace("<<", "")
    assert texte.endswith("\n")


@pytest.mark.parametrize(
    "chemin",
    ["/fonts/inter-400.woff2", "/images/cadran.svg", "/assets/app.js",
     "/favicon.svg", "/robots.txt"],
)
def test_les_fichiers_statiques_ne_passent_pas_par_la_vue_texte(client, chemin):
    """Un outil en ligne de commande doit pouvoir telecharger un asset.

    Sans cela, curl recevait la page texte du musee au lieu du fichier.
    """
    reponse = client.get(chemin, headers=CURL)
    assert "CHRONOS" not in reponse.text


# --- Les commandes affichees doivent etre copiables ------------------------

# Adresse reelle du site : 33 caracteres, contre 17 pour http://testserver.
# Tester avec testserver masquait une troncature des commandes en production.
BASE_PRODUCTION = "https://chronos-2046.onrender.com"


@pytest.fixture
def client_production():
    """Un client qui voit la meme adresse que le jury."""
    with TestClient(main.app, base_url=BASE_PRODUCTION) as client:
        yield client


def test_les_commandes_des_oeuvres_sont_completes(client_production, catalogue):
    """Une commande tronquee ne fonctionne pas quand le jury la copie."""
    texte = ANSI_TEST.sub("", client_production.get("/visite", headers=CURL).text)
    for oeuvre in catalogue.parcours():
        attendu = f"curl -sL {BASE_PRODUCTION}/oeuvres/{oeuvre.id}"
        assert attendu in texte, f"commande tronquee pour {oeuvre.id}"


def test_les_commandes_des_salles_sont_completes(client_production, catalogue):
    texte = ANSI_TEST.sub("", client_production.get("/", headers=CURL).text)
    for salle in catalogue.salles():
        attendu = f"curl -sL {BASE_PRODUCTION}/salles/{salle.id}"
        assert attendu in texte, f"commande tronquee pour {salle.id}"


def test_la_commande_de_vote_est_complete(client_production, catalogue):
    """La plus longue de toutes : elle porte un identifiant et se termine
    par /vote, donc la troncature se voit immediatement."""
    for oeuvre in catalogue.oeuvres():
        texte = ANSI_TEST.sub(
            "", client_production.get(f"/oeuvres/{oeuvre.id}", headers=CURL).text
        )
        attendu = f"curl -d oeuvre={oeuvre.id} {BASE_PRODUCTION}/vote"
        assert attendu in texte, f"commande de vote tronquee pour {oeuvre.id}"


def test_les_commandes_du_pied_sont_completes(client_production, catalogue):
    texte = ANSI_TEST.sub("", client_production.get("/", headers=CURL).text)
    for chemin in ("/visite", "/aleatoire", "/votes", "/api/musee"):
        assert f"curl -sL {BASE_PRODUCTION}{chemin}" in texte, chemin


@pytest.mark.parametrize(
    "chemin",
    ["/", "/visite", "/votes", "/salles/hasards", "/aleatoire"],
)
def test_80_colonnes_tenues_avec_l_adresse_de_production(client_production, chemin):
    texte = client_production.get(chemin, headers=CURL).text
    assert max(curl_view.largeur(l) for l in texte.split("\n")) <= 80


def test_80_colonnes_sur_chaque_oeuvre_en_production(client_production, catalogue):
    for oeuvre in catalogue.oeuvres():
        texte = client_production.get(f"/oeuvres/{oeuvre.id}", headers=CURL).text
        trop = [l for l in texte.split("\n") if curl_view.largeur(l) > 80]
        assert not trop, f"{oeuvre.id} : {trop}"
