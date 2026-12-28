/**
 * Administration : toutes les boîtes (actives ou non), signalements en
 * attente, ajout d'une boîte (13/11/2026). Lecture par service_role : la
 * page refait elle-même le contrôle des droits (28/12), les actions aussi.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdmin } from "@/lib/livres/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { ajouterBoiteAction, traiterPropositionAction } from "@/lib/livres/actions";
import { depuis, etatAffiche, JOURS_AVANT_PEREMPTION, LIBELLE_ETAT, type EtatBoite } from "@/lib/livres/regles";
import ChampsBoite from "@/components/ChampsBoite";
import { COLONNES_VILLE, VILLE_PAR_DEFAUT, type Ville } from "@/lib/livres/types";

export default async function Admin({ searchParams }: { searchParams: Promise<{ erreur?: string; ajoute?: string }> }) {
  const { erreur, ajoute } = await searchParams;
  // [28/12/2026] Audit des 15 attaques : le contrôle du layout ne suffit pas.
  // Next.js peut rendre une page sans re-rendre son layout (navigation côté
  // client, ou requête fabriquée qui dit « j'ai déjà le layout »). Cette page
  // lit avec service_role (signalements, propositions) : elle vérifie donc
  // elle-même les droits, avant toute lecture.
  if (!(await getAdmin())) notFound();
  const db = getServiceClient();
  const [{ data: boitesData }, { data: sigData }, { data: villeData }, { data: propData }] = await Promise.all([
    db.schema("livres").from("boites").select("id, slug, nom, quartier, etat, etat_maj_le, active").order("nom"),
    db.schema("livres").from("signalements").select("boite_id").is("traite_le", null),
    // [08/12/2026] Ville par défaut : zone autorisée et vue de départ de la carte.
    db.schema("livres").from("villes").select(COLONNES_VILLE).eq("slug", VILLE_PAR_DEFAUT).maybeSingle(),
    // [10/12/2026] Lot V1.2 : propositions d'emplacement en attente.
    db.schema("livres").from("propositions").select("id, lieu, message, created_at").is("decision", null).order("created_at", { ascending: false }).limit(50),
  ]);
  const propositions = (propData ?? []) as { id: string; lieu: string; message: string | null; created_at: string }[];
  const ville = villeData as unknown as Ville | null;
  const boites = (boitesData ?? []) as { id: string; slug: string; nom: string; quartier: string | null; etat: EtatBoite; etat_maj_le: string | null; active: boolean }[];
  const maintenant = new Date();
  const enAttente = new Map<string, number>();
  for (const s of (sigData ?? []) as { boite_id: string }[]) enAttente.set(s.boite_id, (enAttente.get(s.boite_id) ?? 0) + 1);

  return (
    <div className="space-y-8">
      {erreur && <p role="alert" className="rounded-lg bg-livre-abimee-pale p-3 font-semibold text-livre-abimee">{erreur}</p>}
      {ajoute && <p role="status" className="rounded-lg bg-livre-vert-pale p-3 font-semibold text-livre-vert">Boîte ajoutée.</p>}

      <section>
        <h1 className="mb-3 text-2xl font-bold">Boîtes ({boites.length})</h1>
        {boites.length === 0 ? (
          <p className="text-livre-doux">Aucune boîte pour l&apos;instant : ajoute la première ci-dessous.</p>
        ) : (
          <ul className="divide-y divide-livre-trait rounded-xl border border-livre-trait bg-livre-carte">
            {boites.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <span>
                  <Link href={`/admin/boite/${b.id}`} className="font-semibold text-livre-vert underline">{b.nom}</Link>
                  <span className="text-sm text-livre-doux">
                    {" "}· {LIBELLE_ETAT[b.etat]}{b.quartier ? ` · ${b.quartier}` : ""}{b.active ? "" : " · retirée"}
                    {/* [10/12/2026] Le public voit « État inconnu » : à aller vérifier. */}
                    {b.active && etatAffiche(b.etat, b.etat_maj_le, maintenant) !== b.etat && ` · sans nouvelles depuis ${JOURS_AVANT_PEREMPTION} jours`}
                  </span>
                </span>
                {(enAttente.get(b.id) ?? 0) > 0 && (
                  <span className="rounded-full bg-livre-vide-pale px-2 py-0.5 text-xs font-bold text-livre-vide">
                    {enAttente.get(b.id)} signalement{(enAttente.get(b.id) ?? 0) > 1 ? "s" : ""}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-livre-trait bg-livre-carte p-4">
        <h2 className="mb-3 text-xl font-bold">Emplacements proposés ({propositions.length})</h2>
        {propositions.length === 0 ? (
          <p className="text-livre-doux">Aucune proposition en attente.</p>
        ) : (
          <ul className="divide-y divide-livre-trait">
            {propositions.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start justify-between gap-2 py-2">
                <span>
                  <b>{p.lieu}</b>
                  <span className="text-sm text-livre-doux"> · {depuis(p.created_at, maintenant)}</span>
                  {p.message && <span className="mt-1 block whitespace-pre-line text-sm">{p.message}</span>}
                </span>
                <span className="flex gap-2">
                  {(["acceptee", "refusee"] as const).map((d) => (
                    <form key={d} action={traiterPropositionAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="decision" value={d} />
                      <button className="rounded-lg border border-livre-vert px-3 py-1 text-sm font-semibold text-livre-vert">
                        {d === "acceptee" ? "Retenir" : "Écarter"}
                      </button>
                    </form>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-livre-trait bg-livre-carte p-4">
        <h2 className="mb-3 text-xl font-bold">Ajouter une boîte</h2>
        {ville ? (
          <form action={ajouterBoiteAction} className="space-y-4">
            <ChampsBoite ville={ville} />
            <p className="text-sm text-livre-doux">La photo s&apos;ajoute ensuite, depuis la fiche de la boîte.</p>
            <button className="rounded-lg bg-livre-vert px-5 py-3 font-semibold text-white hover:bg-livre-vert-fonce">Ajouter</button>
          </form>
        ) : (
          <p role="alert" className="text-livre-abimee">Ville introuvable : la migration 002 n&apos;est pas appliquée.</p>
        )}
      </section>
    </div>
  );
}
