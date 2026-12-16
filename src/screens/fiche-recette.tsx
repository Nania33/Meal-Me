import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, View } from 'react-native';

import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { recette } from '@/db/semaines';
import { useChargement } from '@/hooks/use-chargement';
import { useTheme } from '@/hooks/use-theme';

const quantite = (q: number) => String(q).replace('.', ',');
/** « 3 pièces », « 2 gousses » : pluriel des unités comptées. */
const unite = (u: string, q: number) => (q > 1 && (u === 'pièce' || u === 'gousse') ? `${u}s` : u);

/** Fiche recette (F5) : en-tête, ingrédients, étapes, conservation. */
export function FicheRecette({ cle }: { cle: string }) {
  const bdd = useSQLiteContext();
  const theme = useTheme();
  const { donnees: r, erreur } = useChargement(() => recette(bdd, cle), cle);

  if (erreur) return <Ecran avecMargeHaute={false}><ThemedText themeColor="danger">{erreur}</ThemedText></Ecran>;
  if (r === undefined) return <Ecran avecMargeHaute={false}>{null}</Ecran>;
  if (r === null) return <Ecran avecMargeHaute={false}><ThemedText>Cette recette n&apos;existe plus.</ThemedText></Ecran>;

  const pastilles = [`${r.portions} portion${r.portions > 1 ? 's' : ''}`, `${r.tempsMin} min`, `${r.kcalPortion} kcal / portion`];
  return (
    <Ecran avecMargeHaute={false}>
      <ThemedText type="title">{r.nom}</ThemedText>
      <View style={styles.pastilles}>
        {pastilles.map((p) => (
          <View key={p} style={[styles.pastille, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText type="small">{p}</ThemedText>
          </View>
        ))}
      </View>
      {r.ingredients === null ? (
        <Carte>
          <ThemedText themeColor="textSecondary">
            Le détail de cette recette n&apos;est plus disponible : sa semaine est terminée.
          </ThemedText>
        </Carte>
      ) : (
        <>
          <Carte>
            <ThemedText type="subtitle">Ingrédients</ThemedText>
            {r.ingredients.map((i) => (
              <View key={i.nom} style={[styles.ingredient, { borderTopColor: theme.border }]}>
                <ThemedText style={styles.nom}>{i.nom}</ThemedText>
                <ThemedText themeColor="textSecondary">{quantite(i.quantite)} {unite(i.unite, i.quantite)}</ThemedText>
              </View>
            ))}
          </Carte>
          <Carte>
            <ThemedText type="subtitle">Étapes</ThemedText>
            {r.etapes?.map((e, n) => (
              <View key={n} style={styles.etape}>
                <View style={[styles.numero, { backgroundColor: theme.accent }]}>
                  <ThemedText type="smallBold" style={{ color: theme.accentText }}>{n + 1}</ThemedText>
                </View>
                <ThemedText style={styles.nom}>{e}</ThemedText>
              </View>
            ))}
          </Carte>
          <Carte>
            <ThemedText type="subtitle">Conservation et réchauffage</ThemedText>
            <ThemedText>{r.conservation}</ThemedText>
          </Carte>
        </>
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  pastilles: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: -Spacing.two },
  pastille: { borderRadius: 999, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  ingredient: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two },
  nom: { flex: 1 },
  etape: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  numero: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: -1 },
});
