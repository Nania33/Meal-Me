import type { DocumentPickerAsset } from 'expo-document-picker';
import { File } from 'expo-file-system';

/** Contenu texte d'un fichier choisi avec le sélecteur (Android). */
export function lireFichier(asset: DocumentPickerAsset): Promise<string> {
  return new File(asset.uri).text();
}
