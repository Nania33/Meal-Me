import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Fragment } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { recettesVisibles } from '@/db/semaines';
import { aujourdhui, dateCourte } from '@/domain/dates';
import { useChargement } from '@/hooks/use-chargement';
import { useTheme } from '@/hooks/use-theme';

/** Recettes de la semaine en cours et des semaines à venir (F5). */
export function Recettes() {
  const bdd = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const jour = aujourdhui();
  const { donnees, erreur } = useChargement(() => recettesVisibles(bdd, jour), jour);

  return (
    <Ecran titre="Recettes">
      {erreur ? <ThemedText themeColor="danger">{erreur}</ThemedText> : null}
      {donnees && donnees.length === 0 ? (
        <Carte><ThemedText themeColor="textSecondary">Aucune recette pour la semaine en cours ni pour les semaines à venir.</ThemedText></Carte>
      ) : null}
      {donnees?.map((r, i) => (
        <Fragment key={r.cle}>
          {i === 0 || donnees[i - 1].semaineDebut !== r.semaineDebut ? (
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.semaine}>
              Semaine du {dateCourte(r.semaineDebut).slice(0, 5)} au {dateCourte(r.semaineFin)}
            </ThemedText>
          ) : null}
          <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/recette/[cle]', params: { cle: r.cle } })}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <Carte>
              <ThemedText type="bold" style={{ color: theme.accent }}>{r.nom}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {r.kcalPortion} kcal par portion · {r.tempsMin} min · {r.portions} portion{r.portions > 1 ? 's' : ''}
              </ThemedText>
            </Carte>
          </Pressable>
        </Fragment>
      ))}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  semaine: { marginTop: Spacing.two, textTransform: 'uppercase', letterSpacing: 0.5 },
});
