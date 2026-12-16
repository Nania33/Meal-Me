import { useLocalSearchParams } from 'expo-router';

import { FicheRecette } from '@/screens/fiche-recette';

export default function Route() {
  const { cle } = useLocalSearchParams<{ cle: string }>();
  return <FicheRecette cle={cle} />;
}
