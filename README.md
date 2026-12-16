# Meal&Me

Application Android personnelle de menus équilibrés et de suivi des calories et du poids. Les menus sont conçus par Claude avec le skill `menus-semaine`, puis importés dans l'application sous forme de fichier JSON.

| Dossier | Contenu |
|---|---|
| `docs/` | Spécifications (`SPEC.md`) et choix techniques (`TECH.md`) |
| `src/` | Code de l'application (React Native, Expo) |
| `skill/menus-semaine/` | Skill Claude qui produit le PDF et le fichier d'import, avec son script de contrôle |
| `test-data/` | Fichiers d'import réels servant de jeux de test |

## Commandes

```bash
npm install          # installer les dépendances
npx expo start       # lancer l'application en développement
npx tsc --noEmit     # vérifier les types
npx expo lint        # vérifier le style du code
```
