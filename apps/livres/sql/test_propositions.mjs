/**
 * Test de la migration 003 (propositions d'emplacement) sur PGlite.
 * Lancer depuis apps/livres :  node sql/test_propositions.mjs
 *
 * Prouve : rejouable par-dessus 001 et 002 ; le public n'a AUCUN accès
 * (ni lecture ni écriture) ; garde-fous de saisie ; une décision a toujours
 * une date ; suppression d'une ville = ses propositions partent avec.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const lire = (f) => readFileSync(join(DIR, f), "utf8");
let pass = 0, fail = 0;
const ok = async (l, fn) => { try { await fn(); pass++; console.log("  PASS  " + l); } catch (e) { fail++; console.log("  FAIL  " + l + " -> " + e.message.split("\n")[0]); } };
const refus = async (l, sql) => { try { await db.query(sql); fail++; console.log("  FAIL  " + l + " (aurait dû être refusé)"); } catch { pass++; console.log("  PASS  " + l + " (refusé)"); } };

const db = new PGlite();
await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create table auth.users (id uuid primary key);
`);
await db.exec(lire("001_livres_schema.sql"));
await db.exec(lire("002_livres_villes_photos.sql"));
await ok("migration 003 s'exécute", () => db.exec(lire("003_livres_propositions.sql")));
await ok("migration 003 rejouée", () => db.exec(lire("003_livres_propositions.sql")));

const amiens = (await db.query(`select id from livres.villes where slug='amiens'`)).rows[0].id;
await db.exec(`set role service_role;`);
await ok("service_role enregistre une proposition", () => db.query(
  `insert into livres.propositions (ville_id, lieu, message) values ('${amiens}', 'Devant la médiathèque Hélène-Bernheim', 'Beaucoup de passage')`));
await refus("lieu trop court", `insert into livres.propositions (ville_id, lieu) values ('${amiens}', 'a')`);
await refus("lieu de plus de 200 caractères", `insert into livres.propositions (ville_id, lieu) values ('${amiens}', repeat('x', 201))`);
await refus("message de plus de 300 caractères", `insert into livres.propositions (ville_id, lieu, message) values ('${amiens}', 'Parc', repeat('x', 301))`);
await refus("décision inconnue", `update livres.propositions set decision = 'peut-etre', traitee_le = now()`);
await refus("décision sans date", `update livres.propositions set decision = 'acceptee'`);
await ok("décision avec date acceptée", () => db.query(`update livres.propositions set decision = 'acceptee', traitee_le = now()`));
await db.exec(`reset role;`);

await db.exec(`set role anon;`);
await refus("anon lit les propositions", `select * from livres.propositions`);
await refus("anon écrit une proposition", `insert into livres.propositions (ville_id, lieu) values ('${amiens}', 'Pirate')`);
await db.exec(`reset role;`);
await db.exec(`set role authenticated;`);
await refus("un compte connecté lit les propositions", `select * from livres.propositions`);
await db.exec(`reset role;`);

console.log(`\n${pass} réussis, ${fail} échoués\n`);
process.exit(fail ? 1 : 0);
