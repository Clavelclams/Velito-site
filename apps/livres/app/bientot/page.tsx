/**
 * Page « Bientôt » (lot V1.2, 10/12/2026) : ce qui arrive ensuite, d'après
 * CADRAGE.md §8. Aucune date promise : on annonce l'ordre, pas un calendrier.
 * Page statique, sans donnée.
 */
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Bientôt",
  description: "Ce qui arrive ensuite sur les boîtes à livres d'Amiens : dépôt de livres en 10 secondes, liste de souhaits, carnet de lecteur, événements.",
};

const ETAPES = [
  {
    titre: "Dire quel livre tu as déposé, en 10 secondes",
    texte:
      "Tu scannes le QR code de la boîte, puis le code-barres du livre : titre, auteur et couverture se remplissent seuls. La fiche de la boîte montrera les livres déposés récemment, avec depuis combien de temps.",
  },
  {
    titre: "Ta liste de souhaits",
    texte:
      "Un titre, un auteur ou un genre que tu cherches : tu es prévenu quand il est déposé dans une boîte près de chez toi. Premier arrivé, premier servi.",
  },
  {
    titre: "Ton carnet de lecteur",
    texte:
      "Les livres que tu as pris ou déposés, ceux que tu as lus, tes avis et tes classements. Avec ton compte Velito, sous un pseudo : ton vrai nom n'apparaît jamais.",
  },
  {
    titre: "Des événements autour des boîtes",
    texte: "Lectures, journées de don de livres, rencontres dans les quartiers.",
  },
];

export default function Bientot() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 px-4 py-8 leading-relaxed">
      <h1 className="text-2xl font-bold sm:text-3xl">Bientôt</h1>
      <p className="text-livre-doux">
        Aujourd&apos;hui, tu peux trouver une boîte, voir son état et prévenir si
        elle est vide ou abîmée, sans compte. Voici ce qui arrive ensuite, dans
        cet ordre. Consulter la carte restera toujours possible sans compte.
      </p>
      <ol className="space-y-4">
        {ETAPES.map((e, i) => (
          <li key={e.titre} className="rounded-xl border border-livre-trait bg-livre-carte p-4">
            <h2 className="font-bold">
              <span className="text-livre-vert">{i + 1}.</span> {e.titre}
            </h2>
            <p className="mt-1">{e.texte}</p>
          </li>
        ))}
      </ol>
      <p>
        Une idée, un endroit où il manque une boîte ?{" "}
        <Link href="/proposer" className="text-livre-vert underline">Propose un emplacement</Link>.
      </p>
    </article>
  );
}
