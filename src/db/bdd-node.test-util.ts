import { DatabaseSync } from 'node:sqlite';

import type { Bdd, Parametre } from './bdd';

/** Base en mémoire pour les tests, avec la même interface qu'expo-sqlite. */
export function bddDeTest(): Bdd {
  const db = new DatabaseSync(':memory:');
  const bdd: Bdd = {
    async execAsync(sql) {
      db.exec(sql);
    },
    async runAsync(sql, ...params: Parametre[]) {
      return db.prepare(sql).run(...params);
    },
    async getAllAsync<T>(sql: string, ...params: Parametre[]) {
      return db.prepare(sql).all(...params) as T[];
    },
    async getFirstAsync<T>(sql: string, ...params: Parametre[]) {
      return (db.prepare(sql).get(...params) as T | undefined) ?? null;
    },
    async withTransactionAsync(tache) {
      db.exec('BEGIN');
      try {
        await tache();
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return bdd;
}
