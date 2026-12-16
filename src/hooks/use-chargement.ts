import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/**
 * Charge des données et les recharge à chaque retour sur l'écran.
 * `cle` résume ce dont dépend le chargement (une date, un identifiant).
 */
export function useChargement<T>(charger: () => Promise<T>, cle: string): { donnees: T | undefined; erreur: string | null } {
  const [donnees, setDonnees] = useState<T>();
  const [erreur, setErreur] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      let actif = true;
      charger()
        .then((d) => { if (actif) { setDonnees(d); setErreur(null); } })
        .catch((e: unknown) => { if (actif) setErreur(e instanceof Error ? e.message : String(e)); });
      return () => { actif = false; };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cle]),
  );
  return { donnees, erreur };
}
