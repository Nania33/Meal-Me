# Choix techniques : Meal&Me

| | |
|---|---|
| Version | 1.0 |
| Date | 16/12/2026 |
| Référence | SPEC.md, version 1.2 |

## 1. Décisions

| Réf. | Décision | Raison |
|---|---|---|
| D1 | **React Native avec Expo**, dernière version stable du SDK au démarrage du lot 1 | Vous connaissez déjà Expo et ses builds en ligne ; pas besoin d'installer Android Studio |
| D2 | **Builds en ligne EAS** avec votre compte Expo existant | Comme pour votre application précédente |
| D3 | **Fichier APK** produit par un profil de build dédié, installé directement sur le S22 | ENF5 : pas de Play Store |
| D4 | **Mises à jour EAS Update** pour les correctifs entre deux builds | Pas de réinstallation de l'APK pour chaque correction |
| D5 | **Expo Router**, avec 4 onglets : Aujourd'hui, Semaine, Recettes, Suivi | Chapitre 5 de la spec |
| D6 | **Base SQLite locale** (expo-sqlite) | ENF1 et ENF2 : hors connexion, sans serveur |
| D7 | **Import par le sélecteur de fichiers Android** (expo-document-picker) | Le partage vers l'application est reporté après la V1 |
| D8 | **Sauvegarde automatique d'Android désactivée** (`android.allowBackup: false`) | Votre choix : aucune sauvegarde (ENF7) |
| D9 | **Courbe de poids dessinée dans l'application** (react-native-svg), sans bibliothèque de graphiques | Un seul graphique simple : une dépendance de moins |
| D10 | **Nom affiché : Meal&Me** ; identifiant Android : `com.mealandme.app` | L'identifiant ne pourra plus changer sans perdre les données |
| D11 | **Icône « assiette-jauge »** (piste B) : assiette entourée d'une jauge verte sur fond crème | Votre choix ; elle est dessinée aux formats Android dans le lot 1 |
| D12 | **TypeScript** | Les erreurs de types sont détectées avant le build |

Les modules Expo sont installés avec `npx expo install`, pour rester compatibles avec la version du SDK.

## 2. Architecture

L'application est organisée en trois couches, de façon à pouvoir tester les règles de gestion sans téléphone :

| Couche | Rôle | Contenu |
|---|---|---|
| **Écrans** | Affichage et saisie | Les 4 onglets et les écrans secondaires de la spec |
| **Règles** | Calculs et contrôles, sans dépendance à l'affichage ni à la base | Contrôle du fichier d'import, totaux (RG1), écart et alerte (RG3, RG4), synthèse (F8), purge des recettes (F5) |
| **Données** | Lecture et écriture dans SQLite | Une fonction par opération : importer une semaine, valider un repas, ajouter un écart, etc. |

### 2.1 Tables

| Table | Contenu | Remarque |
|---|---|---|
| `semaines` | début, fin, date d'import | |
| `recettes` | identifiant, semaine, nom, portions, temps, kcal par portion, ingrédients, étapes, conservation | Ingrédients et étapes vidés une fois la semaine terminée (F5) |
| `repas` | date, créneau, type, libellé, recette liée, portion, kcal, origine des kcal, statut | Le libellé et les kcal sont recopiés à l'import : le planning reste lisible après la purge des recettes |
| `ecarts` | date, libellé, kcal | |
| `pesees` | date (unique), poids | Une pesée par jour au maximum |
| `reglages` | repère quotidien, poids cible | Une seule ligne ; repère à 1 650 par défaut |

Le schéma porte un numéro de version. Chaque évolution passe par une migration qui conserve les données existantes : une mise à jour de l'application ne doit jamais effacer l'historique.

### 2.2 Import (F1)

1. Le bouton « Importer », dans l'onglet Semaine, ouvre le sélecteur de fichiers Android.
2. L'application lit le fichier et applique les contrôles du chapitre 6.2 de la spec. Ce sont les mêmes que ceux du script `verifier_import.py` du skill.
3. L'aperçu s'affiche. Rien n'est écrit tant que vous n'avez pas validé.
4. À la validation, tout est enregistré en une seule transaction : en cas d'erreur, la base reste dans son état précédent (CA1.3).
5. En cas de dates déjà couvertes, les repas validés et les écarts sont conservés (CA1.4).

### 2.3 Dates

- « Aujourd'hui » suit la date du téléphone, à l'heure locale.
- Les dates sont stockées au format AAAA-MM-JJ, sans heure, pour éviter les décalages de fuseau horaire.
- La purge des recettes des semaines terminées a lieu à l'ouverture de l'application.

## 3. Qualité

| Niveau | Qui | Quoi |
|---|---|---|
| Tests automatiques | Claude, à chaque modification | Règles de calcul (RG1 à RG5), contrôles d'import (avec les cas d'erreur déjà testés sur le script du skill), réimport, purge |
| Jeu de test réel | Claude | Le fichier `menus-semaine-2026-12-21.json` : il doit s'importer sans erreur, avec les totaux du carnet PDF (1 325, 1 388, 1 390, 1 649, 1 965, 1 639 et 1 639 kcal) |
| Recette | Vous, sur le S22 | Les critères d'acceptation du lot, cochés un par un |

Un lot n'est terminé que lorsque tous ses critères d'acceptation sont validés sur le téléphone.

## 4. Lots

| Lot | Fonctionnalités | Critères d'acceptation | Ce que vous testez |
|---|---|---|---|
| 1 | Socle (projet, base, onglets, icône), F1 Import, F2 consultation du planning, F5 Recettes | CA1.1 à CA1.4, CA5.1 à CA5.3, CA10.1, CA10.2 | Importer le fichier du 21 décembre et le consulter |
| 2 | F3 Suivi des repas, F4 Écarts et estimations, RG4 alerte | CA3.1 à CA3.4, CA4.1 à CA4.3 | L'usage quotidien |
| 3 | F2 Ajustements du planning | CA2.1 à CA2.4 | Déplacer, échanger, remplacer, supprimer |
| 4 | F6 Poids, F8 Synthèse, F9 Réglages | CA6.1, CA6.2, CA8.1, CA8.2, CA9.1, CA9.2 | Le suivi dans le temps |

Le lot 1 se termine par un premier build APK. Les lots suivants passent par EAS Update quand c'est possible, et par un nouveau build quand un module natif est ajouté.

## 5. Prérequis

| Prérequis | Qui | Quand |
|---|---|---|
| Node.js installé sur le PC | Fait : version 26 présente (vérifié le 16/12) | — |
| Outil EAS en ligne de commande | Claude l'installe pour le projet, avec votre accord | Avant le premier build |
| Connexion à votre compte Expo depuis le PC (`eas login`) | Vous : je ne saisis pas vos identifiants | Avant le premier build |
| Installation d'applications de sources inconnues autorisée sur le S22, pour l'APK | Vous | À la fin du lot 1 |
| Un dossier durable pour le projet | Vous | Avant le lot 1 |

## 6. Risques

| Risque | Effet | Parade |
|---|---|---|
| Le fichier JSON de Claude varie d'une semaine à l'autre | Import refusé | Contrôle strict avec messages clairs ; le skill vérifie le fichier avant de l'envoyer |
| Pas de sauvegarde (risque accepté) | Perte de l'historique avec le téléphone | Aucune, par choix (ENF7) |
| File d'attente ou quota de builds de l'offre gratuite EAS | Délai pour obtenir un APK | Builds réservés aux fins de lot ; EAS Update pour le reste |
| Évolution du SDK Expo | Mise à niveau à prévoir un jour | Version figée pendant la V1 ; mise à niveau traitée comme un sujet à part |
| Script de contrôle absent du skill installé (constaté le 16/12) | Fichier non contrôlé avant l'envoi | L'application refait tous les contrôles à l'import |
