import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { RepasEnregistre } from '@/db/semaines';
import { dateLongue, majuscule } from '@/domain/dates';
import { totalJour } from '@/domain/totaux';
import { LIBELLES_CRENEAUX } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';

import { Carte } from './carte';
import { ThemedText } from './themed-text';
import { TotalJour } from './total-jour';

/** Les repas d'un jour, dans l'ordre de la journée, avec le total prévu. */
export function CarteJour({ date, repas, repere, avecTitre = true }: {
  date: string;
  repas: RepasEnregistre[];
  repere: number;
  avecTitre?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <Carte>
      {avecTitre ? <ThemedText type="subtitle">{majuscule(dateLongue(date))}</ThemedText> : null}
      {repas.length === 0 ? (
        <ThemedText themeColor="textSecondary">Aucun repas prévu.</ThemedText>
      ) : (
        repas.map((m) => {
          const ouvrable = m.recetteCle !== null;
          return (
            <Pressable
              key={m.id}
              disabled={!ouvrable}
              accessibilityRole={ouvrable ? 'link' : undefined}
              accessibilityHint={ouvrable ? 'Ouvre la recette' : undefined}
              onPress={() => ouvrable && router.push({ pathname: '/recette/[cle]', params: { cle: m.recetteCle! } })}
              style={({ pressed }) => [styles.repas, { borderTopColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.creneau}>{LIBELLES_CRENEAUX[m.creneau]}</ThemedText>
              <View style={styles.milieu}>
                <ThemedText style={ouvrable ? { color: theme.accent } : undefined}>{m.libelle}</ThemedText>
                {m.portion ? <ThemedText type="small" themeColor="textSecondary">Portion {m.portion}/{m.portionsRecette ?? 2}</ThemedText> : null}
              </View>
              <ThemedText type="small">{m.kcal} kcal</ThemedText>
            </Pressable>
          );
        })
      )}
      <View style={[styles.total, { borderTopColor: theme.border }]}>
        <TotalJour total={totalJour(repas)} repere={repere} />
      </View>
    </Carte>
  );
}

const styles = StyleSheet.create({
  repas: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two, paddingTop: Spacing.two, borderTopWidth: StyleSheet.hairlineWidth },
  creneau: { width: 92, paddingTop: 2 },
  milieu: { flex: 1 },
  total: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two },
});
