"""Defi logs : enregistrer, retrouver, et comprendre la cause."""

from __future__ import annotations

import pytest

from app import logs

ADMIN = ("demo", "nuitinfo2026")


# --- Enregistrement ---------------------------------------------------------


def test_une_erreur_du_serveur_est_enregistree_avec_sa_trace(client):
    reponse = client.get("/api/demo/erreur")
    assert reponse.status_code == 500

    enregistrees = logs.recherche()
    assert enregistrees, "l'erreur aurait du etre enregistree"
    erreur = enregistrees[0]
    assert "RuntimeError" in erreur["message"]
    assert erreur["trace"] and "Traceback" in erreur["trace"]
    assert erreur["route"] == "/api/demo/erreur"
    assert erreur["statut"] == 500


def test_l_identifiant_de_requete_relie_la_reponse_et_le_journal(client):
    """Le coeur du defi : partir d'une erreur vue par un utilisateur et
    retrouver la trace complete en une recherche."""
    reponse = client.get("/api/demo/erreur")
    request_id = reponse.headers["X-Request-ID"]

    assert reponse.json()["request_id"] == request_id
    trouvees = logs.recherche(request_id=request_id)
    assert len(trouvees) == 1
    assert trouvees[0]["request_id"] == request_id


def test_toute_reponse_porte_un_identifiant_de_requete(client):
    reponse = client.get("/api/salles")
    assert reponse.status_code == 200
    assert len(reponse.headers["X-Request-ID"]) == 12


def test_deux_requetes_ont_des_identifiants_differents(client):
    premier = client.get("/api/salles").headers["X-Request-ID"]
    second = client.get("/api/salles").headers["X-Request-ID"]
    assert premier != second


def test_une_404_est_enregistree_en_alerte(client):
    client.get("/api/salles/pizza")
    erreur = logs.recherche()[0]
    assert erreur["statut"] == 404
    assert erreur["niveau"] == "alerte"
    assert erreur["composant"] == "api.salles"


def test_une_requete_reussie_n_encombre_pas_le_journal(client):
    client.get("/api/salles")
    assert logs.compte_total() == 0


def test_le_front_peut_signaler_ses_erreurs(client):
    reponse = client.post("/api/logs", json={
        "message": "TypeError: cannot read properties of undefined",
        "composant": "front.Accueil",
        "route": "/salles/energie",
        "trace": "at Accueil.jsx:42",
    })
    assert reponse.status_code == 201
    assert reponse.json()["enregistre"] is True

    erreur = logs.recherche(source="front")[0]
    assert erreur["composant"] == "front.Accueil"
    assert "TypeError" in erreur["message"]


def test_un_signalement_du_front_sans_message_est_refuse(client):
    assert client.post("/api/logs", json={"composant": "front"}).status_code == 422


# --- Retrouver --------------------------------------------------------------


@pytest.fixture
def quelques_erreurs(client):
    client.get("/api/demo/erreur")
    client.get("/api/salles/inexistante")
    client.post("/api/logs", json={"message": "fetch failed", "composant": "front.api"})
    return logs.recherche()


def test_filtrer_par_source(quelques_erreurs):
    assert all(e["source"] == "front" for e in logs.recherche(source="front"))
    assert all(e["source"] == "back" for e in logs.recherche(source="back"))


def test_filtrer_par_composant(quelques_erreurs):
    trouvees = logs.recherche(composant="api.demo")
    assert trouvees and all(e["composant"] == "api.demo" for e in trouvees)


def test_rechercher_dans_le_texte(quelques_erreurs):
    assert logs.recherche(texte="fetch")
    assert not logs.recherche(texte="xyzzy-introuvable")


def test_le_resume_compte_par_composant(quelques_erreurs):
    resume = logs.resume_derniere_heure()
    assert resume
    assert sum(r["nombre"] for r in resume) == len(quelques_erreurs)


def test_les_erreurs_identiques_sont_regroupees(client):
    for _ in range(3):
        client.get("/api/demo/erreur")
    repetees = logs.repetitions()
    assert repetees and repetees[0]["nombre"] == 3


# --- Comprendre -------------------------------------------------------------


@pytest.mark.parametrize(
    "erreur, attendu",
    [
        ({"statut": 404, "message": "Salle inconnue"}, "identifiant"),
        ({"statut": 422, "message": "validation error"}, "champ"),
        ({"message": "musee.json invalide", "composant": "data"}, "pytest"),
        ({"source": "front", "message": "fetch failed"}, "API"),
        ({"statut": 500, "message": "boom"}, "trace"),
    ],
)
def test_chaque_type_d_erreur_recoit_une_piste_utile(erreur, attendu):
    assert attendu in logs.piste(erreur)


def test_une_erreur_de_journalisation_ne_casse_pas_le_site(client, monkeypatch):
    """Si la base est indisponible, le site doit continuer de fonctionner."""
    def explose(*args, **kwargs):
        raise OSError("disque plein")

    monkeypatch.setattr(logs, "_connexion", explose)
    assert logs.enregistre(message="test") == 0
    assert client.get("/api/salles").status_code == 200


# --- Console ----------------------------------------------------------------


def test_la_console_exige_une_authentification(client):
    assert client.get("/admin/logs").status_code == 401


@pytest.mark.parametrize(
    "identifiants", [("demo", "mauvais"), ("autre", "nuitinfo2026"), ("", "")]
)
def test_de_mauvais_identifiants_sont_refuses(client, identifiants):
    assert client.get("/admin/logs", auth=identifiants).status_code == 401


def test_la_console_affiche_les_erreurs(client, quelques_erreurs):
    page = client.get("/admin/logs", auth=ADMIN)
    assert page.status_code == 200
    assert "api.demo" in page.text
    assert "front.api" in page.text


def test_la_console_filtre(client, quelques_erreurs):
    page = client.get("/admin/logs?source=front", auth=ADMIN)
    assert page.status_code == 200
    assert "front.api" in page.text


def test_le_detail_affiche_la_trace_et_la_piste(client):
    client.get("/api/demo/erreur")
    identifiant = logs.recherche()[0]["id"]
    page = client.get(f"/admin/logs/{identifiant}", auth=ADMIN)
    assert page.status_code == 200
    assert "Que faire" in page.text
    assert "Traceback" in page.text


def test_un_detail_inexistant_renvoie_404(client):
    assert client.get("/admin/logs/999999", auth=ADMIN).status_code == 404


def test_la_console_echappe_le_html(client):
    """Sans echappement, un message malveillant s'executerait dans la console."""
    client.post("/api/logs", json={
        "message": "<script>alert('xss')</script>",
        "composant": "front.test",
    })
    page = client.get("/admin/logs", auth=ADMIN)
    assert "<script>alert" not in page.text
    assert "&lt;script&gt;" in page.text
