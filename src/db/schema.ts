import type { Bdd } from './bdd';

/**
 * Version du schéma. Toute évolution passe par une nouvelle étape de migration
 * qui conserve les données existantes (TECH.md, chapitre 2.1).
 */
export const VERSION_SCHEMA = 1;

const ETAPES: Record<number, string> = {
  1: `
    CREATE TABLE semaines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      debut TEXT NOT NULL,
      fin TEXT NOT NULL,
      importee_le TEXT NOT NULL
    );
    CREATE TABLE recettes (
      cle TEXT PRIMARY KEY,
      semaine_id INTEGER NOT NULL,
      id TEXT NOT NULL,
      nom TEXT NOT NULL,
      portions INTEGER NOT NULL,
      temps_min INTEGER NOT NULL,
      kcal_portion INTEGER NOT NULL,
      ingredients TEXT,
      etapes TEXT,
      conservation TEXT
    );
    CREATE TABLE repas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      creneau TEXT NOT NULL,
      type TEXT NOT NULL,
      libelle TEXT NOT NULL,
      kcal INTEGER NOT NULL,
      origine_kcal TEXT NOT NULL,
      recette_cle TEXT,
      portion INTEGER,
      statut TEXT NOT NULL DEFAULT 'prevu'
    );
    CREATE INDEX repas_date ON repas (date);
    CREATE TABLE ecarts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      libelle TEXT NOT NULL,
      kcal INTEGER NOT NULL
    );
    CREATE TABLE pesees (
      date TEXT PRIMARY KEY,
      poids REAL NOT NULL
    );
    CREATE TABLE reglages (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      repere INTEGER NOT NULL DEFAULT 1650,
      poids_cible REAL
    );
    INSERT INTO reglages (id) VALUES (1);
  `,
};

export async function migrer(bdd: Bdd): Promise<void> {
  const ligne = await bdd.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = ligne?.user_version ?? 0;
  while (version < VERSION_SCHEMA) {
    version += 1;
    await bdd.withTransactionAsync(async () => {
      await bdd.execAsync(ETAPES[version]);
      await bdd.execAsync(`PRAGMA user_version = ${version}`);
    });
  }
}
