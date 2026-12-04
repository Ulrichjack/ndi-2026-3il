"""Routes JSON : codes de retour, contenu, et repli SPA."""

from __future__ import annotations

import pytest


def test_lister_les_salles(client, catalogue):
    reponse = client.get("/api/salles")
    assert reponse.status_code == 200
    salles = reponse.json()
    assert len(salles) == len(catalogue.salles())
    assert {"id", "nom", "description", "emoji", "couleur", "nb_oeuvres"} <= set(
        salles[0]
    )


def test_le_compteur_d_oeuvres_est_juste(client, catalogue):
    compte_par_salle = {s["id"]: s["nb_oeuvres"] for s in client.get("/api/salles").json()}
    for salle in catalogue.salles():
        attendu = len(catalogue.oeuvres_de_salle(salle.id))
        assert compte_par_salle[salle.id] == attendu


def test_chaque_salle_est_consultable(client, catalogue):
    for salle in catalogue.salles():
        reponse = client.get(f"/api/salles/{salle.id}")
        assert reponse.status_code == 200, salle.id
        detail = reponse.json()
        assert detail["nom"] == salle.nom
        assert isinstance(detail["oeuvres"], list)
        for oeuvre in detail["oeuvres"]:
            assert oeuvre["salle"] == salle.id


def test_salle_inconnue_404_et_message_utile(client):
    reponse = client.get("/api/salles/pizza")
    assert reponse.status_code == 404
    detail = reponse.json()["detail"]
    assert "pizza" in detail
    # Le message liste les salles valides : l'appelant se depanne seul.
    assert "energie" in detail


def test_lister_les_oeuvres_triees_par_annee(client, catalogue):
    reponse = client.get("/api/oeuvres")
    assert reponse.status_code == 200
    oeuvres = reponse.json()
    assert len(oeuvres) == len(catalogue.oeuvres())
    annees = [o["annee"] for o in oeuvres]
    assert annees == sorted(annees)


def test_chaque_oeuvre_est_consultable(client, catalogue):
    for oeuvre in catalogue.oeuvres():
        reponse = client.get(f"/api/oeuvres/{oeuvre.id}")
        assert reponse.status_code == 200, oeuvre.id
        assert reponse.json()["titre"] == oeuvre.titre


def test_oeuvre_inconnue_404(client):
    reponse = client.get("/api/oeuvres/oeuvre-imaginaire")
    assert reponse.status_code == 404
    assert "oeuvre-imaginaire" in reponse.json()["detail"]


def test_le_musee_complet(client, catalogue):
    donnees = client.get("/api/musee").json()
    assert donnees["musee"]["nom"] == catalogue.musee.nom
    assert len(donnees["salles"]) == len(catalogue.salles())
    assert len(donnees["oeuvres"]) == len(catalogue.oeuvres())
    assert donnees["parcours"] == [o.id for o in catalogue.parcours()]


def test_la_visite_guidee_garde_son_ordre(client, catalogue):
    reponse = client.get("/api/parcours")
    assert reponse.status_code == 200
    assert [o["id"] for o in reponse.json()] == [o.id for o in catalogue.parcours()]


def test_les_ids_du_parcours_existent_tous(client):
    """Verifie de bout en bout que la visite guidee est cliquable."""
    for oeuvre in client.get("/api/parcours").json():
        assert client.get(f"/api/oeuvres/{oeuvre['id']}").status_code == 200


# --- Repli SPA --------------------------------------------------------------

def test_salle_des_jeux(client):
    redirection = client.get("/pingouin", follow_redirects=False)
    assert redirection.status_code == 308
    assert redirection.headers["location"] == "/pingouin/"

    niveau = client.get("/pingouin/")
    assert niveau.status_code == 200
    assert 'src="./game.js"' in niveau.text
    assert client.get("/pingouin/game.js").status_code == 200
    assert client.get("/pingouin/pingu-kps.png").status_code == 200



@pytest.mark.parametrize(
    "chemin",
    ["/api/nawak", "/api/salles/energie/trop/loin", "/admin/pas-encore"],
)
def test_une_route_reservee_ne_renvoie_jamais_la_page_react(client, chemin):
    """Sinon un fetch en erreur recevrait du HTML et le front planterait."""
    assert client.get(chemin).status_code == 404


def test_une_route_du_front_renvoie_index_html(client, monkeypatch, tmp_path):
    dist = tmp_path / "dist"
    dist.mkdir()
    (dist / "index.html").write_text("<!doctype html>React", encoding="utf-8")
    monkeypatch.setattr("main.FRONT_DIST", dist)

    # Une URL geree par react-router, qui n'existe pas sur le disque.
    reponse = client.get("/salles/energie")
    assert reponse.status_code == 200
    assert "React" in reponse.text


def test_un_vrai_fichier_du_build_est_servi_tel_quel(client, monkeypatch, tmp_path):
    dist = tmp_path / "dist"
    (dist / "assets").mkdir(parents=True)
    (dist / "index.html").write_text("<!doctype html>React", encoding="utf-8")
    (dist / "assets" / "app.js").write_text("console.log('ok')", encoding="utf-8")
    monkeypatch.setattr("main.FRONT_DIST", dist)

    reponse = client.get("/assets/app.js")
    assert reponse.status_code == 200
    assert "console.log" in reponse.text


def test_front_absent_explique_quoi_faire(client, monkeypatch, tmp_path):
    monkeypatch.setattr("main.FRONT_DIST", tmp_path / "dist-inexistant")
    reponse = client.get("/")
    assert reponse.status_code == 503
    assert "npm run build" in reponse.json()["detail"]


def test_la_doc_interactive_est_en_ligne(client):
    """/docs sert a l'equipe et se montre bien au jury."""
    assert client.get("/docs").status_code == 200
    assert client.get("/openapi.json").status_code == 200


# --- Supervision ------------------------------------------------------------


@pytest.mark.parametrize(
    "chemin",
    ["/api/salles", "/api/oeuvres", "/api/musee", "/api/parcours"],
)
def test_les_routes_repondent_aussi_en_head(client, chemin):
    """UptimeRobot et les health checkers interrogent en HEAD.

    FastAPI n'ajoute pas HEAD aux routes GET : sans correctif ils recoivent
    un 405 et declarent le site hors ligne alors qu'il fonctionne.
    """
    assert client.head(chemin).status_code == 200


def test_head_sur_une_route_inconnue_reste_une_404(client):
    assert client.head("/api/nawak").status_code == 404


# --- Lisibilite par les machines et securite --------------------------------


def test_robots_txt_est_un_vrai_fichier_robots(client):
    """Sans route dediee, le repli SPA renvoyait la page d'accueil aux
    robots, qui lisaient du texte au lieu de directives."""
    reponse = client.get("/robots.txt")
    assert reponse.status_code == 200
    assert reponse.headers["content-type"].startswith("text/plain")
    assert reponse.text.startswith("User-agent:")
    assert "Disallow: /admin/" in reponse.text
    assert "http" in reponse.text.split("Sitemap:")[1]


def test_robots_txt_reste_du_robots_meme_pour_curl(client):
    """Le middleware de vue texte ne doit pas l'intercepter."""
    reponse = client.get("/robots.txt", headers={"User-Agent": "curl/8.5.0"})
    assert reponse.text.startswith("User-agent:")


def test_llms_txt_decrit_le_musee_aux_agents(client, catalogue):
    reponse = client.get("/llms.txt")
    assert reponse.status_code == 200
    assert catalogue.musee.nom in reponse.text
    for salle in catalogue.salles():
        assert f"/salles/{salle.id}" in reponse.text
    assert "/api/musee" in reponse.text


def test_le_sitemap_liste_toutes_les_pages(client, catalogue):
    reponse = client.get("/sitemap.xml")
    assert reponse.status_code == 200
    # accueil, visite, votes, puis chaque salle et chaque oeuvre
    attendu = 3 + len(catalogue.salles()) + len(catalogue.oeuvres())
    assert reponse.text.count("<url>") == attendu
    assert reponse.text.startswith("<?xml")


@pytest.mark.parametrize(
    "entete, extrait",
    [
        ("content-security-policy", "default-src 'self'"),
        ("strict-transport-security", "max-age="),
        ("x-content-type-options", "nosniff"),
        ("x-frame-options", "DENY"),
        ("referrer-policy", "strict-origin"),
        ("permissions-policy", "geolocation=()"),
    ],
)
def test_les_reponses_portent_les_entetes_de_securite(client, entete, extrait):
    reponse = client.get("/api/salles")
    assert extrait in reponse.headers[entete]


def test_la_politique_de_contenu_interdit_les_scripts_externes(client):
    csp = client.get("/api/salles").headers["content-security-policy"]
    assert "script-src 'self'" in csp
    assert "frame-ancestors 'none'" in csp


def test_le_sitemap_refuse_une_adresse_injectee(client):
    """base_url derive de l'en-tete Host, que le client controle.

    Sans validation, un Host forge se retrouverait dans la reponse XML.
    """
    reponse = client.get(
        "/sitemap.xml",
        headers={"Host": 'evil.test/"><script>alert(1)</script>'},
    )
    assert reponse.status_code == 200
    assert "<script>" not in reponse.text
    assert "evil.test" not in reponse.text


def test_la_demonstration_du_loader_est_servie(client):
    """La fiche du defi Litha exige une page de demonstration en ligne."""
    assert client.get("/litha/").status_code == 200
    assert client.get("/litha", follow_redirects=False).status_code == 308


def test_le_code_du_paquet_est_consultable(client):
    """Pour lire le composant sans passer par une installation npm."""
    assert client.get("/litha/paquet/index.js").status_code == 200
    assert client.get("/litha/paquet/style.css").status_code == 200
