"""Contrôle le fichier d'import de l'application et affiche les totaux par jour.

Usage : python verifier_import.py fichier.json [--repere 1650]
Code de sortie : 0 si le fichier est importable, 1 sinon.
"""
import argparse
import json
import sys
import unicodedata
from datetime import date, timedelta

CRENEAUX = ("petit_dejeuner", "midi", "collation", "soir")
TYPES = ("recette", "base_fixe", "restaurant", "pizza", "autre")
EXCLUS = ("champignon", "epinard")
JOURS = ("lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche")


def nombre(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0


def texte(v):
    return isinstance(v, str) and bool(v.strip())


def sans_accent(v):
    v = unicodedata.normalize("NFD", v.lower())
    return "".join(c for c in v if unicodedata.category(c) != "Mn")


def lire_date(v):
    try:
        return date.fromisoformat(v)
    except (TypeError, ValueError):
        return None


def liste(objet, cle, ou, erreurs):
    """Renvoie la liste d'objets attendue, ou une liste vide avec une erreur."""
    v = objet.get(cle)
    if not isinstance(v, list) or not all(isinstance(x, dict) for x in v):
        erreurs.append(f"{ou} : « {cle} » doit être une liste d'objets")
        return []
    return v


def verifier(d, repere):
    erreurs, alertes, totaux = [], [], []
    if not isinstance(d, dict):
        return ["le fichier doit contenir un objet JSON"], alertes, totaux
    if d.get("version") != 1:
        erreurs.append("« version » doit valoir 1")
    debut, fin = lire_date(d.get("debut")), lire_date(d.get("fin"))
    if not debut or not fin or debut > fin:
        erreurs.append("« debut » et « fin » doivent être des dates AAAA-MM-JJ, dans l'ordre")
        debut = fin = None

    recettes = {}
    for n, r in enumerate(liste(d, "recettes", "fichier", erreurs), 1):
        rid = r.get("id")
        ou = f"recette {rid or n}"
        if not texte(rid):
            erreurs.append(f"{ou} : « id » manquant")
        elif rid in recettes:
            erreurs.append(f"{ou} : « id » en double")
        else:
            recettes[rid] = r
        for cle in ("nom", "conservation"):
            if not texte(r.get(cle)):
                erreurs.append(f"{ou} : « {cle} » manquant")
        if r.get("portions") not in (1, 2) or isinstance(r.get("portions"), bool):
            erreurs.append(f"{ou} : « portions » doit valoir 1 ou 2")
        for cle in ("temps_min", "kcal_portion"):
            if not nombre(r.get(cle)):
                erreurs.append(f"{ou} : « {cle} » doit être un nombre positif")
        etapes = r.get("etapes")
        if not isinstance(etapes, list) or not etapes or not all(texte(e) for e in etapes):
            erreurs.append(f"{ou} : « etapes » doit être une liste de textes non vide")
        ingredients = liste(r, "ingredients", ou, erreurs)
        if not ingredients:
            erreurs.append(f"{ou} : aucun ingrédient")
        for i in ingredients:
            if not (texte(i.get("nom")) and nombre(i.get("quantite")) and texte(i.get("unite"))):
                erreurs.append(f"{ou} : ingrédient incomplet {i}")
            elif any(x in sans_accent(i["nom"]) for x in EXCLUS):
                erreurs.append(f"{ou} : aliment exclu « {i['nom']} »")

    portions, dates = {}, set()
    for j in liste(d, "jours", "fichier", erreurs):
        jour = lire_date(j.get("date"))
        if not jour:
            erreurs.append(f"date invalide : {j.get('date')!r}")
            continue
        if jour in dates:
            erreurs.append(f"{jour} : date en double")
        dates.add(jour)
        if debut and not debut <= jour <= fin:
            erreurs.append(f"{jour} : hors de la période")
        total, vus = 0, set()
        for m in liste(j, "repas", str(jour), erreurs):
            creneau, type_ = m.get("creneau"), m.get("type")
            ou = f"{jour} {creneau}"
            if creneau not in CRENEAUX:
                erreurs.append(f"{ou} : créneau inconnu")
            elif creneau in vus:
                erreurs.append(f"{ou} : créneau en double")
            else:
                vus.add(creneau)
            if type_ not in TYPES:
                erreurs.append(f"{ou} : type inconnu {type_!r}")
            elif type_ == "recette":
                rid, portion = m.get("recette"), m.get("portion")
                r = recettes.get(rid) if isinstance(rid, str) else None
                if r is None:
                    erreurs.append(f"{ou} : recette absente du fichier {rid!r}")
                    continue
                if portion not in (1, 2) or isinstance(portion, bool):
                    erreurs.append(f"{ou} : « portion » doit valoir 1 ou 2")
                elif portion == 2 and r.get("portions") == 1:
                    erreurs.append(f"{ou} : portion 2 d'une recette à 1 portion")
                elif portion in portions.setdefault(rid, {}):
                    erreurs.append(f"{ou} : portion {portion} de {rid} déjà utilisée")
                else:
                    portions[rid][portion] = jour
                if nombre(r.get("kcal_portion")):
                    total += r["kcal_portion"]
            elif not texte(m.get("libelle")) or not nombre(m.get("kcal")):
                erreurs.append(f"{ou} : « libelle » et « kcal » (nombre positif) obligatoires")
            else:
                total += m["kcal"]
        totaux.append((jour, total))

    if debut:
        for n in range((fin - debut).days + 1):
            if debut + timedelta(n) not in dates:
                erreurs.append(f"{debut + timedelta(n)} : jour manquant")
    for rid, r in recettes.items():
        if r.get("portions") not in (1, 2):
            continue
        p = portions.get(rid, {})
        if len(p) < r["portions"]:
            alertes.append(f"{rid} : {r['portions'] - len(p)} portion(s) sur {r['portions']} non placée(s)")
        elif r["portions"] == 1:
            continue
        elif p[2] < p[1]:
            alertes.append(f"{rid} : la portion 2 est placée avant la portion 1")
        elif (p[2] - p[1]).days > 3:
            alertes.append(f"{rid} : plus de 3 jours entre les deux portions")
    for jour, total in totaux:
        if total > repere:
            alertes.append(f"{JOURS[jour.weekday()]} {jour} : {total:g} kcal, {total - repere:g} au-dessus du repère")
    return erreurs, alertes, sorted(totaux)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser()
    a.add_argument("fichier")
    a.add_argument("--repere", type=float, default=1650)
    args = a.parse_args()
    try:
        with open(args.fichier, encoding="utf-8") as f:
            donnees = json.load(f)
    except (OSError, ValueError) as e:
        print(f"ERREUR : fichier illisible ({e})")
        return 1
    erreurs, alertes, totaux = verifier(donnees, args.repere)
    for jour, total in totaux:
        print(f"{JOURS[jour.weekday()]:<9}{jour}  {total:g} kcal")
    for x in alertes:
        print(f"ALERTE : {x}")
    for x in erreurs:
        print(f"ERREUR : {x}")
    print("REFUSÉ" if erreurs else "OK : fichier importable")
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
