import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { CarteJour } from '@/components/carte-jour';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';
import { lireRepere } from '@/db/reglages';
import { premiereDateAvecRepas, repasEntre } from '@/db/semaines';
import { aujourdhui, dateLongue } from '@/domain/dates';
import { useChargement } from '@/hooks/use-chargement';

export function Aujourdhui() {
  const bdd = useSQLiteContext();
  const router = useRouter();
  const jour = aujourdhui();
  const { donnees, erreur } = useChargement(async () => ({
    repas: await repasEntre(bdd, jour, jour),
    repere: await lireRepere(bdd),
    prochain: await premiereDateAvecRepas(bdd, jour),
  }), jour);

  return (
    <Ecran titre="Aujourd'hui" sousTitre={dateLongue(jour)}>
      {erreur ? <ThemedText themeColor="danger">{erreur}</ThemedText> : null}
      {donnees && donnees.repas.length > 0 ? (
        <CarteJour date={jour} repas={donnees.repas} repere={donnees.repere} avecTitre={false} />
      ) : null}
      {donnees && donnees.repas.length === 0 ? (
        <Carte>
          <ThemedText type="bold">Aucun menu pour aujourd&apos;hui</ThemedText>
          <ThemedText themeColor="textSecondary">
            {donnees.prochain
              ? `Votre prochain menu commence ${dateLongue(donnees.prochain)}.`
              : 'Importez le fichier de la semaine préparé par Claude pour voir vos repas ici.'}
          </ThemedText>
          <Bouton
            libelle={donnees.prochain ? 'Voir la semaine' : 'Importer un menu'}
            variante={donnees.prochain ? 'secondaire' : 'principal'}
            onPress={() => router.push(donnees.prochain ? { pathname: '/semaine', params: { date: donnees.prochain } } : '/import')}
          />
        </Carte>
      ) : null}
    </Ecran>
  );
}
