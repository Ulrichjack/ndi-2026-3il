"""Validation de musee.json.

Le premier test est le plus important du depot : lance par la CI sur chaque
pull request, il empeche un musee.json casse d'arriver sur main et de mettre
le site hors ligne.
"""

from __future__ import annotations

import pytest

from app import data


def test_le_musee_du_depot_est_valide():
    catalogue = data.recharge()
    assert catalogue.musee.nom
    assert catalogue.salles(), "le musee doit contenir au moins une salle"
    assert catalogue.oeuvres(), "le musee doit contenir au moins une oeuvre"
    assert catalogue.parcours(), "la visite guidee ne doit pas etre vide"


def test_chaque_oeuvre_du_depot_a_un_texte_alternatif():
    """Accessibilite : le sujet demande un musee ouvert au plus grand nombre."""
    for oeuvre in data.recharge().oeuvres():
        assert oeuvre.alt.strip(), f"{oeuvre.id} : attribut alt vide"


def test_une_salle_sans_oeuvre_renvoie_une_liste_vide(ecrit_musee):
    catalogue = data.charge(ecrit_musee())
    assert catalogue.oeuvres_de_salle("vide") == []


def test_une_salle_inconnue_renvoie_none(ecrit_musee):
    catalogue = data.charge(ecrit_musee())
    assert catalogue.oeuvres_de_salle("nexiste-pas") is None


def test_les_oeuvres_sont_triees_par_annee(ecrit_musee):
    def ajoute_des_oeuvres(donnees):
        modele = donnees["oeuvres"][0]
        for identifiant, annee in (("oeuvre-tard", 2044), ("oeuvre-tot", 2008)):
            donnees["oeuvres"].append({**modele, "id": identifiant, "annee": annee})

    catalogue = data.charge(ecrit_musee(ajoute_des_oeuvres))
    annees = [o.annee for o in catalogue.oeuvres()]
    assert annees == sorted(annees)


def test_le_parcours_garde_l_ordre_du_fichier(ecrit_musee):
    def deux_etapes(donnees):
        modele = donnees["oeuvres"][0]
        donnees["oeuvres"].append({**modele, "id": "oeuvre-deux", "annee": 2010})
        # Volontairement a l'envers de l'ordre chronologique.
        donnees["parcours"] = ["oeuvre-un", "oeuvre-deux"]

    catalogue = data.charge(ecrit_musee(deux_etapes))
    assert [o.id for o in catalogue.parcours()] == ["oeuvre-un", "oeuvre-deux"]


# --- Les erreurs que l'equipe fera cette nuit -------------------------------


def salle_inconnue(donnees):
    donnees["oeuvres"][0]["salle"] = "santee"


def champ_manquant(donnees):
    del donnees["oeuvres"][0]["alt"]


def annee_hors_sujet(donnees):
    donnees["oeuvres"][0]["annee"] = 1998


def couleur_invalide(donnees):
    donnees["salles"][0]["couleur"] = "orange"


def parcours_fantome(donnees):
    donnees["parcours"].append("oeuvre-supprimee")


def salle_en_double(donnees):
    donnees["salles"].append(dict(donnees["salles"][0]))


def oeuvre_en_double(donnees):
    donnees["oeuvres"].append(dict(donnees["oeuvres"][0]))


def aucune_salle(donnees):
    donnees["salles"] = []


def titre_vide(donnees):
    donnees["oeuvres"][0]["titre"] = ""


@pytest.mark.parametrize(
    "casse, attendu",
    [
        (salle_inconnue, "santee"),
        (champ_manquant, "alt"),
        (annee_hors_sujet, "annee"),
        (couleur_invalide, "couleur"),
        (parcours_fantome, "oeuvre-supprimee"),
        (salle_en_double, "double"),
        (oeuvre_en_double, "double"),
        (aucune_salle, "salles"),
        (titre_vide, "titre"),
    ],
    ids=[
        "salle-inconnue",
        "champ-manquant",
        "annee-hors-sujet",
        "couleur-invalide",
        "parcours-fantome",
        "salle-en-double",
        "oeuvre-en-double",
        "aucune-salle",
        "titre-vide",
    ],
)
def test_le_message_d_erreur_nomme_le_champ_fautif(ecrit_musee, casse, attendu):
    """Une erreur doit etre corrigeable sans lire le code source."""
    with pytest.raises(data.DonneesInvalides) as erreur:
        data.charge(ecrit_musee(casse))
    assert attendu in str(erreur.value)


def test_un_fichier_absent_donne_un_message_clair(tmp_path):
    with pytest.raises(data.DonneesInvalides, match="introuvable"):
        data.charge(tmp_path / "pas-la.json")


def test_un_json_casse_indique_la_ligne(tmp_path):
    chemin = tmp_path / "casse.json"
    chemin.write_text('{"musee": {,}}', encoding="utf-8")
    with pytest.raises(data.DonneesInvalides, match="ligne 1"):
        data.charge(chemin)
