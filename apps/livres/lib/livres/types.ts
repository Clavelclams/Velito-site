/** Types partagés des boîtes à livres (13/11/2026). */
import type { EtatBoite, TypeSignalement } from "./regles";

export interface BoitePublique {
  id: string;
  slug: string;
  nom: string;
  adresse: string | null;
  quartier: string | null;
  description: string | null;
  lat: number;
  lng: number;
  /** [08/12/2026] Chemin dans le bucket livres-photos (voir photo.ts), plus une adresse libre. */
  photo_chemin: string | null;
  etat: EtatBoite;
  etat_maj_le: string | null;
  depots_total: number;
  referent: string | null;
}

export interface Boite extends BoitePublique {
  ville_id: string;
  origine: "existante" | "velito" | "ville" | "budget_participatif";
  active: boolean;
  created_at: string;
}

export interface Signalement {
  id: string;
  boite_id: string;
  type: TypeSignalement;
  message: string | null;
  created_at: string;
  traite_le: string | null;
}

/** Colonnes lues par les pages publiques : jamais plus que nécessaire. */
export const COLONNES_PUBLIQUES =
  "id, slug, nom, adresse, quartier, description, lat, lng, photo_chemin, etat, etat_maj_le, depots_total, referent";

/** [08/12/2026] Ville : zone autorisée et vue de départ de la carte. */
export interface Ville {
  id: string;
  slug: string;
  nom: string;
  lat_min: number;
  lat_max: number;
  lng_min: number;
  lng_max: number;
  centre_lat: number;
  centre_lng: number;
  zoom: number;
}
export const COLONNES_VILLE = "id, slug, nom, lat_min, lat_max, lng_min, lng_max, centre_lat, centre_lng, zoom";

/** Ville par défaut tant qu'une seule ville est ouverte (CADRAGE.md §5). */
export const VILLE_PAR_DEFAUT = "amiens";
