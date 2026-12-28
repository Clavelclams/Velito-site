-- ============================================================================
-- HUB VELITO : Projets, mise à jour du 28/12/2026
-- ----------------------------------------------------------------------------
-- Reporte dans le hub les décisions des brainstormings du 10/12 et du 28/12
-- (instructions/FEUILLE_DE_ROUTE_IDEES_VIDEOS_2026-12-10.md) et ce qui a été
-- livré depuis le 08/12.
--
-- Nouveaux projets : Ma Ville (parapluie, Livres = module 1), l'appli muscu
-- (idée, moteur caméra partagé avec le Playground Venaball), les jeux Roblox.
--
-- Règle d'honnêteté : « fait » seulement avec une preuve ; une idée reste
-- « a_faire » tant qu'aucune spec n'est validée.
-- Idempotent : projet ajouté seulement si son slug est absent, étape ou entrée
-- de journal ajoutée seulement si son titre est absent du projet.
-- ============================================================================

begin;

-- 1. Nouveaux projets -------------------------------------------------------
insert into shared.projets (slug, nom, resume, statut, url_prod, depot, stack, ordre)
values
('ma-ville', 'Ma Ville',
 'Projet parapluie VENA : des outils numériques pour la ville et ses habitants, vendables à d''autres villes. Module 1 : les boîtes à livres (en ligne). Ensuite : jeux dans les parcs d''Amiens Métropole (parc du Colvert), chasse à l''homme géolocalisée.',
 'en_cours', null, 'Clavelclams/Velito-site (apps/livres pour le module 1)', 'Next.js 16, Supabase, Leaflet', 130),
('velito-muscu', 'Appli muscu (nom à trouver)',
 'Appli VENA de musculation : répétitions notées, mesure de la détente, programmes. Caméra et capteurs (téléphone, montre, Bluetooth). Même moteur caméra que le Playground Venaball. Utilisée d''abord par Clavel seul.',
 'idee', null, null, null, 140),
('roblox', 'Jeux Roblox',
 'Les idées de jeux en vraie 3D multijoueur en ligne vont sur Roblox (public ado déjà présent, rien à héberger). Interactive garde le jeu sur le terrain et les animations.',
 'idee', null, null, 'Roblox Studio, Luau', 150)
on conflict (slug) do nothing;

-- 2. Étapes dont le statut change ------------------------------------------
update shared.projet_etapes e
set statut = 'fait', fait_le = coalesce(e.fait_le, date '2026-12-10'),
    description = 'Migration 003 appliquée en prod (propositions jamais publiques, 12 contrôles PGlite). Pages /proposer et /bientot en ligne, « code ouvert » retiré. Livré entre le 08 et le 10/12.'
from shared.projets p
where p.slug = 'boites-a-livres' and e.projet_id = p.id
  and e.titre = 'Page « Bientôt », état périmé à 30 jours, proposer un emplacement'
  and e.statut <> 'fait';

-- 3. Nouvelles étapes -------------------------------------------------------
create temp table _e (slug text, lot text, titre text, statut text, poids int, ordre int, fait_le date, description text) on commit drop;
insert into _e values
-- ma-ville
('ma-ville', 'Modules', 'Module 1 : boîtes à livres en ligne', 'fait', 4, 10, '2026-12-08', 'livres.velito.fr, lauréat du budget participatif. Suivi détaillé dans le projet « boites-a-livres ».'),
('ma-ville', 'Modules', 'Module jeux dans les parcs (parc du Colvert, puis Amiens Métropole)', 'a_faire', 4, 20, null, 'Piste amenée par Will (MABB). En attente d''un rendez-vous avec un décideur.'),
('ma-ville', 'Modules', 'Chasse à l''homme géolocalisée proposée dans les parcs', 'a_faire', 3, 30, null, 'Le jeu vit dans Interactive, Ma Ville le propose aux parcs (décision du 28/12).'),
('ma-ville', 'Cadrage', 'Cadrage du produit Ma Ville (offre ville, multi-villes, modules)', 'a_faire', 3, 40, null, null),
-- velito-muscu
('velito-muscu', 'Cadrage', 'V1 caméra et capteurs, avec une appli montre (la première de Clavel)', 'a_faire', 2, 10, null, 'Décision du 28/12 : Wear OS d''abord (Kotlin, Android Studio sur le PC, émulateur sans montre, tests sur le Xiaomi), Apple Watch ensuite (Mac du frère, SwiftUI).'),
('velito-muscu', 'Capteurs', 'Lire les données de la montre par Santé ou Health Connect', 'a_faire', 2, 45, null, null),
('velito-muscu', 'Capteurs', 'Appli Wear OS : compteur de répétitions et cœur en direct (émulateur puis vraie montre)', 'a_faire', 4, 50, null, 'Montre d''occasion achetée seulement pour les tests de vrais mouvements.'),
('velito-muscu', 'Capteurs', 'Appli Apple Watch (portage SwiftUI)', 'a_faire', 3, 60, null, 'Après Wear OS, sur le Mac du frère.'),
('velito-muscu', 'Technique', 'Moteur caméra commun avec le Playground Venaball', 'a_faire', 5, 20, null, 'Détection de posture, contrôles, note, comptage : codé une fois, deux produits.'),
('velito-muscu', 'Mesures', 'Mesure de la détente (temps de vol filmé ou capteur)', 'a_faire', 3, 30, null, null),
('velito-muscu', 'Mesures', 'Répétitions comptées et notées sur 100', 'a_faire', 3, 40, null, null),
-- roblox
('roblox', 'Idées', 'Lister et trier les idées de jeux Roblox', 'a_faire', 1, 10, null, null),
-- hub
('hub', 'Écosystème', 'Compte Velito unique sur toutes les applis', 'a_faire', 4, 310, null, 'J1 de la feuille de route du 28/12 : fondation avant le lanceur et l''XP commun.'),
('hub', 'Écosystème', 'Lanceur d''applis commun « Tes outils Velito »', 'a_faire', 2, 320, null, 'J2 : petit composant en haut de chaque appli, façon grille Google.'),
-- interactive
('interactive', 'Plateforme', 'Une seule appli, les jeux en modules (salon, amis, parties privées)', 'a_faire', 5, 400, null, 'Décision du 28/12 : façon Plato, pas une appli par jeu (règle Apple 4.3).'),
('interactive', 'Jeux', 'Chasse à l''homme géolocalisée (position toutes les X min, QR dossard)', 'a_faire', 4, 410, null, 'Positions visibles seulement pendant la partie et effacées à la fin, zone fermée, pause générale animateur.'),
('interactive', 'Jeux', 'Jeu en réalité augmentée « l''écran devient le viseur », sans arme', 'a_faire', 4, 420, null, 'Habillage pistolet à eau, fantômes ou tir au panier, pour rester vendable aux mairies et écoles.'),
('interactive', 'Jeux', 'Effets pixel art dans les moments forts des jeux', 'a_faire', 1, 430, null, 'Bibliothèque MIT à vérifier.'),
-- velito-cloud
('velito-cloud', 'Matériel', 'Mini-PC serveur au local MABB de Saint-Pierre', 'en_cours', 3, 100, null, 'Achat par Will avant la fin de l''année, budget environ 250 à 350 €. Accès gratuit pour le MABB. Vieux disques de Clavel pour la sauvegarde.'),
('velito-cloud', 'Logiciels', 'Tester AFFiNE, Open WebUI ou AnythingLLM, Kiwix sur le mini-PC', 'a_faire', 2, 110, null, 'Modèles « débridés » écartés.'),
-- vena-site
('vena-site', 'Contenu', 'Relecture « 20 signes d''un site fait par l''IA », passage au je, titres SEO', 'fait', 2, 400, '2026-12-28', 'Commit 15fdf06 et suivant : surtitres et numéros retirés, phrases en « pas X » réécrites, drone et éclairage scénique retirés.'),
('vena-site', 'Offre', 'Offre VENA « relecture anti-générique » pour les sites clients', 'a_faire', 2, 410, null, null),
-- boites-a-livres
('boites-a-livres', 'Sécurité', 'Les 15 attaques rejouées sur Livres', 'a_faire', 2, 180, null, 'A1 de la feuille de route, à faire en premier.'),
-- venaball
('venaball', 'Playground', 'Comptage des skills et correction de posture au dribble', 'a_faire', 4, 300, null, 'Moteur caméra commun avec l''appli muscu.'),
('venaball', 'Playground', 'Tir au panier en réalité augmentée', 'a_faire', 3, 310, null, null),
('venaball', 'Qualité', 'Rapports de plantage et événements (Sentry ou Crashlytics)', 'a_faire', 2, 320, null, 'Aucune donnée de joueuse dans les événements.'),
('venaball', 'Diffusion', 'Lien unique vers le bon store (venaball.fr/app)', 'a_faire', 1, 330, null, 'Comptage par source sans cookie.'),
-- venaball-club
('venaball-club', 'Contenu', 'Bibliothèque de fiches d''exercices gratuites', 'a_faire', 3, 300, null, 'Les fiches payantes se vendent depuis venaball.fr (décision du 28/12).'),
('venaball-club', 'IA', 'Le bilan du match rédigé par IA (interne et public)', 'a_faire', 4, 310, null, 'Décidé le 10/12 : l''IA n''invente aucun chiffre, le coach valide, 15 bilans par club et par mois puis jetons IA.'),
('venaball-club', 'IA', 'Assistant IA du club (avec les droits de chacun)', 'a_faire', 5, 320, null, 'Après le bilan du match.'),
-- venaball-serveur
('venaball-serveur', 'Commercial', 'Site vitrine venaball.fr enrichi pour attirer des clubs', 'a_faire', 3, 400, null, 'Un seul club aujourd''hui (MABB, qui ne paie pas), au moins 30 utilisateurs. Vrais chiffres seulement.'),
('venaball-serveur', 'Commercial', 'Vente de fiches d''exercices payantes depuis venaball.fr', 'a_faire', 3, 410, null, null),
('venaball-serveur', 'Commercial', 'Prospect : comité ou ligue avec un outil maison de détection', 'a_faire', 2, 420, null, 'Formulaire « fiche joueuse » (CIC U13, Pôle) vu le 28/12.'),
('venaball-serveur', 'Sécurité', 'Les 15 attaques rejouées sur l''API Venaball', 'a_faire', 3, 430, null, 'Trou connu : login_throttling désactivé.'),
-- cours
('cours', 'Parcours', 'Parcours « Anglais pour le PVT » en 12 mois (5 leçons)', 'en_cours', 2, 400, null, 'Écrit en décembre, à pousser (vérifier d''abord que le dépôt est privé : la leçon 1 contient un budget).');

insert into shared.projet_etapes (projet_id, lot, titre, statut, poids, ordre, fait_le, description)
select p.id, e.lot, e.titre, e.statut, e.poids, e.ordre,
       case when e.statut = 'fait' then e.fait_le end, e.description
from _e e join shared.projets p on p.slug = e.slug
where not exists (select 1 from shared.projet_etapes x where x.projet_id = p.id and x.titre = e.titre);

-- 4. Journal ----------------------------------------------------------------
create temp table _j (slug text, d date, type text, titre text, contenu text) on commit drop;
insert into _j values
('ma-ville', '2026-12-28', 'decision', 'Ma Ville entre dans le hub', 'Projet parapluie : Livres en module 1, jeux dans les parcs ensuite. Un jeu peut vivre dans Interactive et être proposé par Ma Ville.'),
('interactive', '2026-12-28', 'decision', 'Interactive devient une plateforme', 'Une seule appli avec salon, amis et profil ; chaque jeu est un module. Une appli séparée seulement si le public ou l''acheteur change. Roblox reste un canal à part.'),
('hub', '2026-12-28', 'decision', 'Écosystème façon Google / Adobe', 'Trois couches dans l''ordre : compte Velito unique, lanceur d''applis commun, XP commun. Pas dix applis en parallèle.'),
('velito-muscu', '2026-12-28', 'decision', 'Un moteur caméra, plusieurs produits', 'Le même moteur sert le Playground Venaball (dribble, skills) et l''appli muscu. Capteurs acceptés en plus de la caméra.'),
('venaball-serveur', '2026-12-28', 'note', 'Venaball doit trouver des clubs qui paient', 'Seul club : le MABB, employeur de Clavel, qui ne paie pas. Priorité à la vitrine et à la preuve d''usage. Prompt CDC transmis à la conversation Venaball.'),
('vena-site', '2026-12-28', 'fait', 'velito.fr relu contre les marqueurs « site IA »', 'Passage au je (VENA = Clavel seul), titres SEO par page, promesses non tenables retirées.');

insert into shared.projet_journal (projet_id, date_entree, type, titre, contenu)
select p.id, j.d, j.type, j.titre, j.contenu
from _j j join shared.projets p on p.slug = j.slug
where not exists (select 1 from shared.projet_journal x where x.projet_id = p.id and x.titre = j.titre);

commit;

-- CONTRÔLE : étapes par projet
select p.slug, p.statut,
  count(e.id) filter (where e.statut = 'fait') as faites,
  count(e.id) filter (where e.statut in ('a_faire', 'en_cours')) as restantes
from shared.projets p left join shared.projet_etapes e on e.projet_id = p.id
group by p.slug, p.statut, p.ordre order by p.ordre;
