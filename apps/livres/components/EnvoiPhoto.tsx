/**
 * Envoi de la photo d'une boîte, côté bénévole (lot V1.1, 08/12/2026).
 * Composant CLIENT : il réduit la photo DANS LE TÉLÉPHONE avant l'envoi.
 *
 * Pourquoi réduire ici alors que le serveur réencode de toute façon :
 *  - une photo de téléphone pèse 3 à 8 Mo ; Vercel refuse plus de 4,5 Mo par
 *    requête, et sur la 4G d'un parc, 8 Mo c'est long ;
 *  - réduite à 1600 px en JPEG, elle pèse quelques centaines de Ko.
 * Ce n'est PAS une sécurité : tout ce qui se passe dans le navigateur peut
 * être contourné. La sécurité est au serveur (photo.ts + photo-serveur.ts).
 * Si la réduction échoue (vieux navigateur), le fichier d'origine part tel
 * quel et le serveur fait le tri.
 *
 * accept="image/jpeg,image/png,image/webp" : sur iPhone, une photo HEIC est
 * alors convertie en JPEG par le système avant d'arriver ici.
 * capture="environment" : propose directement l'appareil photo arrière.
 */
"use client";

import { useRef, useState } from "react";
import { COTE_MAX_PX } from "@/lib/livres/photo";

async function reduire(fichier: File): Promise<File> {
  const bitmap = await createImageBitmap(fichier, { imageOrientation: "from-image" });
  const echelle = Math.min(1, COTE_MAX_PX / Math.max(bitmap.width, bitmap.height));
  const l = Math.round(bitmap.width * echelle);
  const h = Math.round(bitmap.height * echelle);
  const toile = document.createElement("canvas");
  toile.width = l;
  toile.height = h;
  const ctx = toile.getContext("2d");
  if (!ctx) throw new Error("canvas indisponible");
  ctx.drawImage(bitmap, 0, 0, l, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((ok) => toile.toBlob(ok, "image/jpeg", 0.85));
  if (!blob) throw new Error("conversion impossible");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export default function EnvoiPhoto() {
  const champ = useRef<HTMLInputElement>(null);
  const [etat, setEtat] = useState<"vide" | "preparation" | "prete">("vide");
  const [apercu, setApercu] = useState<string | null>(null);

  async function choisir() {
    const input = champ.current;
    const fichier = input?.files?.[0];
    if (!input || !fichier) return;
    setEtat("preparation");
    try {
      const petit = await reduire(fichier);
      // Remplace le fichier du champ par la version réduite : le formulaire
      // reste un formulaire HTML normal, envoyé à l'action serveur.
      const dt = new DataTransfer();
      dt.items.add(petit);
      input.files = dt.files;
      setApercu((ancien) => {
        if (ancien) URL.revokeObjectURL(ancien);
        return URL.createObjectURL(petit);
      });
    } catch {
      // On garde le fichier d'origine : le serveur contrôlera.
    }
    setEtat("prete");
  }

  return (
    <div className="space-y-3">
      <label className="grid gap-1">
        <span className="text-sm font-semibold">Nouvelle photo</span>
        <input
          ref={champ}
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          required
          onChange={choisir}
          className="block w-full text-sm"
        />
      </label>
      {apercu && (
        // eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:), avant envoi
        <img src={apercu} alt="Aperçu de la photo avant envoi" className="max-h-48 rounded-lg border border-livre-trait" />
      )}
      <p className="text-xs text-livre-doux">
        Pas de visage, pas de plaque d&apos;immatriculation. La position GPS et les
        informations du téléphone sont retirées automatiquement.
      </p>
      <button
        disabled={etat === "preparation"}
        className="rounded-lg bg-livre-vert px-5 py-3 font-semibold text-white hover:bg-livre-vert-fonce disabled:opacity-60"
      >
        {etat === "preparation" ? "Préparation…" : "Envoyer la photo"}
      </button>
    </div>
  );
}
