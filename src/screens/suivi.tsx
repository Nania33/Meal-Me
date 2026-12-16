import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { ThemedText } from '@/components/themed-text';

/** Le suivi du poids, la synthèse et les réglages arrivent au lot 4 (F6, F8, F9). */
export function Suivi() {
  return (
    <Ecran titre="Suivi">
      <Carte>
        <ThemedText type="bold">Bientôt disponible</ThemedText>
        <ThemedText themeColor="textSecondary">
          La courbe de poids, la synthèse de la semaine et les réglages arriveront dans une prochaine version.
        </ThemedText>
      </Carte>
    </Ecran>
  );
}
