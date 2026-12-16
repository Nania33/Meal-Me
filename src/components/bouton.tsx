import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export function Bouton({ libelle, onPress, variante = 'principal', occupe = false, desactive = false }: {
  libelle: string;
  onPress: () => void;
  variante?: 'principal' | 'secondaire' | 'danger';
  occupe?: boolean;
  desactive?: boolean;
}) {
  const theme = useTheme();
  const fond = variante === 'principal' ? theme.accent : variante === 'danger' ? theme.danger : 'transparent';
  const texte = variante === 'secondaire' ? theme.accent : theme.accentText;
  const inactif = desactive || occupe;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactif, busy: occupe }}
      disabled={inactif}
      onPress={onPress}
      style={({ pressed }) => [
        styles.bouton,
        { backgroundColor: fond, borderColor: theme.accent, opacity: inactif ? 0.5 : pressed ? 0.75 : 1 },
        variante === 'danger' && { borderColor: theme.danger },
      ]}>
      {occupe ? <ActivityIndicator color={texte} /> : <ThemedText type="bold" style={{ color: texte }}>{libelle}</ThemedText>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: { minHeight: 48, borderRadius: 12, borderWidth: 1.5, paddingHorizontal: Spacing.four, alignItems: 'center', justifyContent: 'center' },
});
