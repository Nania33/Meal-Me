import { joursEntre, lireDate } from './dates';
import { CRENEAUX, TYPES_REPAS, type Creneau, type Recette, type Repas, type SemaineImport, type TypeRepas } from './types';

/**
 * Contrôle du fichier d'import (F1, SPEC chapitre 6.2).
 * Mêmes règles que skill/menus-semaine/scripts/verifier_import.py, sauf le contrôle
 * des aliments exclus, laissé à Claude (SPEC, chapitre 1.4).
 */
export type ResultatImport =
  | { ok: true; semaine: SemaineImport }
  | { ok: false; erreurs: string[] };

type Objet = Record<string, unknown>;

const estObjet = (v: unknown): v is Objet => typeof v === 'object' && v !== null && !Array.isArray(v);
const estTexte = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const estPositif = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const estPortion = (v: unknown): v is 1 | 2 => v === 1 || v === 2;

function listeObjets(parent: Objet, cle: string, ou: string, erreurs: string[]): Objet[] {
  const v = parent[cle];
  if (!Array.isArray(v) || !v.every(estObjet)) {
    erreurs.push(`${ou} : « ${cle} » doit être une liste.`);
    return [];
  }
  return v;
}

function controlerRecette(r: Objet, n: number, erreurs: string[]): Recette | null {
  const ou = `Recette ${estTexte(r.id) ? r.id : n}`;
  const avant = erreurs.length;
  if (!estTexte(r.id)) erreurs.push(`${ou} : identifiant manquant.`);
  for (const cle of ['nom', 'conservation']) if (!estTexte(r[cle])) erreurs.push(`${ou} : « ${cle} » manquant.`);
  if (!estPortion(r.portions)) erreurs.push(`${ou} : « portions » doit valoir 1 ou 2.`);
  for (const cle of ['temps_min', 'kcal_portion'])
    if (!estPositif(r[cle])) erreurs.push(`${ou} : « ${cle} » doit être un nombre positif.`);
  const etapes = r.etapes;
  if (!Array.isArray(etapes) || etapes.length === 0 || !etapes.every(estTexte))
    erreurs.push(`${ou} : « etapes » doit être une liste de textes non vide.`);
  const ingredients = listeObjets(r, 'ingredients', ou, erreurs);
  if (Array.isArray(r.ingredients) && ingredients.length === 0) erreurs.push(`${ou} : aucun ingrédient.`);
  for (const i of ingredients)
    if (!(estTexte(i.nom) && estPositif(i.quantite) && estTexte(i.unite)))
      erreurs.push(`${ou} : ingrédient incomplet (${estTexte(i.nom) ? i.nom : 'sans nom'}).`);
  if (erreurs.length > avant) return null;
  return {
    id: r.id as string,
    nom: (r.nom as string).trim(),
    portions: r.portions as 1 | 2,
    tempsMin: r.temps_min as number,
    kcalPortion: Math.round(r.kcal_portion as number),
    ingredients: ingredients.map((i) => ({ nom: (i.nom as string).trim(), quantite: i.quantite as number, unite: (i.unite as string).trim() })),
    etapes: (etapes as string[]).map((e) => e.trim()),
    conservation: (r.conservation as string).trim(),
  };
}

export function controlerImport(texte: string): ResultatImport {
  let d: unknown;
  try {
    d = JSON.parse(texte.replace(/^﻿/, ''));
  } catch {
    return { ok: false, erreurs: ["Le fichier n'est pas un fichier JSON lisible."] };
  }
  if (!estObjet(d)) return { ok: false, erreurs: ['Le fichier doit contenir un objet JSON.'] };

  const erreurs: string[] = [];
  if (d.version !== 1) erreurs.push('Version de fichier non reconnue (« version » doit valoir 1).');
  let debut = lireDate(d.debut);
  let fin = lireDate(d.fin);
  if (!debut || !fin || debut > fin) {
    erreurs.push('« debut » et « fin » doivent être des dates AAAA-MM-JJ, dans l\'ordre.');
    debut = fin = null;
  }

  const recettes = new Map<string, Recette>();
  listeObjets(d, 'recettes', 'Fichier', erreurs).forEach((r, n) => {
    const recette = controlerRecette(r, n + 1, erreurs);
    if (!recette) return;
    if (recettes.has(recette.id)) erreurs.push(`Recette ${recette.id} : identifiant en double.`);
    else recettes.set(recette.id, recette);
  });

  const repas: Repas[] = [];
  const dates = new Set<string>();
  const portionsUtilisees = new Set<string>();
  for (const j of listeObjets(d, 'jours', 'Fichier', erreurs)) {
    const date = lireDate(j.date);
    if (!date) {
      erreurs.push(`Date invalide : ${JSON.stringify(j.date)}.`);
      continue;
    }
    if (dates.has(date)) erreurs.push(`${date} : date en double.`);
    dates.add(date);
    if (debut && fin && (date < debut || date > fin)) erreurs.push(`${date} : en dehors de la période du fichier.`);
    const creneauxVus = new Set<string>();
    for (const m of listeObjets(j, 'repas', date, erreurs)) {
      const creneau = m.creneau;
      const type = m.type;
      const ou = `${date} ${typeof creneau === 'string' ? creneau : ''}`.trim();
      if (!CRENEAUX.includes(creneau as Creneau)) {
        erreurs.push(`${ou} : créneau inconnu.`);
        continue;
      }
      if (creneauxVus.has(creneau as string)) erreurs.push(`${ou} : créneau en double.`);
      creneauxVus.add(creneau as string);
      if (!TYPES_REPAS.includes(type as TypeRepas)) {
        erreurs.push(`${ou} : type de repas inconnu.`);
        continue;
      }
      if (type === 'recette') {
        const recette = typeof m.recette === 'string' ? recettes.get(m.recette) : undefined;
        if (!recette) {
          erreurs.push(`${ou} : la recette « ${String(m.recette)} » est absente du fichier.`);
          continue;
        }
        if (!estPortion(m.portion)) {
          erreurs.push(`${ou} : « portion » doit valoir 1 ou 2.`);
          continue;
        }
        if (m.portion > recette.portions) {
          erreurs.push(`${ou} : portion ${m.portion} d'une recette à ${recette.portions} portion.`);
          continue;
        }
        const cle = `${recette.id}#${m.portion}`;
        if (portionsUtilisees.has(cle)) erreurs.push(`${ou} : portion ${m.portion} de ${recette.id} déjà utilisée.`);
        portionsUtilisees.add(cle);
        repas.push({ date, creneau: creneau as Creneau, type: 'recette', libelle: recette.nom, kcal: recette.kcalPortion, recetteId: recette.id, portion: m.portion });
      } else if (!estTexte(m.libelle) || !estPositif(m.kcal)) {
        erreurs.push(`${ou} : « libelle » et « kcal » (nombre positif) sont obligatoires.`);
      } else {
        repas.push({ date, creneau: creneau as Creneau, type: type as TypeRepas, libelle: m.libelle.trim(), kcal: Math.round(m.kcal), recetteId: null, portion: null });
      }
    }
  }

  if (debut && fin)
    for (const jour of joursEntre(debut, fin)) if (!dates.has(jour)) erreurs.push(`${jour} : jour manquant.`);

  if (erreurs.length > 0 || !debut || !fin) return { ok: false, erreurs };
  const ordre = (r: Repas) => `${r.date}${CRENEAUX.indexOf(r.creneau)}`;
  repas.sort((a, b) => ordre(a).localeCompare(ordre(b)));
  return { ok: true, semaine: { debut, fin, recettes: [...recettes.values()], repas } };
}
