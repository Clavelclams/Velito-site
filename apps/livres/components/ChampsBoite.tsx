/**
 * Champs du formulaire d'une boîte, partagés par l'ajout et la modification
 * (13/11/2026). Server Component : simple HTML, sauf l'emplacement.
 *
 * [08/12/2026] Lot V1.1 : l'emplacement se choisit sur une carte
 * (ChoixPosition, composant client) au lieu de taper latitude et longitude ;
 * la photo ne se colle plus en adresse : elle s'envoie depuis la fiche de la
 * boîte (EnvoiPhoto), une fois la boîte créée.
 */
import type { Boite, Ville } from "@/lib/livres/types";
import ChoixPosition from "./ChoixPosition";

const champ = "w-full rounded-lg border border-livre-trait bg-white px-3 py-2";

export default function ChampsBoite({ b, ville }: { b?: Partial<Boite>; ville: Ville }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 sm:col-span-2">
        <span className="text-sm font-semibold">Nom *</span>
        <input name="nom" required minLength={2} maxLength={80} defaultValue={b?.nom ?? ""} className={champ} placeholder="Parc Saint-Pierre" />
      </label>
      <input type="hidden" name="ville" value={ville.slug} />
      <ChoixPosition
        zone={ville}
        centre={[ville.centre_lat, ville.centre_lng]}
        zoom={ville.zoom}
        nomVille={ville.nom}
        latInitiale={b?.lat}
        lngInitiale={b?.lng}
      />
      <label className="grid gap-1">
        <span className="text-sm font-semibold">Adresse</span>
        <input name="adresse" maxLength={200} defaultValue={b?.adresse ?? ""} className={champ} />
      </label>
      <label className="grid gap-1">
        <span className="text-sm font-semibold">Quartier</span>
        <input name="quartier" maxLength={80} defaultValue={b?.quartier ?? ""} className={champ} placeholder="Saint-Leu, Étouvie, Nord…" />
      </label>
      <label className="grid gap-1">
        <span className="text-sm font-semibold">Référent (prénom + initiale)</span>
        <input name="referent" maxLength={40} defaultValue={b?.referent ?? ""} className={champ} placeholder="Léa M." />
      </label>
      <label className="grid gap-1">
        <span className="text-sm font-semibold">Origine</span>
        <select name="origine" defaultValue={b?.origine ?? "existante"} className={champ}>
          <option value="existante">Boîte existante recensée</option>
          <option value="velito">Posée par VEA</option>
          <option value="ville">Posée par la Ville</option>
          <option value="budget_participatif">Budget participatif</option>
        </select>
      </label>
      <label className="grid gap-1 sm:col-span-2">
        <span className="text-sm font-semibold">Description</span>
        <textarea name="description" maxLength={1000} rows={3} defaultValue={b?.description ?? ""} className={champ} placeholder="Devant la médiathèque, à côté du banc." />
      </label>
    </div>
  );
}
