import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// Dans le navigateur (essais), la barre d'onglets flotte en haut de l'écran.
const MARGE_ONGLETS_WEB = Platform.OS === 'web' ? 72 : 0;

/** Écran défilant, avec un titre, centré et limité en largeur. */
export function Ecran({ titre, sousTitre, children, avecMargeHaute = true }: {
  titre?: string;
  sousTitre?: string;
  children: ReactNode;
  avecMargeHaute?: boolean;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.contenu, { paddingTop: (avecMargeHaute ? insets.top + MARGE_ONGLETS_WEB : 0) + Spacing.three, paddingBottom: insets.bottom + Spacing.six }]}>
      <View style={styles.colonne}>
        {titre ? <ThemedText type="title">{titre}</ThemedText> : null}
        {sousTitre ? <ThemedText themeColor="textSecondary" style={styles.sousTitre}>{sousTitre}</ThemedText> : null}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenu: { paddingHorizontal: Spacing.three, alignItems: 'center' },
  colonne: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  sousTitre: { marginTop: -Spacing.two },
});
