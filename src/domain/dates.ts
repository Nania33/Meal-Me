const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** Une date au format AAAA-MM-JJ valide, ou null. */
export function lireDate(valeur: unknown): string | null {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return null;
  const [a, m, j] = valeur.split('-').map(Number);
  const d = new Date(Date.UTC(a, m - 1, j));
  return d.getUTCFullYear() === a && d.getUTCMonth() === m - 1 && d.getUTCDate() === j ? valeur : null;
}

function versDate(iso: string): Date {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, j));
}

function versIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function ajouterJours(iso: string, n: number): string {
  const d = versDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return versIso(d);
}

/** Les dates de debut à fin, incluses. */
export function joursEntre(debut: string, fin: string): string[] {
  const jours: string[] = [];
  for (let d = debut; d <= fin; d = ajouterJours(d, 1)) jours.push(d);
  return jours;
}

/** La date du jour sur le téléphone, à l'heure locale. */
export function aujourdhui(maintenant: Date = new Date()): string {
  const m = String(maintenant.getMonth() + 1).padStart(2, '0');
  const j = String(maintenant.getDate()).padStart(2, '0');
  return `${maintenant.getFullYear()}-${m}-${j}`;
}

/** Le lundi de la semaine qui contient la date (RG7). */
export function lundiDe(iso: string): string {
  const jour = versDate(iso).getUTCDay();
  return ajouterJours(iso, jour === 0 ? -6 : 1 - jour);
}

/** « lundi 21 décembre » */
export function dateLongue(iso: string): string {
  const d = versDate(iso);
  return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`;
}

/** « 21/12/2026 » (ENF3) */
export function dateCourte(iso: string): string {
  const [a, m, j] = iso.split('-');
  return `${j}/${m}/${a}`;
}

export function nomDuJour(iso: string): string {
  return JOURS[versDate(iso).getUTCDay()];
}

/** « Lundi 21 décembre » : majuscule au premier mot seulement. */
export function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
