/**
 * Tests des règles de photo (08/12/2026).
 * Lancer depuis apps/livres :  node --experimental-strip-types lib/livres/photo.test.ts
 */
import { cheminPhoto, controlerPhoto, detecterFormat, TAILLE_MAX_OCTETS, urlPhoto } from "./photo.ts";

let pass = 0, fail = 0;
function ok(nom: string, cond: boolean) {
  if (cond) { pass++; console.log("  PASS  " + nom); } else { fail++; console.log("  FAIL  " + nom); }
}
const octets = (...v: number[]) => new Uint8Array(v);
const texte = (s: string) => new TextEncoder().encode(s);

const JPEG = octets(0xff, 0xd8, 0xff, 0xe0, 0, 0x10);
const PNG = octets(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0);
const WEBP = new Uint8Array([...texte("RIFF"), 1, 2, 3, 4, ...texte("WEBPVP8 ")]);

ok("JPEG reconnu", detecterFormat(JPEG) === "jpeg");
ok("PNG reconnu", detecterFormat(PNG) === "png");
ok("WebP reconnu", detecterFormat(WEBP) === "webp");
ok("script PHP renommé .jpg refusé", detecterFormat(texte("<?php system($_GET['c']); ?>")) === null);
ok("HTML refusé", detecterFormat(texte("<html><script>alert(1)</script>")) === null);
ok("SVG refusé (peut contenir du script)", detecterFormat(texte('<svg xmlns="http://www.w3.org/2000/svg">')) === null);
ok("RIFF qui n'est pas du WebP (WAV) refusé", detecterFormat(new Uint8Array([...texte("RIFF"), 1, 2, 3, 4, ...texte("WAVE")])) === null);
ok("fichier trop court refusé", detecterFormat(octets(0xff, 0xd8)) === null);
ok("fichier vide refusé", !controlerPhoto(new Uint8Array(0)).ok);
ok("fichier trop lourd refusé", !controlerPhoto(new Uint8Array(TAILLE_MAX_OCTETS + 1)).ok);
ok("JPEG valide accepté", controlerPhoto(JPEG).ok);

const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
const u = "7c9e6679-7425-40de-944b-e07fc1f90ae7";
ok("chemin au bon format", cheminPhoto(id, u) === `boites/${id}/${u}.webp`);
let refuse = false;
try { cheminPhoto("../../etc", u); } catch { refuse = true; }
ok("chemin avec ../ refusé", refuse);
ok("adresse publique construite", urlPhoto("https://x.supabase.co/", `boites/${id}/${u}.webp`) ===
  `https://x.supabase.co/storage/v1/object/public/livres-photos/boites/${id}/${u}.webp`);
ok("pas de photo → pas d'adresse", urlPhoto("https://x.supabase.co", null) === null);

console.log(`\n${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
