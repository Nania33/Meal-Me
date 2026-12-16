# Recette du lot 1 : import, planning et recettes

| | |
|---|---|
| Version testée | 1.0.0, build `preview` n° 1 |
| Téléphone | Samsung S22, Android 16 |
| Fichier de test | `menus-semaine-2026-12-21.json` (dossier `test-data/`) |

## Préparation

1. Installez l'APK depuis le lien ou le QR code du build. Android demande d'autoriser l'installation depuis le navigateur : acceptez pour cette fois.
2. Copiez `menus-semaine-2026-12-21.json` dans le dossier Téléchargements du téléphone (par Google Drive, un e-mail à vous-même ou un câble USB).
3. Ouvrez Meal&Me : l'icône est l'assiette verte sur fond crème.

## Critères à valider

Cochez chaque ligne une fois vérifiée, et notez tout écart dans la colonne Remarque.

| Réf. | Étapes | Résultat attendu | OK | Remarque |
|---|---|---|---|---|
| CA1.1 | Semaine > Importer un menu > Choisir le fichier, puis choisir le fichier de test | Un aperçu s'affiche : 28 repas, 5 recettes, total de chaque jour. Revenez en arrière sans valider : la semaine du 21/12 reste vide | ☐ | |
| CA1.2 | Refaire l'import et toucher « Valider l'import » | La semaine du 21 au 27/12 s'affiche avec les totaux 1 325, 1 388, 1 390, 1 649, 1 965, 1 639 et 1 639 kcal | ☐ | |
| CA1.3 | Importer un fichier qui n'est pas un menu (une photo, un PDF) | Le message « Ce fichier ne peut pas être importé » s'affiche, et le planning n'a pas changé | ☐ | |
| CA1.4 | Réimporter le même fichier | L'avertissement « Un menu existe déjà sur ces dates » s'affiche. Après « Remplacer le menu », chaque jour a toujours 4 repas, sans doublon | ☐ | |
| CA5.1 | Dans la semaine, toucher un repas en vert (une recette) | La fiche s'ouvre avec les portions, le temps, les kcal, les ingrédients, les étapes et la conservation | ☐ | |
| CA5.2 | À vérifier à partir du lundi 28/12 | La semaine du 21/12 garde le nom et les kcal des repas ; la fiche indique que le détail n'est plus disponible | ☐ | |
| CA5.3 | Onglet Recettes | Les 5 recettes de la semaine du 21/12 sont listées | ☐ | |
| CA10.1 | Activer le mode avion, fermer et rouvrir l'application | Tout s'affiche normalement | ☐ | |
| CA10.2 | Fermer complètement l'application (depuis les applications récentes), puis la rouvrir | Le menu importé est toujours là | ☐ | |

## Points à observer en plus

- Les quatre onglets en bas d'écran : Aujourd'hui, Semaine, Recettes, Suivi.
- L'affichage en mode sombre du téléphone.
- Le vendredi 25/12 est signalé à +315 kcal au-dessus du repère, les autres jours restent neutres.

## Ce qui n'est pas dans ce lot

La validation des repas, les écarts et les estimations (lot 2), les ajustements du planning (lot 3), le poids, la synthèse et les réglages (lot 4).
