# Meal&Me : consignes pour Claude

Application Android personnelle de menus et de suivi des calories et du poids. Lis aussi `AGENTS.md` (règles Expo).

## Documents de référence

| Fichier | Contenu |
|---|---|
| `docs/SPEC.md` | Spécifications validées (version 1.2) : fonctionnalités F1 à F9, règles RG, critères d'acceptation CA |
| `docs/TECH.md` | Choix techniques, architecture, découpage en 4 lots |
| `docs/recette-lot-1.md` | Fiche de tests d'acceptation du lot 1 (« recette » au sens tests, pas cuisine) |
| `skill/menus-semaine/` | Skill Claude qui produit le PDF et le fichier JSON importé par l'application |
| `test-data/` | Fichier d'import réel du 21 au 27/12/2026, utilisé par les tests |

## Façon de travailler

- Tout en français : échanges, documents, interface, commits.
- L'utilisatrice est business analyst : une ou deux questions à la fois, avec une recommandation.
- Un commit par étape terminée, sur `main` (pas de branche). **Push uniquement à sa demande.**
- Accord préalable avant toute action sur son compte Expo (`nania33127`) : build, publication de mise à jour.
- Avant chaque commit : `npx tsc --noEmit`, `npx expo lint`, `npx jest`.
- Un lot ne commence qu'après validation du précédent sur son téléphone (Samsung S22, Android 16), avec une fiche `docs/tests-lot-N.md`.
- Essais sur PC : serveur `meal-and-me-web` de `.claude/launch.json`, navigateur intégré au format téléphone.

## État au 16/12/2026

- **Lot 1 terminé** (import, Semaine, Recettes, fiche recette, Aujourd'hui) et poussé sur GitHub (`Nania33/Meal-Me`).
- **Build APK n° 1 lancé** (profil `preview`), id `82078610-624b-4e7a-ad15-06bdc68479cd`. Pour connaître son état et le lien d'installation :
  `npx eas-cli@latest build:view 82078610-624b-4e7a-ad15-06bdc68479cd --json`
  Page : https://expo.dev/accounts/nania33127/projects/meal-and-me/builds/82078610-624b-4e7a-ad15-06bdc68479cd
- **Prochaines étapes**
  1. Transmettre le lien d'installation de l'APK.
  2. Elle teste le lot 1 sur le téléphone avec `docs/recette-lot-1.md` ; corriger ce qu'elle signale.
  3. Lot 2 : F3 suivi des repas (validation d'un geste, totaux prévu et consommé), F4 écarts et estimations, RG4 alerte ; CA3.1 à CA3.4 et CA4.1 à CA4.3. Livraison par EAS Update (canal `preview`) si aucun module natif n'est ajouté.
  4. Lot 3 : F2 ajustements du planning. Lot 4 : F6 poids, F8 synthèse, F9 réglages.

## Points techniques à retenir

- Expo SDK 58 : vérifier la documentation de cette version avant d'utiliser un module.
- Couches : `src/domain` (règles pures, testées), `src/db` (SQLite, interface `Bdd` testée avec `node:sqlite`), `src/screens` et `src/app` (routes).
- Schéma SQLite versionné (`src/db/schema.ts`) : toute évolution passe par une nouvelle étape de migration qui conserve les données.
- Les repas recopient libellé et kcal à l'import ; le détail des recettes est effacé une fois leur semaine terminée.
- Icône : `scripts/generer-icones.py` (sans dépendance) régénère les PNG de `assets/images`.
- Dans le navigateur, le sélecteur de fichiers se simule en plaçant le fichier dans `public/` (à retirer ensuite) et en interceptant l'ouverture de l'`input type=file`.
