/**
 * Tests des règles (fonctions pures).
 * Lancer depuis apps/livres :  node --experimental-strip-types lib/livres/regles.test.ts
 */
import {
  dansZone,
  MESSAGES_PUBLICS,
  messagePublic,
  etatAffiche,
  nettoyerLieu,
  propositionAcceptee,
  PROPOSITIONS_MAX_PAR_HEURE,
  depuis,
  distanceMetres,
  estTypeSignalement,
  etatApresSignalement,
  formaterDistance,
  nettoyerMessage,
  signalementAccepte,
  slugifier,
  SIGNALEMENTS_MAX_PAR_HEURE,
} from "./regles.ts";

let pass = 0;
let fail = 0;
function ok(label: string, c: boolean) {
  if (c) pass++;
  else fail++;
  console.log(`  ${c ? "PASS" : "FAIL"}  ${label}`);
}

// États
ok("vide → à remplir", etatApresSignalement("bon", "vide") === "a_remplir");
ok("dépôt → bien remplie", etatApresSignalement("a_remplir", "depot") === "bon");
ok("prise : ne change rien", etatApresSignalement("bon", "prise") === "bon");
ok("abîmée l'emporte", etatApresSignalement("bon", "abimee") === "abimee");
ok("un dépôt ne répare pas une boîte abîmée", etatApresSignalement("abimee", "depot") === "abimee");
ok("inconnu + dépôt → bien remplie", etatApresSignalement("inconnu", "depot") === "bon");
ok("type inconnu refusé", !estTypeSignalement("hack") && estTypeSignalement("vide"));

// Message
ok("message vide → null", nettoyerMessage("   ") === null);
ok("message tronqué à 300", (nettoyerMessage("x".repeat(500)) ?? "").length === 300);
ok("caractères de contrôle retirés", nettoyerMessage("porte\u0007 cassée") === "porte cassée");
ok("retours à la ligne gardés", nettoyerMessage("ligne 1\nligne 2") === "ligne 1\nligne 2");

// Slug
ok("slug sans accents", slugifier("Parc Saint-Pierre (côté étang)") === "parc-saint-pierre-cote-etang");

// Distance : cathédrale d'Amiens → gare d'Amiens, environ 700 à 900 m
const cathedrale = { lat: 49.8945, lng: 2.3022 };
const gare = { lat: 49.8907, lng: 2.3083 };
const d = distanceMetres(cathedrale, gare);
ok(`distance cathédrale-gare plausible (${Math.round(d)} m)`, d > 500 && d < 1000);
ok("format mètres", formaterDistance(347) === "350 m");
ok("format km", formaterDistance(2340) === "2,3 km");

// Dates
const maintenant = new Date("2026-11-13T12:00:00Z");
ok("aujourd'hui", depuis("2026-11-13T08:00:00Z", maintenant) === "aujourd'hui");
ok("hier", depuis("2026-11-12T08:00:00Z", maintenant) === "hier");
ok("il y a 5 jours", depuis("2026-11-08T08:00:00Z", maintenant) === "il y a 5 jours");
ok("il y a 3 mois", depuis("2026-08-10T08:00:00Z", maintenant) === "il y a 3 mois");
ok("jamais", depuis(null, maintenant) === "jamais");

// Garde-fous
// [08/12/2026] Zone par ville (remplace « Amiens en dur »).
const AMIENS = { lat_min: 49.7, lat_max: 50.1, lng_min: 2.0, lng_max: 2.6 };
const LILLE = { lat_min: 50.55, lat_max: 50.72, lng_min: 2.95, lng_max: 3.2 };
ok("Amiens dans la zone d'Amiens", dansZone(49.89, 2.30, AMIENS));
ok("Paris hors de la zone d'Amiens", !dansZone(48.85, 2.35, AMIENS));
ok("Lille dans la zone de Lille", dansZone(50.637, 3.063, LILLE));
ok("Amiens hors de la zone de Lille", !dansZone(49.89, 2.30, LILLE));
ok("bord de zone accepté", dansZone(49.7, 2.0, AMIENS));
ok("coordonnée non numérique refusée", !dansZone(Number.NaN, 2.3, AMIENS));
ok("limite par heure", signalementAccepte(SIGNALEMENTS_MAX_PAR_HEURE - 1) && !signalementAccepte(SIGNALEMENTS_MAX_PAR_HEURE));

// [10/12/2026] État périmé à 30 jours (lot V1.2).
const ref = new Date("2026-12-10T12:00:00Z");
ok("état récent gardé", etatAffiche("bon", "2026-12-01T12:00:00Z", ref) === "bon");
ok("29 jours : encore gardé", etatAffiche("a_remplir", "2026-11-11T13:00:00Z", ref) === "a_remplir");
ok("31 jours : inconnu", etatAffiche("bon", "2026-11-09T12:00:00Z", ref) === "inconnu");
ok("abîmée reste abîmée même ancienne", etatAffiche("abimee", "2026-01-01T00:00:00Z", ref) === "abimee");
ok("jamais mise à jour : inconnu", etatAffiche("bon", null, ref) === "inconnu");
ok("date illisible : inconnu", etatAffiche("bon", "pas une date", ref) === "inconnu");

// [10/12/2026] Propositions d'emplacement.
ok("lieu normal gardé", nettoyerLieu("  Devant la médiathèque  ") === "Devant la médiathèque");
ok("lieu sur plusieurs lignes ramené à une", nettoyerLieu("Parc\nSaint-Pierre") === "Parc Saint-Pierre");
ok("lieu trop court refusé", nettoyerLieu("ab") === null);
ok("lieu trop long refusé", nettoyerLieu("x".repeat(201)) === null);
ok("lieu vide refusé", nettoyerLieu(null) === null);
ok("limite de propositions par heure", propositionAcceptee(PROPOSITIONS_MAX_PAR_HEURE - 1) && !propositionAcceptee(PROPOSITIONS_MAX_PAR_HEURE));

// [28/12/2026] Audit des 15 attaques : messages d'erreur des pages publiques.
ok("message connu affiché tel quel", messagePublic(MESSAGES_PUBLICS.lieuInvalide) === MESSAGES_PUBLICS.lieuInvalide);
ok("texte fabriqué dans l'adresse remplacé", messagePublic("Appelle le 06 00 00 00 00 pour valider") === MESSAGES_PUBLICS.generique);
ok("erreur technique remplacée", messagePublic("Config Supabase manquante : SUPABASE_SERVICE_ROLE_KEY non défini") === MESSAGES_PUBLICS.generique);
ok("pas d'erreur, rien à afficher", messagePublic(undefined) === null && messagePublic("") === null);

console.log(`\n${pass} PASS / ${fail} FAIL`);
if (fail > 0) process.exit(1);
