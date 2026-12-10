-- =============================================================================
-- BOÎTES À LIVRES : propositions d'emplacement (lot V1.2, 10/12/2026)
-- À exécuter dans l'éditeur SQL Supabase, APRÈS 002_livres_villes_photos.sql.
-- Rejouable.
-- =============================================================================
-- Un habitant propose un endroit où installer une boîte (CADRAGE.md §4.6).
-- Mêmes principes que les signalements :
--  - aucune donnée personnelle : le lieu proposé et un message facultatif,
--    ni nom, ni e-mail, ni adresse IP ;
--  - aucune écriture depuis le navigateur : l'action serveur contrôle
--    (champ piège, longueurs, limite par heure) puis écrit avec service_role ;
--  - JAMAIS publiques : une proposition n'apparaît pas sur la carte, seuls les
--    bénévoles la voient, puis l'acceptent ou la refusent.
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS livres.propositions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ville_id    uuid NOT NULL REFERENCES livres.villes(id) ON DELETE CASCADE,
  lieu        text NOT NULL CHECK (char_length(btrim(lieu)) BETWEEN 3 AND 200),
  message     text CHECK (message IS NULL OR char_length(message) <= 300),
  created_at  timestamptz NOT NULL DEFAULT now(),
  -- Suite donnée par un bénévole : null = en attente.
  decision    text CHECK (decision IS NULL OR decision IN ('acceptee', 'refusee')),
  traitee_le  timestamptz,
  traitee_par uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Une décision a toujours une date, et inversement.
  CHECK ((decision IS NULL) = (traitee_le IS NULL))
);
CREATE INDEX IF NOT EXISTS idx_livres_propositions_attente
  ON livres.propositions(ville_id, created_at DESC) WHERE decision IS NULL;

ALTER TABLE livres.propositions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON livres.propositions FROM anon, authenticated;
GRANT ALL ON livres.propositions TO service_role;
-- Aucune policy : anon et authenticated n'ont aucun accès, même en lecture.

COMMIT;

-- VÉRIFICATIONS
--   select has_table_privilege('anon','livres.propositions','SELECT');   -- false
--   select has_table_privilege('anon','livres.propositions','INSERT');   -- false
-- RETOUR ARRIÈRE : DROP TABLE livres.propositions;
