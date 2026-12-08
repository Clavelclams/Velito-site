/**
 * Test de la migration 002 (villes et photos) sur un vrai Postgres (PGlite).
 * Lancer depuis apps/livres :  node sql/test_villes_photos.mjs
 *
 * Prouve : migration rejouable par-dessus 001 ; Amiens créée et rattachée ;
 * le trigger refuse une boîte hors de la zone de SA ville et accepte une
 * autre ville avec sa propre zone ; photo_chemin n'accepte que le format
 * boites/<id de la boîte>/<uuid>.webp ; villes lisibles mais pas modifiables
 * par le public ; la migration refuse de supprimer photo_url si une boîte
 * en a encore une.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import process from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const lire = (f) => readFileSync(join(DIR, f), "utf8");
let pass = 0, fail = 0;
const ok = async (l, fn) => { try { await fn(); pass++; console.log("  PASS  " + l); } catch (e) { fail++; console.log("  FAIL  " + l + " -> " + e.message.split("\n")[0]); } };
const refusPar = async (l, db, sql, motif) => {
  try { await db.query(sql); fail++; console.log("  FAIL  " + l + " (aurait dû être refusé)"); }
  catch (e) {
    if (motif && !e.message.includes(motif)) { fail++; console.log("  FAIL  " + l + " -> refusé pour une autre raison : " + e.message.split("\n")[0]); return; }
    pass++; console.log("  PASS  " + l + " (refusé)");
  }
};
async function base() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
  `);
  await db.exec(lire("001_livres_schema.sql"));
  return db;
}

// --- Cas 1 : base avec une photo_url existante -> la migration refuse -----
{
  const db = await base();
  await db.query(`insert into livres.boites (slug, nom, lat, lng, photo_url) values ('a','Boîte A',49.9,2.3,'https://x.fr/a.jpg')`);
  try {
    await db.exec(lire("002_livres_villes_photos.sql"));
    fail++; console.log("  FAIL  migration refusée si une boîte a encore une photo_url (aurait dû être refusée)");
  } catch (e) {
    await db.exec("rollback;").catch(() => {});
    if (e.message.includes("photo_url")) { pass++; console.log("  PASS  migration refusée si une boîte a encore une photo_url (refusé)"); }
    else { fail++; console.log("  FAIL  migration refusée pour une autre raison : " + e.message.split("\n")[0]); }
  }
}

// --- Cas 2 : base normale ---------------------------------------------------
const db = await base();
await db.query(`insert into livres.boites (slug, nom, lat, lng) values ('parc-saint-pierre','Parc Saint-Pierre',49.9005,2.3070)`);
const migration = lire("002_livres_villes_photos.sql");
await ok("migration s'exécute", () => db.exec(migration));
await ok("migration rejouée sans erreur", () => db.exec(migration));

await ok("Amiens existe et la boîte existante y est rattachée", async () => {
  const r = await db.query(`select v.slug from livres.boites b join livres.villes v on v.id = b.ville_id`);
  if (r.rows.length !== 1 || r.rows[0].slug !== "amiens") throw new Error(JSON.stringify(r.rows));
});
await ok("la colonne photo_url a disparu", async () => {
  const r = await db.query(`select 1 from information_schema.columns where table_schema='livres' and table_name='boites' and column_name='photo_url'`);
  if (r.rows.length) throw new Error("encore là");
});

await db.exec(`set role service_role;`);
const amiens = (await db.query(`select id from livres.villes where slug='amiens'`)).rows[0].id;
await refusPar("boîte d'Amiens placée à Paris", db,
  `insert into livres.boites (slug, nom, lat, lng, ville_id) values ('paris','Paris',48.85,2.35,'${amiens}')`, "hors de la zone");
await refusPar("boîte déplacée hors d'Amiens", db,
  `update livres.boites set lat = 48.85 where slug = 'parc-saint-pierre'`, "hors de la zone");
await ok("une deuxième ville (Lille) avec sa propre zone", () => db.query(
  `insert into livres.villes (slug, nom, lat_min, lat_max, lng_min, lng_max, centre_lat, centre_lng)
   values ('lille','Lille',50.55,50.72,2.95,3.2,50.6292,3.0573)`));
await ok("une boîte à Lille est acceptée dans la zone de Lille", async () => {
  const lille = (await db.query(`select id from livres.villes where slug='lille'`)).rows[0].id;
  await db.query(`insert into livres.boites (slug, nom, lat, lng, ville_id) values ('grand-place','Grand Place',50.637,3.063,'${lille}')`);
});
await refusPar("ville dont le centre est hors de sa zone", db,
  `insert into livres.villes (slug, nom, lat_min, lat_max, lng_min, lng_max, centre_lat, centre_lng)
   values ('bizarre','Bizarre',49,50,2,3,10,10)`);

const id = (await db.query(`select id from livres.boites where slug='parc-saint-pierre'`)).rows[0].id;
const u = "0f8fad5b-d9cb-469f-a165-70867728950e";
await ok("photo_chemin au bon format accepté", () => db.query(`update livres.boites set photo_chemin = 'boites/${id}/${u}.webp' where id = '${id}'`));
await refusPar("photo d'une AUTRE boîte", db,
  `update livres.boites set photo_chemin = 'boites/${u}/${u}.webp' where id = '${id}'`, "boites_photo_chemin_format");
await refusPar("chemin avec ../", db,
  `update livres.boites set photo_chemin = 'boites/${id}/../../${u}.webp' where id = '${id}'`, "boites_photo_chemin_format");
await refusPar("autre extension que .webp", db,
  `update livres.boites set photo_chemin = 'boites/${id}/${u}.php' where id = '${id}'`, "boites_photo_chemin_format");
await refusPar("adresse externe", db,
  `update livres.boites set photo_chemin = 'https://pirate.fr/a.webp' where id = '${id}'`, "boites_photo_chemin_format");
await db.exec(`reset role;`);

await db.exec(`set role anon;`);
await ok("anon lit les villes actives", async () => {
  const r = await db.query(`select slug from livres.villes order by slug`);
  if (r.rows.map((x) => x.slug).join(",") !== "amiens,lille") throw new Error(JSON.stringify(r.rows));
});
await refusPar("anon crée une ville", db,
  `insert into livres.villes (slug, nom, lat_min, lat_max, lng_min, lng_max, centre_lat, centre_lng) values ('x','X',1,2,1,2,1.5,1.5)`);
await refusPar("anon modifie la zone d'Amiens", db, `update livres.villes set lat_min = 0`);
await refusPar("anon change la photo d'une boîte", db, `update livres.boites set photo_chemin = null`);
await db.exec(`reset role;`);

console.log(`\n${pass} réussis, ${fail} échoués\n`);
process.exit(fail ? 1 : 0);
