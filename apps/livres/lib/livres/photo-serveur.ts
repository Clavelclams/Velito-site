/**
 * Réencodage des photos, CÔTÉ SERVEUR uniquement (lot V1.1, 08/12/2026).
 * Importé seulement par actions.ts ("use server") : jamais par un composant
 * client (sharp est une bibliothèque native, elle ne tourne pas dans un
 * navigateur).
 *
 * Pourquoi réencoder au lieu de stocker le fichier reçu :
 *  - On fabrique une image NEUVE à partir des pixels. Tout ce qui n'est pas
 *    un pixel disparaît : métadonnées EXIF (dont la position GPS du
 *    téléphone, le modèle de l'appareil), commentaires, données cachées
 *    à la fin du fichier, code glissé dans un faux JPEG.
 *  - Taille maîtrisée : 1600 px maximum, WebP qualité 80, quelques
 *    centaines de Ko au lieu de 4 à 8 Mo sortis du téléphone.
 *
 * sharp : déjà présent dans le monorepo (Next.js l'utilise pour optimiser
 * les images), ajouté explicitement dans package.json de livres.
 */
import sharp from "sharp";
import { controlerPhoto, COTE_MAX_PX, PIXELS_MAX } from "./photo";

export async function reencoderPhoto(octets: Uint8Array): Promise<Buffer> {
  const controle = controlerPhoto(octets);
  if (!controle.ok) throw new Error(controle.erreur);
  try {
    return await sharp(octets, {
      limitInputPixels: PIXELS_MAX, // refuse une image géante annoncée par un petit fichier
      failOn: "error", // un fichier corrompu est refusé, pas « réparé »
    })
      .rotate() // applique l'orientation EXIF AVANT de la supprimer (sinon photo couchée)
      .resize({ width: COTE_MAX_PX, height: COTE_MAX_PX, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer(); // sans .withMetadata() : aucune métadonnée n'est recopiée
  } catch {
    // Message neutre : le détail de l'erreur sharp n'aide que quelqu'un qui
    // cherche à contourner le contrôle.
    throw new Error("Cette photo n'a pas pu être lue. Essaie avec une autre.");
  }
}
