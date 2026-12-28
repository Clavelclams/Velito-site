/**
 * Proposer un emplacement pour une nouvelle boîte (lot V1.2, 10/12/2026).
 * Sans compte, sans JavaScript (formulaire HTML envoyé à l'action serveur).
 * Rien sur la personne : le lieu et un message facultatif. La proposition
 * n'est jamais publiée : seuls les bénévoles la lisent.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { proposerEmplacementAction } from "@/lib/livres/actions";
import { LIEU_MAX, MESSAGE_MAX, messagePublic } from "@/lib/livres/regles";
import ChampPiege from "@/components/ChampPiege";

export const metadata: Metadata = {
  title: "Proposer un emplacement",
  description: "Tu connais un bon endroit pour une boîte à livres à Amiens ? Propose-le, sans compte.",
};

export default async function Proposer({
  searchParams,
}: {
  searchParams: Promise<{ merci?: string; erreur?: string }>;
}) {
  const { merci, erreur } = await searchParams;
  const champ = "w-full rounded-lg border border-livre-trait bg-white px-3 py-2";

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Proposer un emplacement</h1>
      <p className="mt-2 text-livre-doux">
        Tu connais un endroit où une boîte à livres serait utile ? Dis-le aux
        bénévoles. Pas de compte, et on ne te demande rien sur toi.
      </p>

      {merci ? (
        <div role="status" className="mt-6 rounded-lg bg-livre-vert-pale p-4 text-livre-vert">
          <p className="font-semibold">Merci, c&apos;est transmis aux bénévoles.</p>
          <p className="mt-2">
            <Link href="/" className="underline">Retour à la carte</Link>
          </p>
        </div>
      ) : (
        <form action={proposerEmplacementAction} className="mt-6 grid gap-4 rounded-xl border border-livre-trait bg-livre-carte p-4">
          {/* [28/12/2026] Seuls les messages connus s'affichent (audit des 15 attaques). */}
          {messagePublic(erreur) && (
            <p role="alert" className="rounded-lg bg-livre-abimee-pale p-3 font-semibold text-livre-abimee">{messagePublic(erreur)}</p>
          )}
          <ChampPiege />
          <label className="grid gap-1">
            <span className="text-sm font-semibold">Le lieu *</span>
            <input
              name="lieu"
              required
              minLength={3}
              maxLength={LIEU_MAX}
              className={champ}
              placeholder="Devant l'école, au coin de la rue…, dans le parc…"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-semibold">Pourquoi cet endroit ? (facultatif)</span>
            <span className="text-xs text-livre-doux">Pas de nom ni de numéro de téléphone.</span>
            <textarea name="message" maxLength={MESSAGE_MAX} rows={3} className={champ} />
          </label>
          <button className="min-h-[52px] rounded-lg bg-livre-vert px-5 py-3 font-semibold text-white hover:bg-livre-vert-fonce">
            Envoyer la proposition
          </button>
        </form>
      )}
    </div>
  );
}
