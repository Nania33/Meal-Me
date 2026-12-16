import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { depasseRepere, ecartRepere, formaterKcal } from '@/domain/totaux';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/** Total du jour et écart avec le repère : neutre jusqu'au repère, alerte discrète au-dessus (RG3, RG4). */
export function TotalJour({ total, repere, libelle = 'Total prévu' }: { total: number; repere: number; libelle?: string }) {
  const theme = useTheme();
  const depasse = depasseRepere(total, repere);
  const ecart = ecartRepere(total, repere);
  return (
    <View style={styles.ligne}>
      <ThemedText type="smallBold" themeColor="textSecondary">{libelle}</ThemedText>
      <View style={styles.droite}>
        <ThemedText type="bold">{formaterKcal(total)} kcal</ThemedText>
        <View style={[styles.pastille, { backgroundColor: depasse ? theme.dangerBackground : theme.backgroundSelected }]}>
          <ThemedText type="small" style={{ color: depasse ? theme.danger : theme.textSecondary }}>
            {ecart === 0 ? 'au repère' : depasse ? `+${formaterKcal(ecart)} au-dessus du repère` : `${formaterKcal(-ecart)} sous le repère`}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
  droite: { alignItems: 'flex-end', gap: Spacing.one },
  pastille: { borderRadius: 999, paddingHorizontal: Spacing.two, paddingVertical: 2 },
});
