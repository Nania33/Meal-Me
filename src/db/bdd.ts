/**
 * Sous-ensemble de SQLiteDatabase (expo-sqlite) utilisé par l'application.
 * Les tests le fournissent avec node:sqlite, sans téléphone.
 */
export type Parametre = string | number | null;

export interface Bdd {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: Parametre[]): Promise<unknown>;
  getAllAsync<T>(sql: string, ...params: Parametre[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...params: Parametre[]): Promise<T | null>;
  withTransactionAsync(tache: () => Promise<void>): Promise<void>;
}
