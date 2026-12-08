-- =============================================================================
-- BOÎTES À LIVRES : villes et photos (lot V1.1, 08/12/2026)
-- À exécuter dans l'éditeur SQL Supabase, APRÈS 001_livres_schema.sql.
-- Rejouable : chaque instruction vérifie l'état avant d'agir.
-- =============================================================================
-- CE QUE ÇA CHANGE (voir CADRAGE.md §5 et §4.7) :
--  1. Table `villes` : chaque ville a sa zone géographique autorisée. Amiens
--     est créée par défaut. Fondation du multi-villes.
--  2. Les boîtes appartiennent à une ville (`ville_id`). Le garde-fou
--     « coordonnées dans Amiens » écrit en dur (lat 49.7 à 50.1) devient
--     « coordonnées dans la zone DE SA ville », vérifié par un trigger.
--  3. Photo : on ne stocke plus une adresse collée à la main (`photo_url`)
--     mais le CHEMIN d'un fichier envoyé dans Supabase Storage
--     (`photo_chemin`), au format imposé boites/<uuid>/<uuid>.webp.
--     Le fichier est écrit par le serveur après réencodage (jamais par le
--     navigateur) : le bucket n'accorde AUCUNE écriture au public.
--
-- Avant exécution (08/12/2026) : 0 boîte en production, donc la suppression
-- de `photo_url` ne perd rien. Un garde-fou le vérifie quand même.
-- =============================================================================

BEGIN;

-- 1. Villes ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS livres.villes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 40),
  nom         text NOT NULL CHECK (char_length(btrim(nom)) BETWEEN 2 AND 80),
  -- Zone autorisée pour les boîtes de la ville (rectangle simple).
  lat_min     double precision NOT NULL CHECK (lat_min BETWEEN -90 AND 90),
  lat_max     double precision NOT NULL CHECK (lat_max BETWEEN -90 AND 90),
  lng_min     double precision NOT NULL CHECK (lng_min BETWEEN -180 AND 180),
  lng_max     double precision NOT NULL CHECK (lng_max BETWEEN -180 AND 180),
  -- Vue de départ de la carte.
  centre_lat  double precision NOT NULL,
  centre_lng  double precision NOT NULL,
  zoom        int NOT NULL DEFAULT 13 CHECK (zoom BETWEEN 5 AND 18),
  active      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (lat_min < lat_max AND lng_min < lng_max),
  CHECK (centre_lat BETWEEN lat_min AND lat_max AND centre_lng BETWEEN lng_min AND lng_max)
);

-- Amiens, ville par défaut : mêmes bornes que l'ancien garde-fou.
INSERT INTO livres.villes (slug, nom, lat_min, lat_max, lng_min, lng_max, centre_lat, centre_lng, zoom)
VALUES ('amiens', 'Amiens', 49.7, 50.1, 2.0, 2.6, 49.894, 2.2957, 13)
ON CONFLICT (slug) DO NOTHING;

-- 2. Rattachement des boîtes à une ville ------------------------------------
ALTER TABLE livres.boites ADD COLUMN IF NOT EXISTS ville_id uuid REFERENCES livres.villes(id) ON DELETE RESTRICT;
UPDATE livres.boites SET ville_id = (SELECT id FROM livres.villes WHERE slug = 'amiens') WHERE ville_id IS NULL;
ALTER TABLE livres.boites ALTER COLUMN ville_id SET NOT NULL;
CREATE INDEX IF NOT EXISTS idx_livres_boites_ville ON livres.boites(ville_id);

-- L'ancien garde-fou « Amiens en dur » laisse la place à un garde-fou
-- générique (coordonnées valides sur Terre) + le trigger par ville.
ALTER TABLE livres.boites DROP CONSTRAINT IF EXISTS boites_lat_check;
ALTER TABLE livres.boites DROP CONSTRAINT IF EXISTS boites_lng_check;
ALTER TABLE livres.boites DROP CONSTRAINT IF EXISTS boites_lat_terre;
ALTER TABLE livres.boites DROP CONSTRAINT IF EXISTS boites_lng_terre;
ALTER TABLE livres.boites ADD CONSTRAINT boites_lat_terre CHECK (lat BETWEEN -90 AND 90);
ALTER TABLE livres.boites ADD CONSTRAINT boites_lng_terre CHECK (lng BETWEEN -180 AND 180);

-- Trigger : la boîte doit être dans la zone de SA ville. Une contrainte CHECK
-- ne peut pas lire une autre table, d'où le trigger.
-- search_path vide + noms complets : la fonction ne peut pas être détournée
-- par un objet du même nom créé ailleurs.
CREATE OR REPLACE FUNCTION livres.verifier_zone_boite()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v livres.villes%ROWTYPE;
BEGIN
  SELECT * INTO v FROM livres.villes WHERE id = NEW.ville_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Ville inconnue.' USING ERRCODE = '23503';
  END IF;
  IF NEW.lat < v.lat_min OR NEW.lat > v.lat_max OR NEW.lng < v.lng_min OR NEW.lng > v.lng_max THEN
    RAISE EXCEPTION 'Coordonnées hors de la zone de %.', v.nom USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_boites_zone ON livres.boites;
CREATE TRIGGER trg_boites_zone
  BEFORE INSERT OR UPDATE OF lat, lng, ville_id ON livres.boites
  FOR EACH ROW EXECUTE FUNCTION livres.verifier_zone_boite();

-- 3. Photo : chemin dans Storage au lieu d'une adresse libre ---------------
-- Requête dynamique (EXECUTE) : écrite en dur, Postgres refuserait le bloc
-- au deuxième passage, quand la colonne photo_url n'existe plus.
DO $$
DECLARE
  n int;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'livres' AND table_name = 'boites' AND column_name = 'photo_url'
  ) THEN
    EXECUTE 'SELECT count(*) FROM livres.boites WHERE photo_url IS NOT NULL' INTO n;
    IF n > 0 THEN
      RAISE EXCEPTION 'Des boîtes ont encore une photo_url : les reprendre avant de supprimer la colonne.';
    END IF;
  END IF;
END $$;
ALTER TABLE livres.boites DROP COLUMN IF EXISTS photo_url;

ALTER TABLE livres.boites ADD COLUMN IF NOT EXISTS photo_chemin text;
ALTER TABLE livres.boites DROP CONSTRAINT IF EXISTS boites_photo_chemin_format;
-- Format imposé : impossible d'y glisser « ../ », une adresse externe ou
-- autre chose qu'un fichier .webp rangé sous le dossier de SA boîte.
ALTER TABLE livres.boites ADD CONSTRAINT boites_photo_chemin_format CHECK (
  -- id est un uuid (chiffres hexadécimaux et tirets) : sûr dans l'expression.
  photo_chemin IS NULL
  OR photo_chemin ~ ('^boites/' || id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$')
);

-- 4. Droits -----------------------------------------------------------------
ALTER TABLE livres.villes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON livres.villes FROM anon, authenticated;
GRANT SELECT ON livres.villes TO anon, authenticated;
GRANT ALL ON livres.villes TO service_role;
DROP POLICY IF EXISTS villes_lecture_publique ON livres.villes;
CREATE POLICY villes_lecture_publique ON livres.villes FOR SELECT USING (active = true);

-- La fonction du trigger n'a pas à être appelée directement.
REVOKE ALL ON FUNCTION livres.verifier_zone_boite() FROM PUBLIC, anon, authenticated;

-- 5. Bucket des photos (Supabase Storage) ----------------------------------
-- Public en LECTURE (les photos s'affichent sur le site), aucune politique
-- d'écriture : seul le serveur (service_role) peut y déposer un fichier.
-- 2 Mo max et WebP seulement : le serveur réencode tout en WebP avant envoi.
-- Ignoré si le schéma storage n'existe pas (tests locaux).
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('livres-photos', 'livres-photos', true, 2097152, ARRAY['image/webp'])
    ON CONFLICT (id) DO UPDATE
      SET public = true, file_size_limit = 2097152, allowed_mime_types = ARRAY['image/webp'];
  END IF;
END $$;

COMMIT;

-- VÉRIFICATIONS
--   select slug, nom from livres.villes;                                    -- amiens
--   select has_table_privilege('anon','livres.villes','INSERT');             -- false
--   select id, public, file_size_limit, allowed_mime_types
--     from storage.buckets where id = 'livres-photos';                       -- true, 2097152, {image/webp}
--
-- RETOUR ARRIÈRE (avant toute photo ou deuxième ville) :
--   DROP TRIGGER trg_boites_zone ON livres.boites; DROP FUNCTION livres.verifier_zone_boite();
--   ALTER TABLE livres.boites DROP COLUMN photo_chemin, DROP COLUMN ville_id,
--     ADD COLUMN photo_url text CHECK (photo_url IS NULL OR photo_url ~ '^https://'),
--     ADD CONSTRAINT boites_lat_check CHECK (lat BETWEEN 49.7 AND 50.1),
--     ADD CONSTRAINT boites_lng_check CHECK (lng BETWEEN 2.0 AND 2.6);
--   ALTER TABLE livres.boites DROP CONSTRAINT boites_lat_terre, DROP CONSTRAINT boites_lng_terre;
--   DROP TABLE livres.villes;  -- puis supprimer le bucket livres-photos (vide) dans Storage.
