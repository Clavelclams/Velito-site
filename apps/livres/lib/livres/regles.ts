/**
 * Règles des boîtes à livres (13/11/2026). Module PUR : aucune base, aucune
 * horloge implicite (la date « maintenant » est toujours passée en
 * paramètre). Testé par regles.test.ts.
 *
 * Les pages et les actions serveur appellent ces fonctions ; la base ne
 * fait que stocker. Une seule source pour chaque règle.
 */

export type EtatBoite = "bon" | "a_remplir" | "abimee" | "inconnu";
export type TypeSignalement = "depot" | "prise" | "vide" | "abimee";

export const ETATS: EtatBoite[] = ["bon", "a_remplir", "abimee", "inconnu"];
export const TYPES_SIGNALEMENT: TypeSignalement[] = ["depot", "prise", "vide", "abimee"];

export const LIBELLE_ETAT: Record<EtatBoite, string> = {
  bon: "Bien remplie",
  a_remplir: "À remplir",
  abimee: "Abîmée",
  inconnu: "État inconnu",
};

/** Ce que voit l'habitant sur les boutons de la fiche. */
export const LIBELLE_SIGNALEMENT: Record<TypeSignalement, string> = {
  depot: "J'ai déposé un livre",
  prise: "J'ai pris un livre",
  vide: "Elle est vide",
  abimee: "Elle est abîmée",
};

/**
 * [10/12/2026] Lot V1.2 : état PÉRIMÉ. Sans aucune nouvelle depuis 30 jours,
 * l'état enregistré n'est plus fiable : on affiche « État inconnu ».
 * Calculé à la LECTURE (aucune tâche planifiée, rien à réécrire en base) :
 * l'état enregistré reste intact et revient dès le prochain signalement.
 * Exception : « abîmée » reste affiché, une porte cassée ne se répare pas
 * toute seule avec le temps.
 */
export const JOURS_AVANT_PEREMPTION = 30;
export function etatAffiche(etat: EtatBoite, etatMajLe: string | null, maintenant: Date): EtatBoite {
  if (etat === "abimee") return "abimee";
  if (!etatMajLe) return "inconnu";
  const t = new Date(etatMajLe).getTime();
  if (!Number.isFinite(t)) return "inconnu";
  return maintenant.getTime() - t > JOURS_AVANT_PEREMPTION * 86_400_000 ? "inconnu" : etat;
}

export function estTypeSignalement(v: unknown): v is TypeSignalement {
  return typeof v === "string" && (TYPES_SIGNALEMENT as string[]).includes(v);
}
export function estEtat(v: unknown): v is EtatBoite {
  return typeof v === "string" && (ETATS as string[]).includes(v);
}

/**
 * Nouvel état d'une boîte après un signalement d'habitant.
 *  - « abîmée » l'emporte sur tout : seul un bénévole la remet en état
 *    (depuis l'administration), un dépôt de livre ne répare pas une porte.
 *  - « vide » la passe à remplir ; un dépôt la repasse en bon état.
 *  - « j'ai pris un livre » ne change rien : une prise ne vide pas une boîte.
 */
export function etatApresSignalement(actuel: EtatBoite, type: TypeSignalement): EtatBoite {
  if (actuel === "abimee" || type === "abimee") return "abimee";
  if (type === "vide") return "a_remplir";
  if (type === "depot") return "bon";
  return actuel;
}

/** Message facultatif : 300 caractères, sans caractères de contrôle. Vide → null. */
export const MESSAGE_MAX = 300;
export function nettoyerMessage(saisie: string | null | undefined): string | null {
  const t = (saisie ?? "")
    // [08/12/2026] Caractères de contrôle VOULUS dans l'expression : c'est
    // justement ce qu'on retire (sauf tabulation et retours à la ligne).
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, MESSAGE_MAX);
  return t.length > 0 ? t : null;
}

/** Slug d'URL lisible : « Parc Saint-Pierre » → « parc-saint-pierre ». */
export function slugifier(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** Distance à vol d'oiseau en mètres (formule de haversine). */
export function distanceMetres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6_371_000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formaterDistance(m: number): string {
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(1).replace(".", ",")} km`;
}

/** « aujourd'hui », « hier », « il y a 5 jours », « il y a 3 mois ». */
export function depuis(iso: string | null, maintenant: Date): string {
  if (!iso) return "jamais";
  const jours = Math.floor((maintenant.getTime() - new Date(iso).getTime()) / 86_400_000);
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  if (jours < 31) return `il y a ${jours} jours`;
  const mois = Math.floor(jours / 30);
  return mois < 12 ? `il y a ${mois} mois` : "il y a plus d'un an";
}

/** Zone géographique autorisée d'une ville (table livres.villes). */
export interface ZoneVille {
  lat_min: number;
  lat_max: number;
  lng_min: number;
  lng_max: number;
}

/**
 * [08/12/2026] Coordonnées dans la zone de LA ville de la boîte (garde-fou de
 * saisie admin). Remplace l'ancien « Amiens en dur » : même règle que le
 * trigger livres.verifier_zone_boite, vérifiée ici pour donner un message
 * clair avant d'écrire.
 */
export function dansZone(lat: number, lng: number, z: ZoneVille): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= z.lat_min && lat <= z.lat_max && lng >= z.lng_min && lng <= z.lng_max
  );
}

/**
 * Limite d'abus sans rien stocker sur la personne (pas d'adresse IP, promesse
 * « zéro donnée » du cahier des charges) : au plus N signalements par boîte et
 * par heure. Au-delà, on remercie sans enregistrer.
 */
export const SIGNALEMENTS_MAX_PAR_HEURE = 20;
export function signalementAccepte(nbDerniereHeure: number): boolean {
  return nbDerniereHeure < SIGNALEMENTS_MAX_PAR_HEURE;
}

// ---------------------------------------------------------------------------
// [10/12/2026] Lot V1.2 : proposer un emplacement
// ---------------------------------------------------------------------------

/** Lieu proposé : 3 à 200 caractères, sans caractères de contrôle ni retour
 *  à la ligne (c'est une ligne). Invalide → null. Mêmes bornes qu'en base. */
export const LIEU_MAX = 200;
export function nettoyerLieu(saisie: string | null | undefined): string | null {
  const t = (saisie ?? "")
    // eslint-disable-next-line no-control-regex -- caractères de contrôle VOULUS : on les retire
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return t.length >= 3 && t.length <= LIEU_MAX ? t : null;
}

/** Au plus N propositions par ville et par heure, sans rien savoir de la
 *  personne (même logique que les signalements). Au-delà : on remercie sans
 *  enregistrer. */
export const PROPOSITIONS_MAX_PAR_HEURE = 30;
export function propositionAcceptee(nbDerniereHeure: number): boolean {
  return nbDerniereHeure < PROPOSITIONS_MAX_PAR_HEURE;
}

/**
 * [28/12/2026] Audit des 15 attaques : messages d'erreur des pages publiques.
 * Les actions renvoient l'erreur dans l'adresse (?erreur=...). Sans filtre,
 * n'importe qui pouvait fabriquer un lien livres.velito.fr/proposer?erreur=
 * « Appelle le 06... » et le faire afficher par le site, et une erreur
 * technique imprévue (base, configuration) s'affichait telle quelle.
 * Désormais une page publique n'affiche que ces textes connus ; tout le reste
 * devient le message générique.
 */
export const MESSAGES_PUBLICS = {
  generique: "Erreur inattendue, réessaie.",
  choixInconnu: "Choix inconnu.",
  boiteIntrouvable: "Boîte introuvable.",
  signalementEchoue: "Le signalement n'a pas pu être enregistré. Réessaie dans un instant.",
  lieuInvalide: "Décris le lieu en 3 à 200 caractères (rue, parc, devant quel bâtiment).",
  serviceIndisponible: "Service indisponible, réessaie plus tard.",
  propositionEchouee: "La proposition n'a pas pu être enregistrée. Réessaie dans un instant.",
} as const;

const TEXTES_PUBLICS: readonly string[] = Object.values(MESSAGES_PUBLICS);

/** Texte à afficher pour ?erreur=... sur une page publique (null si rien). */
export function messagePublic(erreur: string | null | undefined): string | null {
  if (!erreur) return null;
  return TEXTES_PUBLICS.includes(erreur) ? erreur : MESSAGES_PUBLICS.generique;
}
