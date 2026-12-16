import type { Creneau, Ingredient, SemaineImport, TypeRepas } from '@/domain/types';

import type { Bdd } from './bdd';

export type OrigineKcal = 'recette' | 'forfait' | 'menu' | 'estimation' | 'manuel';
export type StatutRepas = 'prevu' | 'valide' | 'supprime';

export type RepasEnregistre = {
  id: number;
  date: string;
  creneau: Creneau;
  type: TypeRepas;
  libelle: string;
  kcal: number;
  origineKcal: OrigineKcal;
  recetteCle: string | null;
  portion: number | null;
  /** nombre de portions de la recette liée, pour afficher « 1/2 » */
  portionsRecette: number | null;
  statut: StatutRepas;
};

export type RecetteEnregistree = {
  cle: string;
  nom: string;
  portions: number;
  tempsMin: number;
  kcalPortion: number;
  semaineDebut: string;
  semaineFin: string;
  /** null une fois la semaine terminée (F5) */
  ingredients: Ingredient[] | null;
  etapes: string[] | null;
  conservation: string | null;
};

type LigneRepas = {
  id: number; date: string; creneau: Creneau; type: TypeRepas; libelle: string; kcal: number;
  origine_kcal: OrigineKcal; recette_cle: string | null; portion: number | null; statut: StatutRepas;
  portions_recette: number | null;
};

type LigneRecette = {
  cle: string; nom: string; portions: number; temps_min: number; kcal_portion: number;
  debut: string; fin: string; ingredients: string | null; etapes: string | null; conservation: string | null;
};

const versRepas = (l: LigneRepas): RepasEnregistre => ({
  id: l.id, date: l.date, creneau: l.creneau, type: l.type, libelle: l.libelle, kcal: l.kcal,
  origineKcal: l.origine_kcal, recetteCle: l.recette_cle, portion: l.portion, portionsRecette: l.portions_recette, statut: l.statut,
});

const versRecette = (l: LigneRecette): RecetteEnregistree => ({
  cle: l.cle, nom: l.nom, portions: l.portions, tempsMin: l.temps_min, kcalPortion: l.kcal_portion,
  semaineDebut: l.debut, semaineFin: l.fin,
  ingredients: l.ingredients ? JSON.parse(l.ingredients) : null,
  etapes: l.etapes ? JSON.parse(l.etapes) : null,
  conservation: l.conservation,
});

const ORDRE_CRENEAU = `CASE creneau WHEN 'petit_dejeuner' THEN 0 WHEN 'midi' THEN 1 WHEN 'collation' THEN 2 ELSE 3 END`;

/** Nombre de repas déjà enregistrés sur la période : s'il y en a, l'import demande confirmation (CA1.4). */
export async function compterRepasEntre(bdd: Bdd, debut: string, fin: string): Promise<number> {
  const l = await bdd.getFirstAsync<{ n: number }>(
    `SELECT COUNT(*) AS n FROM repas WHERE date BETWEEN ? AND ? AND statut != 'supprime'`, debut, fin);
  return l?.n ?? 0;
}

/**
 * Enregistre une semaine contrôlée, en une seule transaction (CA1.2, CA1.3).
 * Sur des dates déjà couvertes, les repas validés et les écarts sont conservés (CA1.4).
 */
export async function importerSemaine(bdd: Bdd, s: SemaineImport, maintenant = new Date()): Promise<void> {
  await bdd.withTransactionAsync(async () => {
    await bdd.runAsync('INSERT INTO semaines (debut, fin, importee_le) VALUES (?, ?, ?)', s.debut, s.fin, maintenant.toISOString());
    const ligne = await bdd.getFirstAsync<{ id: number }>('SELECT MAX(id) AS id FROM semaines');
    const semaineId = ligne!.id;
    const cle = (id: string) => `${semaineId}:${id}`;

    for (const r of s.recettes)
      await bdd.runAsync(
        `INSERT INTO recettes (cle, semaine_id, id, nom, portions, temps_min, kcal_portion, ingredients, etapes, conservation)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        cle(r.id), semaineId, r.id, r.nom, r.portions, r.tempsMin, r.kcalPortion,
        JSON.stringify(r.ingredients), JSON.stringify(r.etapes), r.conservation);

    await bdd.runAsync(`DELETE FROM repas WHERE date BETWEEN ? AND ? AND statut != 'valide'`, s.debut, s.fin);
    const valides = await bdd.getAllAsync<{ date: string; creneau: string }>(
      `SELECT date, creneau FROM repas WHERE date BETWEEN ? AND ?`, s.debut, s.fin);
    const occupes = new Set(valides.map((v) => `${v.date}|${v.creneau}`));

    for (const m of s.repas) {
      if (occupes.has(`${m.date}|${m.creneau}`)) continue;
      const origine: OrigineKcal = m.type === 'recette' ? 'recette' : m.type === 'restaurant' ? 'forfait' : 'menu';
      await bdd.runAsync(
        `INSERT INTO repas (date, creneau, type, libelle, kcal, origine_kcal, recette_cle, portion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        m.date, m.creneau, m.type, m.libelle, m.kcal, origine, m.recetteId ? cle(m.recetteId) : null, m.portion);
    }

    // Ménage : recettes et semaines remplacées qui ne servent plus à aucun repas.
    await bdd.runAsync(
      `DELETE FROM recettes WHERE semaine_id != ? AND cle NOT IN (SELECT recette_cle FROM repas WHERE recette_cle IS NOT NULL)`,
      semaineId);
    await bdd.runAsync(
      `DELETE FROM semaines WHERE id != ? AND id NOT IN (SELECT semaine_id FROM recettes)
         AND NOT EXISTS (SELECT 1 FROM repas WHERE repas.date BETWEEN semaines.debut AND semaines.fin)`,
      semaineId);
  });
}

/** Repas de la période, sans les repas supprimés, dans l'ordre de la journée. */
export async function repasEntre(bdd: Bdd, debut: string, fin: string): Promise<RepasEnregistre[]> {
  const lignes = await bdd.getAllAsync<LigneRepas>(
    `SELECT repas.*, recettes.portions AS portions_recette FROM repas LEFT JOIN recettes ON recettes.cle = repas.recette_cle
     WHERE date BETWEEN ? AND ? AND statut != 'supprime' ORDER BY date, ${ORDRE_CRENEAU}`, debut, fin);
  return lignes.map(versRepas);
}

/** Recettes de la semaine en cours et des semaines à venir (F5). */
export async function recettesVisibles(bdd: Bdd, aujourdhui: string): Promise<RecetteEnregistree[]> {
  const lignes = await bdd.getAllAsync<LigneRecette>(
    `SELECT r.*, s.debut, s.fin FROM recettes r JOIN semaines s ON s.id = r.semaine_id
     WHERE s.fin >= ? ORDER BY s.debut, r.nom`, aujourdhui);
  return lignes.map(versRecette);
}

export async function recette(bdd: Bdd, cle: string): Promise<RecetteEnregistree | null> {
  const l = await bdd.getFirstAsync<LigneRecette>(
    `SELECT r.*, s.debut, s.fin FROM recettes r JOIN semaines s ON s.id = r.semaine_id WHERE r.cle = ?`, cle);
  return l ? versRecette(l) : null;
}

/** Efface le détail des recettes des semaines terminées ; le planning garde nom et kcal (F5, CA5.2). */
export async function purgerRecettesPassees(bdd: Bdd, aujourdhui: string): Promise<void> {
  await bdd.runAsync(
    `UPDATE recettes SET ingredients = NULL, etapes = NULL, conservation = NULL
     WHERE ingredients IS NOT NULL AND semaine_id IN (SELECT id FROM semaines WHERE fin < ?)`, aujourdhui);
}

/** Bornes des semaines importées, pour savoir où il y a des menus. */
export async function premiereDateAvecRepas(bdd: Bdd, aPartirDe: string): Promise<string | null> {
  const l = await bdd.getFirstAsync<{ d: string | null }>(
    `SELECT MIN(date) AS d FROM repas WHERE date >= ? AND statut != 'supprime'`, aPartirDe);
  return l?.d ?? null;
}
