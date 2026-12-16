import { depasseRepere, ecartRepere, formaterKcal, totalJour } from './totaux';
import { dateCourte, dateLongue, joursEntre, lireDate, lundiDe } from './dates';

describe('totaux (RG1, RG3, RG4)', () => {
  it('additionne repas et écarts', () => {
    expect(totalJour([{ kcal: 190 }, { kcal: 553 }], [{ kcal: 100 }])).toBe(843);
  });
  it('CA2.1 : remplacer un déjeuner de 553 kcal par un restaurant', () => {
    expect(1378 - 553 + 850).toBe(1675);
    expect(ecartRepere(1675)).toBe(25);
  });
  it('CA3.3 : 1 450 et 1 650 kcal sont neutres', () => {
    expect(depasseRepere(1450)).toBe(false);
    expect(depasseRepere(1650)).toBe(false);
  });
  it('CA3.4 : le jeudi type à 1 890 kcal dépasse de 240', () => {
    expect(depasseRepere(1890)).toBe(true);
    expect(ecartRepere(1890)).toBe(240);
  });
  it('suit un repère modifié', () => {
    expect(depasseRepere(1700, 1750)).toBe(false);
  });
  it('formate les kcal à la française', () => {
    expect(formaterKcal(1965)).toBe('1 965');
    expect(formaterKcal(531)).toBe('531');
  });
});

describe('dates', () => {
  it('valide le format AAAA-MM-JJ', () => {
    expect(lireDate('2026-12-21')).toBe('2026-12-21');
    expect(lireDate('2026-02-30')).toBeNull();
    expect(lireDate('21/12/2026')).toBeNull();
  });
  it('liste les jours d\'une période', () => {
    expect(joursEntre('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });
  it('trouve le lundi de la semaine (RG7)', () => {
    expect(lundiDe('2026-12-27')).toBe('2026-12-21');
    expect(lundiDe('2026-12-21')).toBe('2026-12-21');
  });
  it('affiche les dates en français (ENF3)', () => {
    expect(dateLongue('2026-12-25')).toBe('vendredi 25 décembre');
    expect(dateCourte('2026-12-25')).toBe('25/12/2026');
  });
});
