import { readFileSync } from 'fs';
import { join } from 'path';

import { controlerImport } from '@/domain/import';
import { totalJour } from '@/domain/totaux';
import type { SemaineImport } from '@/domain/types';

import type { Bdd } from './bdd';
import { bddDeTest } from './bdd-node.test-util';
import { migrer, VERSION_SCHEMA } from './schema';
import {
  compterRepasEntre, importerSemaine, purgerRecettesPassees, recette, recettesVisibles, repasEntre,
} from './semaines';

function semaineReelle(): SemaineImport {
  const r = controlerImport(readFileSync(join(__dirname, '../../test-data/menus-semaine-2026-12-21.json'), 'utf8'));
  if (!r.ok) throw new Error(r.erreurs.join('\n'));
  return r.semaine;
}

let bdd: Bdd;
beforeEach(async () => {
  bdd = bddDeTest();
  await migrer(bdd);
});

it('crée le schéma, et une seconde migration ne change rien', async () => {
  await migrer(bdd);
  expect(await bdd.getFirstAsync('PRAGMA user_version')).toEqual({ user_version: VERSION_SCHEMA });
  expect(await bdd.getFirstAsync('SELECT repere, poids_cible FROM reglages')).toEqual({ repere: 1650, poids_cible: null });
});

it('CA1.2 : importe les repas aux bonnes dates, avec les totaux du carnet', async () => {
  await importerSemaine(bdd, semaineReelle());
  const repas = await repasEntre(bdd, '2026-12-21', '2026-12-27');
  const parJour = ['21', '22', '23', '24', '25', '26', '27'].map((j) => totalJour(repas.filter((m) => m.date === `2026-12-${j}`)));
  expect(parJour).toEqual([1325, 1388, 1390, 1649, 1965, 1639, 1639]);
  expect(repas.filter((m) => m.date === '2026-12-21').map((m) => m.creneau)).toEqual(['petit_dejeuner', 'midi', 'collation', 'soir']);
  expect(repas.find((m) => m.type === 'restaurant')?.origineKcal).toBe('forfait');
  expect(repas.find((m) => m.date === '2026-12-24' && m.creneau === 'midi')).toMatchObject({ portion: 1, portionsRecette: 1 });
});

it('CA1.3 : une erreur pendant l\'enregistrement ne laisse aucune trace', async () => {
  const s = semaineReelle();
  (s.recettes[2] as any).nom = null;
  await expect(importerSemaine(bdd, s)).rejects.toThrow();
  expect(await compterRepasEntre(bdd, '2026-12-21', '2026-12-27')).toBe(0);
  expect(await bdd.getFirstAsync('SELECT COUNT(*) AS n FROM semaines')).toEqual({ n: 0 });
});

it('CA1.4 : un réimport conserve les repas validés et les écarts', async () => {
  await importerSemaine(bdd, semaineReelle());
  await bdd.runAsync(`UPDATE repas SET statut = 'valide' WHERE date = '2026-12-21' AND creneau = 'midi'`);
  await bdd.runAsync(`INSERT INTO ecarts (date, libelle, kcal) VALUES ('2026-12-21', 'Carré de chocolat', 60)`);
  expect(await compterRepasEntre(bdd, '2026-12-21', '2026-12-27')).toBe(28);

  const nouvelle = semaineReelle();
  nouvelle.repas = nouvelle.repas.map((m) => (m.creneau === 'midi' ? { ...m, libelle: 'Nouveau midi', kcal: 500 } : m));
  await importerSemaine(bdd, nouvelle);

  const lundi = await repasEntre(bdd, '2026-12-21', '2026-12-21');
  expect(lundi.find((m) => m.creneau === 'midi')).toMatchObject({ statut: 'valide', libelle: 'Poulet au paprika, butternut rôtie et boulgour' });
  const mardi = await repasEntre(bdd, '2026-12-22', '2026-12-22');
  expect(mardi.find((m) => m.creneau === 'midi')?.libelle).toBe('Nouveau midi');
  expect(await compterRepasEntre(bdd, '2026-12-21', '2026-12-27')).toBe(28);
  expect(await bdd.getFirstAsync('SELECT COUNT(*) AS n FROM ecarts')).toEqual({ n: 1 });
  // La recette du repas validé reste consultable.
  expect(await recette(bdd, lundi.find((m) => m.creneau === 'midi')!.recetteCle!)).not.toBeNull();
});

it('CA5.1 : la fiche recette est complète pendant la semaine', async () => {
  await importerSemaine(bdd, semaineReelle());
  const visibles = await recettesVisibles(bdd, '2026-12-23');
  expect(visibles).toHaveLength(5);
  const dahl = visibles.find((r) => r.nom.startsWith('Dahl'))!;
  expect(dahl.ingredients?.length).toBeGreaterThan(5);
  expect(dahl.etapes?.length).toBeGreaterThan(3);
});

it('CA5.2 : après la semaine, le planning garde nom et kcal, sans la fiche', async () => {
  await importerSemaine(bdd, semaineReelle());
  await purgerRecettesPassees(bdd, '2026-12-28');
  expect(await recettesVisibles(bdd, '2026-12-28')).toHaveLength(0);
  const repas = await repasEntre(bdd, '2026-12-21', '2026-12-21');
  const midi = repas.find((m) => m.creneau === 'midi')!;
  expect(midi).toMatchObject({ libelle: 'Poulet au paprika, butternut rôtie et boulgour', kcal: 531 });
  expect(await recette(bdd, midi.recetteCle!)).toMatchObject({ ingredients: null, etapes: null });
});

it('CA5.3 : importer la semaine suivante garde les recettes de la semaine en cours', async () => {
  await importerSemaine(bdd, semaineReelle());
  const suivante = semaineReelle();
  suivante.debut = '2026-12-28';
  suivante.fin = '2027-01-03';
  const jours = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
  suivante.repas = suivante.repas.map((m) => ({ ...m, date: jours[Number(m.date.slice(8)) - 21] }));
  await importerSemaine(bdd, suivante);
  await purgerRecettesPassees(bdd, '2026-12-24');
  const visibles = await recettesVisibles(bdd, '2026-12-24');
  expect(visibles).toHaveLength(10);
  expect(visibles.every((r) => r.ingredients !== null)).toBe(true);
});
