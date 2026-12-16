import { REPERE_PAR_DEFAUT } from '@/domain/totaux';

import type { Bdd } from './bdd';

export async function lireRepere(bdd: Bdd): Promise<number> {
  const l = await bdd.getFirstAsync<{ repere: number }>('SELECT repere FROM reglages WHERE id = 1');
  return l?.repere ?? REPERE_PAR_DEFAUT;
}
