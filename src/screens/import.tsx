import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { lireRepere } from '@/db/reglages';
import { compterRepasEntre, importerSemaine } from '@/db/semaines';
import { dateCourte, dateLongue, joursEntre, majuscule } from '@/domain/dates';
import { controlerImport } from '@/domain/import';
import { depasseRepere, formaterKcal, totalJour } from '@/domain/totaux';
import type { SemaineImport } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { lireFichier } from '@/utils/lire-fichier';

type Etat =
  | { etape: 'choix' }
  | { etape: 'erreurs'; fichier: string; erreurs: string[] }
  | { etape: 'apercu'; fichier: string; semaine: SemaineImport; repasExistants: number; repere: number };

const ERREURS_AFFICHEES = 8;

/** Import du menu de la semaine (F1) : choix du fichier, contrôle, aperçu, puis enregistrement. */
export function Import() {
  const bdd = useSQLiteContext();
  const router = useRouter();
  const theme = useTheme();
  const [etat, setEtat] = useState<Etat>({ etape: 'choix' });
  const [occupe, setOccupe] = useState(false);
  const [echec, setEchec] = useState<string | null>(null);

  async function choisir() {
    setEchec(null);
    const choix = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
    if (choix.canceled) return;
    const asset = choix.assets[0];
    setOccupe(true);
    try {
      const resultat = controlerImport(await lireFichier(asset));
      if (!resultat.ok) {
        setEtat({ etape: 'erreurs', fichier: asset.name, erreurs: resultat.erreurs });
      } else {
        const s = resultat.semaine;
        setEtat({
          etape: 'apercu', fichier: asset.name, semaine: s,
          repasExistants: await compterRepasEntre(bdd, s.debut, s.fin),
          repere: await lireRepere(bdd),
        });
      }
    } catch (e) {
      setEchec(`Le fichier n'a pas pu être lu (${e instanceof Error ? e.message : String(e)}).`);
    } finally {
      setOccupe(false);
    }
  }

  async function valider(semaine: SemaineImport) {
    setOccupe(true);
    setEchec(null);
    try {
      await importerSemaine(bdd, semaine);
      router.replace({ pathname: '/semaine', params: { date: semaine.debut } });
    } catch (e) {
      setEchec(`L'import a échoué et rien n'a été enregistré (${e instanceof Error ? e.message : String(e)}).`);
      setOccupe(false);
    }
  }

  return (
    <Ecran avecMargeHaute={false}>
      {etat.etape === 'choix' ? (
        <Carte>
          <ThemedText>
            Choisissez le fichier <ThemedText type="bold">menus-semaine-AAAA-MM-JJ.json</ThemedText> préparé par Claude,
            en général dans le dossier Téléchargements.
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">Rien n&apos;est enregistré avant votre validation.</ThemedText>
        </Carte>
      ) : null}

      {etat.etape === 'erreurs' ? (
        <Carte style={{ borderColor: theme.danger }}>
          <ThemedText type="bold" themeColor="danger">Ce fichier ne peut pas être importé</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{etat.fichier}</ThemedText>
          {etat.erreurs.slice(0, ERREURS_AFFICHEES).map((e, n) => <ThemedText key={n} type="small">• {e}</ThemedText>)}
          {etat.erreurs.length > ERREURS_AFFICHEES ? (
            <ThemedText type="small" themeColor="textSecondary">… et {etat.erreurs.length - ERREURS_AFFICHEES} autre(s) erreur(s).</ThemedText>
          ) : null}
          <ThemedText type="small" themeColor="textSecondary">Vos données n&apos;ont pas été modifiées.</ThemedText>
        </Carte>
      ) : null}

      {etat.etape === 'apercu' ? <Apercu etat={etat} /> : null}

      {echec ? <ThemedText themeColor="danger">{echec}</ThemedText> : null}

      {etat.etape === 'apercu' ? (
        <Bouton libelle={etat.repasExistants > 0 ? 'Remplacer le menu' : "Valider l'import"} occupe={occupe} onPress={() => valider(etat.semaine)} />
      ) : null}
      <Bouton
        libelle={etat.etape === 'choix' ? 'Choisir le fichier' : 'Choisir un autre fichier'}
        variante={etat.etape === 'apercu' ? 'secondaire' : 'principal'}
        occupe={occupe && etat.etape !== 'apercu'}
        desactive={occupe}
        onPress={choisir}
      />
    </Ecran>
  );
}

function Apercu({ etat }: { etat: Extract<Etat, { etape: 'apercu' }> }) {
  const theme = useTheme();
  const { semaine: s, repere } = etat;
  return (
    <>
      <Carte>
        <ThemedText type="subtitle">Semaine du {dateCourte(s.debut).slice(0, 5)} au {dateCourte(s.fin)}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{etat.fichier}</ThemedText>
        <ThemedText>{s.repas.length} repas et {s.recettes.length} recette{s.recettes.length > 1 ? 's' : ''}</ThemedText>
        {s.recettes.map((r) => (
          <ThemedText key={r.id} type="small">• {r.nom} ({r.kcalPortion} kcal, {r.portions} portion{r.portions > 1 ? 's' : ''})</ThemedText>
        ))}
      </Carte>
      <Carte>
        <ThemedText type="subtitle">Total prévu par jour</ThemedText>
        {joursEntre(s.debut, s.fin).map((d) => {
          const total = totalJour(s.repas.filter((m) => m.date === d));
          return (
            <View key={d} style={[styles.jour, { borderTopColor: theme.border }]}>
              <ThemedText style={styles.date}>{majuscule(dateLongue(d))}</ThemedText>
              <ThemedText type="bold" style={depasseRepere(total, repere) ? { color: theme.danger } : undefined}>
                {formaterKcal(total)} kcal
              </ThemedText>
            </View>
          );
        })}
      </Carte>
      {etat.repasExistants > 0 ? (
        <Carte style={{ backgroundColor: theme.dangerBackground, borderColor: theme.danger }}>
          <ThemedText type="bold">Un menu existe déjà sur ces dates</ThemedText>
          <ThemedText>
            Il sera remplacé par celui-ci. Les repas que vous avez déjà validés et vos écarts sont conservés.
          </ThemedText>
        </Carte>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  jour: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two, gap: Spacing.two },
  date: { flex: 1 },
});
