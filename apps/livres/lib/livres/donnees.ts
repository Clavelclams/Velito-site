/**
 * Lectures PUBLIQUES (13/11/2026) : client de la session (anonyme le plus
 * souvent), donc la RLS s'applique : seules les boîtes actives sortent.
 * Ne lève jamais : une base injoignable donne une liste vide, et la page
 * l'explique au lieu d'afficher une erreur 500.
 */
import { createClient } from "../supabase/server";
import { urlPhoto } from "./photo";
import { etatAffiche } from "./regles";
import { COLONNES_PUBLIQUES, COLONNES_VILLE, VILLE_PAR_DEFAUT, type BoitePublique, type Ville } from "./types";

export async function lireBoites(): Promise<BoitePublique[] | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .schema("livres")
      .from("boites")
      .select(COLONNES_PUBLIQUES)
      .order("nom", { ascending: true });
    if (error) {
      console.error("[livres/donnees] lireBoites", error.code, error.message);
      return null;
    }
    return ((data ?? []) as unknown as BoitePublique[]).map(avecEtatAffiche);
  } catch (e) {
    console.error("[livres/donnees] lireBoites", e);
    return null;
  }
}

export async function lireBoite(slug: string): Promise<BoitePublique | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .schema("livres")
      .from("boites")
      .select(COLONNES_PUBLIQUES)
      .eq("slug", slug)
      .maybeSingle();
    const b = (data as unknown as BoitePublique | null) ?? null;
    return b ? avecEtatAffiche(b) : null;
  } catch {
    return null;
  }
}

/** [10/12/2026] Le public voit l'état AFFICHÉ (périmé après 30 jours sans
 *  nouvelles), jamais l'état brut. Une seule règle : regles.ts. */
function avecEtatAffiche(b: BoitePublique): BoitePublique {
  return { ...b, etat: etatAffiche(b.etat, b.etat_maj_le, new Date()) };
}

/**
 * [08/12/2026] Ville (zone et vue de départ de la carte). Lecture publique :
 * la RLS ne laisse sortir que les villes actives.
 */
export async function lireVille(slug: string = VILLE_PAR_DEFAUT): Promise<Ville | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .schema("livres")
      .from("villes")
      .select(COLONNES_VILLE)
      .eq("slug", slug)
      .maybeSingle();
    if (error) console.error("[livres/donnees] lireVille", error.code, error.message);
    return (data as unknown as Ville | null) ?? null;
  } catch (e) {
    console.error("[livres/donnees] lireVille", e);
    return null;
  }
}

/** [08/12/2026] Adresse publique de la photo d'une boîte (ou null). */
export function adressePhoto(chemin: string | null): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
  return base ? urlPhoto(base, chemin) : null;
}
