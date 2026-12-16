import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { migrer } from '@/db/schema';
import { purgerRecettesPassees } from '@/db/semaines';
import { aujourdhui } from '@/domain/dates';

/** À l'ouverture : mise à jour du schéma, puis effacement des recettes des semaines terminées (F5). */
async function initialiser(bdd: SQLiteDatabase) {
  await migrer(bdd);
  await purgerRecettesPassees(bdd, aujourdhui());
}

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const couleurs = Colors[scheme];
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <SQLiteProvider databaseName="mealandme.db" onInit={initialiser}>
      <ThemeProvider value={{ ...base, colors: { ...base.colors, primary: couleurs.accent, background: couleurs.background, card: couleurs.backgroundElement, text: couleurs.text, border: couleurs.border } }}>
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
          <Stack.Screen name="import" options={{ title: 'Importer un menu' }} />
          <Stack.Screen name="recette/[cle]" options={{ title: 'Recette' }} />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
