"use server";

/**
 * Actions serveur des boîtes à livres (13/11/2026).
 *
 * Deux familles, deux contrôles différents :
 *  1. signalerAction : PUBLIQUE, sans compte. Contrôles : champ piège,
 *     type dans la liste, boîte active, au plus 20 signalements par boîte
 *     et par heure. Aucune donnée sur la personne n'est gardée.
 *  2. Actions bénévoles (ajouter, modifier, traiter) : requireAdmin() d'abord.
 *
 * Toutes écrivent avec service_role APRÈS ces contrôles : la base n'accorde
 * aucune écriture au navigateur (voir sql/001_livres_schema.sql).
 */
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServiceClient } from "../supabase/service";
import { requireAdmin } from "./auth";
import { BUCKET_PHOTOS, cheminPhoto, TAILLE_MAX_OCTETS } from "./photo";
import { reencoderPhoto } from "./photo-serveur";
import { COLONNES_VILLE, VILLE_PAR_DEFAUT, type Ville } from "./types";
import {
  dansZone,
  estEtat,
  estTypeSignalement,
  etatApresSignalement,
  nettoyerLieu,
  nettoyerMessage,
  propositionAcceptee,
  signalementAccepte,
  slugifier,
  type EtatBoite,
} from "./regles";

function estRedirection(e: unknown): boolean {
  return (
    typeof e === "object" && e !== null && "digest" in e &&
    String((e as { digest?: unknown }).digest).startsWith("NEXT_REDIRECT")
  );
}
function versPage(chemin: string, e: unknown): never {
  if (estRedirection(e)) throw e;
  const message = e instanceof Error ? e.message : "Erreur inattendue, réessaie.";
  const sep = chemin.includes("?") ? "&" : "?";
  redirect(`${chemin}${sep}erreur=${encodeURIComponent(message)}`);
}

// ---------------------------------------------------------------------------
// 1. Signalement public
// ---------------------------------------------------------------------------

export async function signalerAction(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const page = `/boite/${encodeURIComponent(slug)}`;
  try {
    // Champ piège : invisible pour un humain. Rempli = robot : on remercie
    // sans rien enregistrer (lui dire « refusé » l'aiderait à contourner).
    if (String(formData.get("site_web") ?? "").trim() !== "") redirect(`${page}?merci=1`);

    const type = formData.get("type");
    if (!estTypeSignalement(type)) throw new Error("Choix inconnu.");
    const message = nettoyerMessage(formData.get("message") as string | null);

    const db = getServiceClient();
    const { data: boite } = await db
      .schema("livres").from("boites")
      .select("id, etat, depots_total")
      .eq("slug", slug).eq("active", true)
      .maybeSingle();
    if (!boite) throw new Error("Boîte introuvable.");

    // Limite d'abus par boîte, sans rien savoir de la personne.
    const uneHeure = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db
      .schema("livres").from("signalements")
      .select("id", { count: "exact", head: true })
      .eq("boite_id", boite.id).gte("created_at", uneHeure);
    if (!signalementAccepte(count ?? 0)) redirect(`${page}?merci=1`);

    const { error: errSig } = await db
      .schema("livres").from("signalements")
      .insert({ boite_id: boite.id, type, message });
    if (errSig) {
      console.error("[livres] signalement", errSig.code, errSig.message);
      throw new Error("Le signalement n'a pas pu être enregistré. Réessaie dans un instant.");
    }

    const nouvelEtat = etatApresSignalement(boite.etat as EtatBoite, type);
    const { error: errBoite } = await db
      .schema("livres").from("boites")
      .update({
        etat: nouvelEtat,
        etat_maj_le: new Date().toISOString(),
        depots_total: (boite.depots_total as number) + (type === "depot" ? 1 : 0),
        updated_at: new Date().toISOString(),
      })
      .eq("id", boite.id);
    // Le signalement est enregistré : un échec ici n'empêche pas de remercier,
    // un bénévole verra le signalement dans l'administration.
    if (errBoite) console.error("[livres] mise à jour de l'état", errBoite.code, errBoite.message);

    revalidatePath(page);
    revalidatePath("/");
  } catch (e) {
    versPage(page, e);
  }
  redirect(`${page}?merci=1`);
}

// ---------------------------------------------------------------------------
// 2. Bénévoles
// ---------------------------------------------------------------------------

/**
 * [08/12/2026] Ville de la boîte : celle du formulaire, sinon la ville par
 * défaut. Lue avec service_role (une ville désactivée reste modifiable par
 * les bénévoles).
 */
async function lireVilleFormulaire(formData: FormData): Promise<Ville> {
  const slug = String(formData.get("ville") ?? VILLE_PAR_DEFAUT);
  const { data } = await getServiceClient()
    .schema("livres").from("villes").select(COLONNES_VILLE).eq("slug", slug).maybeSingle();
  if (!data) throw new Error("Ville inconnue.");
  return data as unknown as Ville;
}

function lireBoiteFormulaire(formData: FormData, ville: Ville) {
  const nom = String(formData.get("nom") ?? "").trim();
  if (nom.length < 2 || nom.length > 80) throw new Error("Nom : 2 à 80 caractères.");
  const lat = Number(String(formData.get("lat") ?? "").replace(",", "."));
  const lng = Number(String(formData.get("lng") ?? "").replace(",", "."));
  // [08/12/2026] Zone de LA ville (plus Amiens en dur). Le trigger en base
  // refait le contrôle : ici, c'est pour un message clair.
  if (!dansZone(lat, lng, ville)) {
    throw new Error(`Position hors de ${ville.nom}. Place la boîte en cliquant sur la carte, ou avec « Je suis devant la boîte ».`);
  }
  const texte = (cle: string, max: number) => {
    const v = String(formData.get(cle) ?? "").trim().slice(0, max);
    return v.length > 0 ? v : null;
  };
  const origine = String(formData.get("origine") ?? "existante");
  if (!["existante", "velito", "ville", "budget_participatif"].includes(origine)) throw new Error("Origine inconnue.");
  return {
    nom,
    lat,
    lng,
    ville_id: ville.id,
    adresse: texte("adresse", 200),
    quartier: texte("quartier", 80),
    description: texte("description", 1000),
    referent: texte("referent", 40),
    origine,
  };
}

export async function ajouterBoiteAction(formData: FormData) {
  let slug = "";
  try {
    await requireAdmin();
    const champs = lireBoiteFormulaire(formData, await lireVilleFormulaire(formData));
    slug = slugifier(champs.nom);
    if (!slug) throw new Error("Nom invalide.");
    const { error } = await getServiceClient()
      .schema("livres").from("boites")
      .insert({ ...champs, slug });
    if (error) {
      if (error.code === "23505") throw new Error("Une boîte porte déjà ce nom. Précise-le (ex. ajoute la rue).");
      console.error("[livres] ajout", error.code, error.message);
      throw new Error("Ajout impossible.");
    }
    revalidatePath("/");
    revalidatePath("/admin");
  } catch (e) {
    versPage("/admin", e);
  }
  redirect(`/admin?ajoute=${encodeURIComponent(slug)}`);
}

export async function modifierBoiteAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const page = `/admin/boite/${id}`;
  try {
    await requireAdmin();
    const champs = lireBoiteFormulaire(formData, await lireVilleFormulaire(formData));
    const etat = formData.get("etat");
    if (!estEtat(etat)) throw new Error("État inconnu.");
    const active = formData.get("active") === "on";
    const { data: avant } = await getServiceClient()
      .schema("livres").from("boites").select("etat, slug").eq("id", id).maybeSingle();
    if (!avant) throw new Error("Boîte introuvable.");
    const { error } = await getServiceClient()
      .schema("livres").from("boites")
      .update({
        ...champs,
        etat,
        // On ne date l'état que s'il a vraiment changé.
        ...(avant.etat !== etat ? { etat_maj_le: new Date().toISOString() } : {}),
        active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) {
      if (error.code === "23514") throw new Error("Position hors de la zone de la ville.");
      console.error("[livres] modification", error.code, error.message);
      throw new Error("Modification impossible.");
    }
    revalidatePath("/");
    revalidatePath(`/boite/${avant.slug}`);
    revalidatePath(page);
  } catch (e) {
    versPage(page, e);
  }
  redirect(`${page}?enregistre=1`);
}

export async function traiterSignalementAction(formData: FormData) {
  const boiteId = String(formData.get("boite_id") ?? "");
  const page = `/admin/boite/${boiteId}`;
  try {
    const { userId } = await requireAdmin();
    const { error } = await getServiceClient()
      .schema("livres").from("signalements")
      .update({ traite_le: new Date().toISOString(), traite_par: userId })
      .eq("id", String(formData.get("signalement_id") ?? ""))
      .eq("boite_id", boiteId)
      .is("traite_le", null);
    if (error) throw new Error("Impossible de marquer le signalement comme traité.");
    revalidatePath(page);
    revalidatePath("/admin");
  } catch (e) {
    versPage(page, e);
  }
}

// ---------------------------------------------------------------------------
// 3. Photo d'une boîte (lot V1.1, 08/12/2026)
// ---------------------------------------------------------------------------
//
// Ordre des contrôles, du moins cher au plus cher :
//  1. droits (requireAdmin) ;
//  2. la boîte existe (l'id vient d'un champ caché : falsifiable) ;
//  3. taille et vraie signature du fichier (photo.ts) ;
//  4. réencodage par le serveur (photo-serveur.ts) : on n'enregistre jamais
//     le fichier reçu, seulement l'image neuve.
// Puis : envoi dans le bucket sous un nom aléatoire, mise à jour de la boîte,
// suppression de l'ancienne photo. Si la mise à jour échoue, on supprime le
// fichier qu'on vient d'envoyer : pas de fichier orphelin.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function envoyerPhotoAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const page = `/admin/boite/${UUID.test(id) ? id : ""}`;
  try {
    await requireAdmin();
    if (!UUID.test(id)) throw new Error("Boîte introuvable.");
    const db = getServiceClient();
    const { data: boite } = await db
      .schema("livres").from("boites").select("id, slug, photo_chemin").eq("id", id).maybeSingle();
    if (!boite) throw new Error("Boîte introuvable.");

    const fichier = formData.get("photo");
    if (!(fichier instanceof File) || fichier.size === 0) throw new Error("Choisis une photo.");
    if (fichier.size > TAILLE_MAX_OCTETS) throw new Error("Photo trop lourde (4 Mo maximum).");
    const image = await reencoderPhoto(new Uint8Array(await fichier.arrayBuffer()));

    const chemin = cheminPhoto(id, randomUUID());
    const stockage = db.storage.from(BUCKET_PHOTOS);
    const { error: errEnvoi } = await stockage.upload(chemin, image, {
      contentType: "image/webp",
      cacheControl: "31536000", // nom unique à chaque envoi : peut rester en cache un an
      upsert: false,
    });
    if (errEnvoi) {
      console.error("[livres] envoi photo", errEnvoi.message);
      throw new Error("La photo n'a pas pu être enregistrée. Réessaie.");
    }

    const { error: errMaj } = await db
      .schema("livres").from("boites")
      .update({ photo_chemin: chemin, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (errMaj) {
      await stockage.remove([chemin]);
      console.error("[livres] photo_chemin", errMaj.code, errMaj.message);
      throw new Error("La photo n'a pas pu être enregistrée. Réessaie.");
    }
    if (boite.photo_chemin) await stockage.remove([boite.photo_chemin as string]);

    revalidatePath("/");
    revalidatePath(`/boite/${boite.slug}`);
    revalidatePath(page);
  } catch (e) {
    versPage(page, e);
  }
  redirect(`${page}?photo=1`);
}

export async function retirerPhotoAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const page = `/admin/boite/${UUID.test(id) ? id : ""}`;
  try {
    await requireAdmin();
    if (!UUID.test(id)) throw new Error("Boîte introuvable.");
    const db = getServiceClient();
    const { data: boite } = await db
      .schema("livres").from("boites").select("slug, photo_chemin").eq("id", id).maybeSingle();
    if (!boite) throw new Error("Boîte introuvable.");
    if (boite.photo_chemin) {
      const { error } = await db
        .schema("livres").from("boites")
        .update({ photo_chemin: null, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw new Error("Impossible de retirer la photo.");
      await db.storage.from(BUCKET_PHOTOS).remove([boite.photo_chemin as string]);
    }
    revalidatePath("/");
    revalidatePath(`/boite/${boite.slug}`);
    revalidatePath(page);
  } catch (e) {
    versPage(page, e);
  }
  redirect(`${page}?photo=0`);
}

// ---------------------------------------------------------------------------
// 4. Proposer un emplacement (lot V1.2, 10/12/2026)
// ---------------------------------------------------------------------------
// Publique et sans compte, comme signalerAction : champ piège, lieu nettoyé,
// au plus 30 propositions par ville et par heure. Rien sur la personne.
// Une proposition n'est jamais publique : seuls les bénévoles la voient.

export async function proposerEmplacementAction(formData: FormData) {
  const page = "/proposer";
  try {
    if (String(formData.get("site_web") ?? "").trim() !== "") redirect(`${page}?merci=1`);
    const lieu = nettoyerLieu(formData.get("lieu") as string | null);
    if (!lieu) throw new Error("Décris le lieu en 3 à 200 caractères (rue, parc, devant quel bâtiment).");
    const message = nettoyerMessage(formData.get("message") as string | null);

    const db = getServiceClient();
    const { data: ville } = await db
      .schema("livres").from("villes").select("id").eq("slug", VILLE_PAR_DEFAUT).eq("active", true).maybeSingle();
    if (!ville) throw new Error("Service indisponible, réessaie plus tard.");

    const uneHeure = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db
      .schema("livres").from("propositions")
      .select("id", { count: "exact", head: true })
      .eq("ville_id", ville.id).gte("created_at", uneHeure);
    if (!propositionAcceptee(count ?? 0)) redirect(`${page}?merci=1`);

    const { error } = await db
      .schema("livres").from("propositions")
      .insert({ ville_id: ville.id, lieu, message });
    if (error) {
      console.error("[livres] proposition", error.code, error.message);
      throw new Error("La proposition n'a pas pu être enregistrée. Réessaie dans un instant.");
    }
    revalidatePath("/admin");
  } catch (e) {
    versPage(page, e);
  }
  redirect(`${page}?merci=1`);
}

export async function traiterPropositionAction(formData: FormData) {
  try {
    const { userId } = await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!UUID.test(id)) throw new Error("Proposition introuvable.");
    const decision = String(formData.get("decision") ?? "");
    if (decision !== "acceptee" && decision !== "refusee") throw new Error("Décision inconnue.");
    const { error } = await getServiceClient()
      .schema("livres").from("propositions")
      .update({ decision, traitee_le: new Date().toISOString(), traitee_par: userId })
      .eq("id", id)
      .is("decision", null); // déjà traitée par un autre bénévole : rien ne change
    if (error) throw new Error("Impossible d'enregistrer la décision.");
    revalidatePath("/admin");
  } catch (e) {
    versPage("/admin", e);
  }
}
