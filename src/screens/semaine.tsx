import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { CarteJour } from '@/components/carte-jour';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { lireRepere } from '@/db/reglages';
import { repasEntre } from '@/db/semaines';
import { ajouterJours, aujourdhui, dateCourte, joursEntre, lireDate, lundiDe } from '@/domain/dates';
import { useChargement } from '@/hooks/use-chargement';
import { useTheme } from '@/hooks/use-theme';

/** Planning du lundi au dimanche (F2, consultation ; RG7). */
export function Semaine() {
  const bdd = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ date?: string }>();
  // Semaine de départ : celle demandée par un autre écran, sinon la semaine en cours.
  const base = lundiDe(lireDate(params.date) ?? aujourdhui());
  const [navigation, setNavigation] = useState({ base, decalage: 0 });
  const decalage = navigation.base === base ? navigation.decalage : 0;
  const lundi = ajouterJours(base, 7 * decalage);
  const dimanche = ajouterJours(lundi, 6);

  const { donnees, erreur } = useChargement(async () => ({
    repas: await repasEntre(bdd, lundi, dimanche),
    repere: await lireRepere(bdd),
  }), lundi);

  const fleche = (libelle: string, pas: number, etiquette: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={etiquette} onPress={() => setNavigation({ base, decalage: decalage + pas })}
      style={({ pressed }) => [styles.fleche, { borderColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
      <ThemedText type="subtitle" style={{ color: theme.accent }}>{libelle}</ThemedText>
    </Pressable>
  );

  return (
    <Ecran titre="Semaine">
      <View style={styles.navigation}>
        {fleche('‹', -1, 'Semaine précédente')}
        <ThemedText type="bold">Du {dateCourte(lundi).slice(0, 5)} au {dateCourte(dimanche)}</ThemedText>
        {fleche('›', 1, 'Semaine suivante')}
      </View>
      <Bouton libelle="Importer un menu" variante="secondaire" onPress={() => router.push('/import')} />
      {erreur ? <ThemedText themeColor="danger">{erreur}</ThemedText> : null}
      {donnees && donnees.repas.length === 0 ? (
        <Carte><ThemedText themeColor="textSecondary">Aucun menu importé pour cette semaine.</ThemedText></Carte>
      ) : null}
      {donnees && donnees.repas.length > 0
        ? joursEntre(lundi, dimanche).map((d) => (
            <CarteJour key={d} date={d} repas={donnees.repas.filter((m) => m.date === d)} repere={donnees.repere} />
          ))
        : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  fleche: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
