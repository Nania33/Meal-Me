export const CRENEAUX = ['petit_dejeuner', 'midi', 'collation', 'soir'] as const;
export type Creneau = (typeof CRENEAUX)[number];

export const TYPES_REPAS = ['recette', 'base_fixe', 'restaurant', 'pizza', 'autre'] as const;
export type TypeRepas = (typeof TYPES_REPAS)[number];

export type Ingredient = { nom: string; quantite: number; unite: string };

export type Recette = {
  id: string;
  nom: string;
  portions: 1 | 2;
  tempsMin: number;
  kcalPortion: number;
  ingredients: Ingredient[];
  etapes: string[];
  conservation: string;
};

/** Repas prêt à enregistrer : le libellé et les kcal d'une recette y sont recopiés. */
export type Repas = {
  date: string;
  creneau: Creneau;
  type: TypeRepas;
  libelle: string;
  kcal: number;
  recetteId: string | null;
  portion: 1 | 2 | null;
};

export type SemaineImport = {
  debut: string;
  fin: string;
  recettes: Recette[];
  repas: Repas[];
};

export const LIBELLES_CRENEAUX: Record<Creneau, string> = {
  petit_dejeuner: 'Petit-déjeuner',
  midi: 'Midi',
  collation: 'Collation',
  soir: 'Soir',
};
