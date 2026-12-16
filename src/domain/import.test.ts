import { readFileSync } from 'fs';
import { join } from 'path';

import { controlerImport } from './import';
import { totalJour } from './totaux';

const texteReel = readFileSync(join(__dirname, '../../test-data/menus-semaine-2026-12-21.json'), 'utf8');
const reel = () => JSON.parse(texteReel);

function erreursApres(modifier: (d: any) => void): string[] {
  const d = reel();
  modifier(d);
  const r = controlerImport(JSON.stringify(d));
  if (r.ok) throw new Error('le fichier aurait dû être refusé');
  return r.erreurs;
}

describe('fichier réel du 21 au 27 décembre 2026', () => {
  const r = controlerImport(texteReel);

  it('est accepté', () => {
    expect(r.ok).toBe(true);
  });

  it('donne les totaux du carnet PDF', () => {
    if (!r.ok) throw new Error();
    const totaux = ['21', '22', '23', '24', '25', '26', '27'].map((j) =>
      totalJour(r.semaine.repas.filter((m) => m.date === `2026-12-${j}`)),
    );
    expect(totaux).toEqual([1325, 1388, 1390, 1649, 1965, 1639, 1639]);
  });

  it('recopie le nom et les kcal de la recette dans le repas', () => {
    if (!r.ok) throw new Error();
    const lundiMidi = r.semaine.repas.find((m) => m.date === '2026-12-21' && m.creneau === 'midi');
    expect(lundiMidi).toMatchObject({ type: 'recette', libelle: 'Poulet au paprika, butternut rôtie et boulgour', kcal: 531, portion: 1 });
  });

  it('accepte une recette à 1 portion', () => {
    if (!r.ok) throw new Error();
    expect(r.semaine.recettes.find((x) => x.id === 'frittata-poireau-pommes-de-terre')?.portions).toBe(1);
  });

  it('accepte un fichier avec une marque UTF-8 en tête', () => {
    expect(controlerImport('﻿' + texteReel).ok).toBe(true);
  });
});

describe('fichiers refusés (CA1.3)', () => {
  it.each<[string, (d: any) => void, RegExp]>([
    ['recette absente', (d) => (d.jours[0].repas[1].recette = 'zzz'), /absente du fichier/],
    ['identifiant de recette non texte', (d) => (d.jours[0].repas[1].recette = ['x']), /absente du fichier/],
    ['kcal négatives', (d) => (d.jours[4].repas[1].kcal = -5), /nombre positif/],
    ['kcal en texte', (d) => (d.recettes[0].kcal_portion = '531'), /kcal_portion/],
    ['jour manquant', (d) => d.jours.pop(), /2026-12-27 : jour manquant/],
    ['date hors période', (d) => (d.jours[0].date = '2026-12-30'), /en dehors de la période/],
    ['date au mauvais format', (d) => (d.jours[0].date = '21/12/2026'), /Date invalide/],
    ['créneau en double', (d) => (d.jours[0].repas[1].creneau = 'soir'), /créneau en double/],
    ['version inconnue', (d) => (d.version = 2), /version/],
    ['repas qui ne sont pas une liste', (d) => (d.jours[0].repas = 'x'), /doit être une liste/],
    ['type inconnu', (d) => (d.jours[0].repas[0].type = 'goûter'), /type de repas inconnu/],
    ['portion invalide', (d) => (d.jours[0].repas[1].portion = 3), /portion/],
    ['portion utilisée deux fois', (d) => (d.jours[1].repas[1].portion = 1), /déjà utilisée/],
    ['portion 2 d\'une recette à 1 portion', (d) => (d.jours[3].repas[1].portion = 2), /recette à 1 portion/],
    ['3 portions', (d) => (d.recettes[0].portions = 3), /portions/],
    ['recette sans étapes', (d) => (d.recettes[0].etapes = []), /etapes/],
    ['ingrédient incomplet', (d) => delete d.recettes[0].ingredients[0].unite, /ingrédient incomplet/],
    ['identifiant de recette en double', (d) => (d.recettes[1].id = d.recettes[0].id), /en double/],
    ['dates dans le désordre', (d) => (d.fin = '2026-12-01'), /dans l'ordre/],
    ['date impossible', (d) => (d.debut = '2026-02-30'), /AAAA-MM-JJ/],
  ])('%s', (_nom, modifier, attendu) => {
    expect(erreursApres(modifier).join('\n')).toMatch(attendu);
  });

  it('refuse un texte qui n\'est pas du JSON', () => {
    expect(controlerImport('{pas du json')).toEqual({ ok: false, erreurs: ["Le fichier n'est pas un fichier JSON lisible."] });
  });

  it('refuse un tableau JSON', () => {
    expect(controlerImport('[]').ok).toBe(false);
  });
});
