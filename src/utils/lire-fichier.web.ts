import type { DocumentPickerAsset } from 'expo-document-picker';

/** Contenu texte d'un fichier choisi avec le sélecteur (navigateur, pour les essais). */
export async function lireFichier(asset: DocumentPickerAsset): Promise<string> {
  if (asset.file) return asset.file.text();
  return (await fetch(asset.uri)).text();
}
