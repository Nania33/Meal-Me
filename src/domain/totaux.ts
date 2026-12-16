export const REPERE_PAR_DEFAUT = 1650;

/** RG1 : total d'un jour = somme des repas + somme des écarts. */
export function totalJour(repas: { kcal: number }[], ecarts: { kcal: number }[] = []): number {
  return [...repas, ...ecarts].reduce((somme, x) => somme + x.kcal, 0);
}

/** RG3 : écart avec le repère. */
export function ecartRepere(total: number, repere: number = REPERE_PAR_DEFAUT): number {
  return total - repere;
}

/** RG4 : alerte au-dessus du repère, jamais en dessous ni à égalité. */
export function depasseRepere(total: number, repere: number = REPERE_PAR_DEFAUT): boolean {
  return total > repere;
}

/** « 1 650 » : séparateur de milliers français, avec une espace insécable. */
export function formaterKcal(kcal: number): string {
  return String(Math.round(kcal)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
