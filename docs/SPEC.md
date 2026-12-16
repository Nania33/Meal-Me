# Spécifications : Meal&Me, application Android de menus et de suivi des calories

| | |
|---|---|
| Version | 1.2, choix techniques pris en compte (voir TECH.md) |
| Périmètre | V1 |

Les références supprimées ne sont pas réattribuées (chapitre 9).

## 1. Contexte

### 1.1 Situation actuelle

- Les applications qui estiment les calories d'un repas à partir d'une photo demandent un abonnement payant.
- Un skill Claude, « menus-semaine », produit chaque semaine un PDF avec le menu, les recettes et la liste de courses. Ce PDF ne permet aucun suivi.

### 1.2 Objectif

Disposer d'une application personnelle qui affiche le menu et les recettes de la semaine, et qui suit les calories et le poids, sans autre abonnement que Claude Pro.

### 1.3 Répartition des rôles

| Claude (skill, abonnement Pro) | Application |
|---|---|
| Conçoit le menu et les recettes | Importe et affiche le menu et les recettes |
| Calcule les calories des recettes | Additionne les calories par jour |
| Applique les règles diététiques (exclusions, saison, variété, conservation, 6 semaines sans répétition) | Permet des ajustements simples du planning |
| Produit la liste de courses, dans le PDF | Suit les repas, les écarts et le poids |
| Estime les calories d'une photo de repas | Enregistre l'estimation recopiée |

L'application n'appelle aucun service d'IA : l'abonnement Claude Pro ne donne pas accès à l'API, qui est facturée séparément.

### 1.4 Hors périmètre de la V1

- Génération de menus ou analyse de photos dans l'application
- Préparation de la demande à envoyer à Claude
- Contrôle des aliments exclus, laissé à Claude
- Liste de courses, qui reste dans le PDF
- Modification des ingrédients ou des quantités d'une recette
- Archives des recettes passées
- Protéines, glucides et lipides
- Suivi des activités physiques
- Moyenne hebdomadaire des calories
- Import par copier-coller ou par partage vers l'application
- Sauvegarde, synchronisation, compte utilisateur
- Notifications

## 2. Utilisateurs

Une seule utilisatrice, sur son téléphone Android (Samsung S22). Il n'y a ni compte, ni connexion, ni partage.

| Caractéristique | Valeur |
|---|---|
| Objectif | Perte de poids |
| Repère quotidien | 1 650 kcal par défaut, modifiable |
| Poids cible | Facultatif, modifiable |

Le repère n'est pas une cible à atteindre : une journée en dessous n'est pas une anomalie.

## 3. Fonctionnalités

### F1. Importer le menu de la semaine

- L'import se fait par fichier, choisi avec le sélecteur de fichiers Android depuis le bouton « Importer ».
- Un aperçu (dates, repas, recettes) s'affiche avant validation.
- Un fichier invalide est refusé en entier, avec un message qui indique l'erreur.
- Si des dates sont déjà couvertes, l'application demande s'il faut remplacer le menu. Les repas déjà validés et les écarts sont conservés.

### F2. Consulter et ajuster le planning

- Le planning présente, pour chaque jour, les repas et le total en kcal.
- Ajustements possibles sur un repas non validé :
  - le déplacer ou l'échanger avec un autre ;
  - le remplacer par un restaurant, au forfait de 850 kcal ;
  - le supprimer.
- Les totaux sont recalculés aussitôt.

### F3. Suivre les repas du jour

- Les repas du menu sont préremplis. Un geste suffit pour les valider, et la validation peut être annulée.
- Deux totaux sont affichés : le **prévu** (tous les repas du planning et les écarts) et le **consommé** (repas validés et écarts).
- Un jour passé peut être complété ou corrigé.

### F4. Saisir un écart ou une estimation

- Un écart (collation, petit plaisir, autre) comporte un libellé et un nombre de kcal. Il peut être modifié ou supprimé.
- Pour un repas pris en photo, l'utilisatrice envoie la photo à Claude, en dehors de l'application, puis recopie l'estimation en kcal.
- L'estimation remplace les kcal du repas concerné, par exemple le forfait restaurant de 850 kcal. Son origine (forfait, recette, estimation Claude, saisie manuelle) est indiquée.
- L'application ne stocke pas la photo.

### F5. Consulter les recettes de la semaine

- La liste présente les recettes de la semaine en cours et des semaines à venir déjà importées.
- La fiche affiche les portions, le temps, les kcal par portion, les ingrédients, les étapes et le conseil de conservation et de réchauffage.
- Une fois la semaine terminée, le détail de ses recettes est effacé. Le planning garde le nom et les kcal de chaque repas.

### F6. Suivre le poids

- Une pesée comporte une date et un poids en kg, à une décimale. Il y a au maximum une pesée par jour.
- Une courbe montre l'évolution dans le temps. Le poids cible, s'il est renseigné, y figure sous forme de ligne.
- Une pesée peut être modifiée ou supprimée.

### F8. Afficher la synthèse de la semaine

- Total consommé de chaque jour et écart avec le repère, sans moyenne
- Variation de poids sur la semaine, s'il y a au moins deux pesées

### F9. Régler l'application

- Repère quotidien en kcal : 1 650 par défaut. Une modification s'applique à l'affichage de tous les jours, y compris passés.
- Poids cible en kg : vide par défaut. Il peut être effacé.

## 4. Règles de gestion

| Réf. | Règle |
|---|---|
| RG1 | Total d'un jour = somme des repas + somme des écarts. |
| RG2 | Un repas au restaurant ou chez quelqu'un compte 850 kcal, sauf si une estimation est saisie. |
| RG3 | Écart avec le repère = total du jour - repère. |
| RG4 | Jusqu'au repère inclus, le total s'affiche de façon neutre. Au-dessus, une alerte discrète s'affiche, sans message bloquant. |
| RG5 | Le jeudi, le midi et le soir sont prévus par défaut comme deux repas au restaurant, à 850 kcal chacun. Ils figurent dans le fichier d'import. |
| RG7 | La semaine va du lundi au dimanche. |
| RG9 | Supprimer un repas ne modifie ni la recette ni la liste de courses du PDF. |

**Conséquence de RG4 et RG5** : avec le petit-déjeuner (190 kcal), un jeudi type est prévu à 1 890 kcal. Il déclenche donc l'alerte chaque semaine, sauf si une estimation plus basse est saisie ou si le repère est relevé.

## 5. Écrans

La navigation se fait par quatre onglets. L'application s'ouvre sur « Aujourd'hui ».

| Écran | Contenu | Actions |
|---|---|---|
| **Aujourd'hui** | Repas du jour, totaux prévu et consommé, repère, écarts | Valider un repas, saisir un écart ou une estimation, ouvrir une recette |
| **Semaine** | Planning du lundi au dimanche, total par jour, changement de semaine | Importer un menu, déplacer, échanger, remplacer, supprimer, ouvrir un jour |
| **Recettes** | Recettes de la semaine en cours et des semaines à venir | Ouvrir une fiche |
| **Suivi** | Courbe de poids et poids cible, synthèse de la semaine | Ajouter une pesée, changer de semaine, ouvrir les réglages |

Écrans secondaires : aperçu d'import, fiche recette, saisie d'un écart, d'une estimation ou d'une pesée, réglages.

États à prévoir :

- **Aucun menu importé** : message et bouton d'import. La saisie d'écarts et de pesées reste possible.
- **Aucune pesée** : message à la place de la courbe.
- **Import refusé** : message d'erreur, et les données existantes restent intactes.

## 6. Données

### 6.1 Modèle

| Entité | Attributs principaux | Conservation |
|---|---|---|
| **Semaine** | date de début, date de fin, date d'import | Illimitée |
| **Recette** | identifiant, nom, portions, temps, kcal par portion, ingrédients, étapes, conseil de conservation | Jusqu'à la fin de la semaine |
| **Ingrédient** | nom, quantité, unité | Comme la recette |
| **Repas** | date, créneau (petit-déjeuner, midi, collation, soir), type (recette, base fixe, restaurant, pizza, autre), libellé, recette liée, portion (1/2, 2/2 ou 1/1), kcal, origine des kcal, statut (prévu, validé, supprimé) | Illimitée |
| **Écart** | date, libellé, kcal | Illimitée |
| **Pesée** | date, poids | Illimitée |
| **Réglages** | repère quotidien, poids cible | Illimitée |

### 6.2 Fichier d'import

Le fichier est au format JSON. Extrait illustratif, limité à deux journées et à une recette abrégée :

```json
{
  "version": 1,
  "debut": "2026-12-14",
  "fin": "2026-12-20",
  "recettes": [
    {
      "id": "saumon-miel-moutarde",
      "nom": "Saumon miel-moutarde, potimarron et riz complet",
      "portions": 2,
      "temps_min": 25,
      "kcal_portion": 553,
      "ingredients": [
        { "nom": "Pavé de saumon", "quantite": 250, "unite": "g" },
        { "nom": "Riz complet", "quantite": 100, "unite": "g" }
      ],
      "etapes": ["Cuire le riz.", "Cuire le saumon et le potimarron."],
      "conservation": "2 jours au réfrigérateur."
    }
  ],
  "jours": [
    {
      "date": "2026-12-14",
      "repas": [
        { "creneau": "petit_dejeuner", "type": "base_fixe", "libelle": "Petit-déjeuner habituel", "kcal": 190 },
        { "creneau": "midi", "type": "recette", "recette": "saumon-miel-moutarde", "portion": 1 },
        { "creneau": "collation", "type": "base_fixe", "libelle": "Kiwi et Schoko-Bons", "kcal": 75 },
        { "creneau": "soir", "type": "recette", "recette": "saumon-miel-moutarde", "portion": 2 }
      ]
    },
    {
      "date": "2026-12-17",
      "repas": [
        { "creneau": "petit_dejeuner", "type": "base_fixe", "libelle": "Petit-déjeuner habituel", "kcal": 190 },
        { "creneau": "midi", "type": "restaurant", "libelle": "Restaurant", "kcal": 850 },
        { "creneau": "soir", "type": "restaurant", "libelle": "Restaurant", "kcal": 850 }
      ]
    }
  ]
}
```

Contrôles à l'import :

- le fichier est lisible et sa version est reconnue ;
- les dates sont valides et comprises entre le début et la fin ;
- chaque repas de type recette renvoie à une recette présente dans le fichier ;
- chaque recette a un nom, 1 ou 2 portions et un nombre de kcal positif ;
- chaque repas de type recette utilise une portion qui existe dans la recette ;
- chaque repas d'un autre type a un nombre de kcal positif.

### 6.3 Prérequis : adapter le skill « menus-semaine »

Le skill doit être modifié avant la mise en service de la V1 :

1. produire le fichier JSON en plus du PDF ;
2. prévoir le jeudi deux repas au restaurant à 850 kcal, au lieu de « rien à prévoir » ;
3. aligner son repère, aujourd'hui de 1 600 à 1 700 kcal, sur 1 650 kcal ;
4. demander chaque semaine quoi faire de la portion en trop quand le nombre de repas maison est impair.

## 7. Exigences non fonctionnelles

| Réf. | Exigence |
|---|---|
| ENF1 | L'application fonctionne entièrement hors connexion. |
| ENF2 | Les données restent sur le téléphone : aucun serveur, aucun outil de mesure d'audience. |
| ENF3 | L'interface est en français, avec les dates au format JJ/MM/AAAA et les poids en kg. |
| ENF4 | Valider un repas prévu demande un seul geste depuis l'écran « Aujourd'hui ». |
| ENF5 | L'application est installée directement sur le téléphone, sans publication sur le Play Store. |
| ENF6 | L'application fonctionne sur un Samsung S22 sous Android 16. |
| ENF7 | La sauvegarde automatique d'Android est désactivée pour l'application. |

**Risque accepté** : sans sauvegarde, la perte du téléphone, sa réinitialisation ou la désinstallation de l'application efface tout l'historique.

## 8. Critères d'acceptation

Sauf mention contraire, le repère est de 1 650 kcal.

### F1. Import

- **CA1.1** Étant donné un fichier valide, quand je le choisis depuis le bouton « Importer », alors je vois un aperçu et rien n'est enregistré avant ma validation.
- **CA1.2** Étant donné un aperçu, quand je valide, alors les repas et les recettes apparaissent aux bonnes dates.
- **CA1.3** Étant donné un repas qui renvoie à une recette absente du fichier, quand je l'importe, alors l'import est refusé, l'erreur est indiquée et mes données ne changent pas.
- **CA1.4** Étant donné une semaine déjà importée, quand j'importe un fichier sur les mêmes dates, alors une confirmation m'est demandée, et les repas déjà validés et les écarts sont conservés.

### F2. Planning

- **CA2.1** Étant donné un jour prévu à 1 378 kcal avec un déjeuner de 553 kcal, quand je remplace ce déjeuner par un restaurant, alors le total prévu passe à 1 675 kcal.
- **CA2.2** Quand j'échange deux repas non validés, alors chacun prend la place de l'autre et les totaux des deux jours sont recalculés.
- **CA2.3** Quand je supprime un repas, alors ses kcal sont retirées du total et sa recette reste consultable pendant la semaine.
- **CA2.4** Étant donné un repas validé, quand je veux le déplacer, alors je dois d'abord annuler sa validation.

### F3. Suivi des repas

- **CA3.1** Étant donné un repas prévu, quand je le valide d'un geste, alors ses kcal s'ajoutent au total consommé.
- **CA3.2** Quand j'annule la validation, alors ses kcal sont retirées du total consommé.
- **CA3.3** Étant donné un total de 1 450 ou de 1 650 kcal, alors il s'affiche de façon neutre, sans alerte.
- **CA3.4** Étant donné un jeudi type importé, alors le total prévu est de 1 890 kcal et le dépassement de 240 kcal est signalé discrètement.

### F4. Écarts et estimations

- **CA4.1** Étant donné un total consommé de 1 600 kcal, quand j'ajoute un écart de 100 kcal, alors le total passe à 1 700 kcal et le dépassement de 50 kcal est signalé discrètement.
- **CA4.2** Étant donné un restaurant à 850 kcal, quand je saisis une estimation de 700 kcal, alors le repas compte 700 kcal et son origine est « estimation Claude ».
- **CA4.3** Quand je saisis une valeur négative, vide ou non numérique, alors l'enregistrement est refusé avec un message.

### F5. Recettes

- **CA5.1** Étant donné un repas de la semaine lié à une recette, quand je l'ouvre, alors j'accède à sa fiche complète.
- **CA5.2** Étant donné une semaine terminée, quand je consulte son planning, alors je vois le nom et les kcal des repas, sans la fiche recette.
- **CA5.3** Étant donné une semaine en cours, quand j'importe la suivante, alors les recettes de la semaine en cours restent consultables.

### F6. Poids

- **CA6.1** Quand j'enregistre une pesée, alors elle apparaît sur la courbe à la bonne date.
- **CA6.2** Étant donné une pesée à une date, quand j'en saisis une autre à la même date, alors elle la remplace après confirmation.

### F8. Synthèse

- **CA8.1** Étant donné un lundi à 1 500 kcal et un mardi à 1 700 kcal, alors la synthèse affiche -150 kcal pour lundi et +50 kcal pour mardi, sans moyenne.
- **CA8.2** Étant donné une première pesée à 60,5 kg et une dernière à 60,0 kg dans la semaine, alors la variation affichée est de -0,5 kg.

### F9. Réglages

- **CA9.1** Étant donné un total de 1 700 kcal signalé en dépassement, quand je passe le repère à 1 750 kcal, alors l'alerte disparaît.
- **CA9.2** Quand je renseigne un poids cible, alors une ligne apparaît sur la courbe ; quand je l'efface, alors elle disparaît.

### Transverse

- **CA10.1** Étant donné un téléphone en mode avion, alors toutes les fonctions sont utilisables.
- **CA10.2** Quand je ferme puis rouvre l'application, alors toutes mes saisies sont présentes.

## 9. Historique des décisions

| Version | Changement |
|---|---|
| 1.2 | Nom Meal&Me ; F1 : import par le sélecteur de fichiers uniquement ; ENF7 ajoutée |
| 1.1 | Fichier d'import : recettes à 1 portion acceptées, pour les semaines à nombre impair de repas maison |
| 1.0 | F5 : détail des recettes consultable pendant la semaine, puis effacé (confirmé) |
| 0.2 | F2 : avertissement de conservation au-delà de 3 jours supprimé |
| 0.2 | F7 et RG8 : suivi des activités physiques supprimé |
| 0.2 | RG6 : moyenne hebdomadaire supprimée, avec la notion de journée incomplète |
| 0.2 | RG3 et RG4 : repère unique de 1 650 kcal, au lieu de la plage de 1 600 à 1 700 |
| 0.2 | RG5 : jeudi compté comme deux repas au restaurant |
| 0.2 | F5 : recettes passées non archivées ; macros supprimées |
| 0.2 | F9 ajoutée : repère et poids cible modifiables |
| 0.2 | Autres hypothèses de la version 0.1 acceptées |
| 0.1 | Première version |
