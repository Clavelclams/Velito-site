/**
 * Règles des photos de boîtes (lot V1.1, 08/12/2026). Module PUR : aucune
 * base, aucun fichier, aucune bibliothèque d'image. Testé par photo.test.ts.
 *
 * Pourquoi vérifier les octets et pas l'extension ni le type annoncé :
 * le nom « boite.jpg » et le type « image/jpeg » sont fournis par le
 * navigateur, donc par n'importe qui. Les premiers octets d'un fichier
 * (sa « signature ») disent ce qu'il est vraiment. Un script renommé en
 * .jpg n'a pas la signature d'un JPEG et il est refusé avant même d'être
 * ouvert. Ensuite, le serveur le RÉENCODE (photo-serveur.ts) : on ne garde
 * jamais le fichier envoyé, seulement une image neuve fabriquée par nous.
 */

export type FormatImage = "jpeg" | "png" | "webp";

/** Taille maximale reçue par le serveur. Vercel refuse au-delà de 4,5 Mo
 *  par requête : le navigateur réduit la photo avant l'envoi (EnvoiPhoto),
 *  cette limite n'est atteinte que si le JavaScript est désactivé. */
export const TAILLE_MAX_OCTETS = 4 * 1024 * 1024;

/** Côté le plus long de la photo stockée, en pixels. */
export const COTE_MAX_PX = 1600;

/** Garde-fou contre les « bombes de décompression » : un petit fichier qui
 *  annonce une image géante pour saturer la mémoire du serveur. */
export const PIXELS_MAX = 40_000_000;

export const BUCKET_PHOTOS = "livres-photos";

const SIGNATURES: { format: FormatImage; test: (o: Uint8Array) => boolean }[] = [
  // JPEG : FF D8 FF
  { format: "jpeg", test: (o) => o.length >= 3 && o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff },
  // PNG : 89 50 4E 47 0D 0A 1A 0A
  {
    format: "png",
    test: (o) =>
      o.length >= 8 &&
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => o[i] === v),
  },
  // WebP : « RIFF » + 4 octets de taille + « WEBP »
  {
    format: "webp",
    test: (o) =>
      o.length >= 12 &&
      o[0] === 0x52 && o[1] === 0x49 && o[2] === 0x46 && o[3] === 0x46 &&
      o[8] === 0x57 && o[9] === 0x45 && o[10] === 0x42 && o[11] === 0x50,
  },
];

/** Format réel d'après les premiers octets, ou null si ce n'est pas une
 *  image acceptée (HEIC d'iPhone compris : le navigateur le convertit en
 *  JPEG avant l'envoi grâce à l'attribut accept du champ). */
export function detecterFormat(octets: Uint8Array): FormatImage | null {
  for (const s of SIGNATURES) if (s.test(octets)) return s.format;
  return null;
}

export type ControlePhoto = { ok: true; format: FormatImage } | { ok: false; erreur: string };

/** Contrôles AVANT d'ouvrir le fichier : présence, taille, signature. */
export function controlerPhoto(octets: Uint8Array): ControlePhoto {
  if (octets.length === 0) return { ok: false, erreur: "Aucune photo reçue." };
  if (octets.length > TAILLE_MAX_OCTETS) return { ok: false, erreur: "Photo trop lourde (4 Mo maximum)." };
  const format = detecterFormat(octets);
  if (!format) return { ok: false, erreur: "Ce fichier n'est pas une photo JPEG, PNG ou WebP." };
  return { ok: true, format };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Chemin de stockage : boites/<id de la boîte>/<uuid aléatoire>.webp.
 *  Même règle que la contrainte boites_photo_chemin_format en base. */
export function cheminPhoto(boiteId: string, aleatoire: string): string {
  if (!UUID.test(boiteId) || !UUID.test(aleatoire)) throw new Error("Identifiant invalide.");
  return `boites/${boiteId}/${aleatoire}.webp`;
}

/** Adresse publique d'une photo (bucket public en lecture). */
export function urlPhoto(supabaseUrl: string, chemin: string | null): string | null {
  if (!chemin) return null;
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${BUCKET_PHOTOS}/${chemin}`;
}
