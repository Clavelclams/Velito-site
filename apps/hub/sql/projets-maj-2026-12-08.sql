-- ============================================================================
-- HUB VELITO : Projets, remise à niveau générale (08/12/2026)
-- ----------------------------------------------------------------------------
-- Le hub s'était arrêté entre le 07 et le 14/11. Ce script reporte l'état réel
-- au 08/12, établi depuis les commits et les documents de chaque dépôt
-- (Velito-site, mabb-site, Pirb store, venaball club-store, maquette e-Marque).
--
-- Règle d'honnêteté : « fait » seulement avec une preuve (commit, doc cochée).
-- Le code Venaball poussé depuis le 17/11 est noté « codé, pas déployé » dans
-- mabb-site/instruction/00_ECOSYSTEME.md §10.2 : ces étapes sont « en_cours ».
--
-- Idempotent : une étape est mise à jour par son titre exact, ajoutée
-- seulement si absente ; une entrée de journal seulement si absente.
-- ============================================================================

begin;

-- 1. Étapes existantes dont le statut change ------------------------------
create temp table _maj (slug text, titre text, statut text, fait_le date, description text) on commit drop;
insert into _maj values
-- venaball (app joueuse)
('venaball', 'Test interne Play bloqué sur le Xiaomi', 'abandonne', null, 'Dépassé : l''app est en production sur Google Play depuis le 10/11/2026.'),
('venaball', 'Colonne de contenu limitée sur iPad et version 1.1.0', 'fait', '2026-11-09', 'Colonne iPad le 09/11 ; build 1.1.0 (iOS 4, Android 7) le 11/11, en production Play à 100 % et soumise à Apple.'),
('venaball', 'Carte des clubs « Explorer » remise, clubs validés géocodés sans migration', 'fait', '2026-11-09', 'Commits a2233e2 et c5eb4db (app et route serveur).'),
('venaball', 'Tirer pour rafraîchir et rechargement au retour sur chaque écran', 'fait', '2026-11-10', 'Codé le 10/11, à confirmer sur téléphone.'),
('venaball', 'Plus aucun message technique à l''écran', 'fait', '2026-11-10', null),
('venaball', 'Notifications push Android (Firebase, FCM)', 'fait', '2026-11-10', 'Firebase le 10/11, livré dans le build Android 7 du 11/11.'),
('venaball', 'Retour sûr partout (écran ouvert par une notification)', 'fait', '2026-11-10', 'Une notification ouvre la bonne page, même app fermée.'),
('venaball', 'Playground : détection automatique fiable du panier', 'en_cours', null, 'Banc de mesure lab-onnx le 13/11, hors parcours joueuse.'),
('venaball', 'Message « Nouvelle version prête, redémarrer » à l''ouverture', 'en_cours', null, 'Codé le 24/11 (commit du 25/11). Reste à publier par eas update et à voir sur un téléphone.'),
-- venaball-club (app staff)
('venaball-club', 'Notifications push Android (FCM)', 'fait', '2026-11-10', 'Firebase le 10/11, build Android 6 du 11/11.'),
('venaball-club', 'Compteur Stats Live qui ne se recharge pas au retour sur l''onglet', 'fait', '2026-11-10', 'useFocusEffect + useRechargementAuRetour dans stats-live.tsx (commit 9834dc9).'),
('venaball-club', 'Écran « aucun club » avec une sortie (demande d''adhésion)', 'fait', '2026-11-10', null),
('venaball-club', 'Plus aucun message technique à l''écran', 'fait', '2026-11-10', null),
('venaball-club', 'Accueil coach : une carte en échec ne bloque plus les autres', 'fait', '2026-11-10', null),
('venaball-club', 'Message « Nouvelle version prête, redémarrer » à l''ouverture', 'en_cours', null, 'Codé les 24 et 25/11, pas encore publié.'),
-- venaball-serveur (mabb-site)
('venaball-serveur', 'Limitation des connexions, UserChecker, IDOR parent, collision /seances', 'en_cours', null, 'Collision /seances corrigée le 12/11 (bibliothèque sous /bibliotheque). Restent : login_throttling (encore commenté dans security.yaml), UserChecker, IDOR parent.'),
('venaball-serveur', 'Les mails ne partent pas depuis Venaball (mot de passe oublié bloqué)', 'en_cours', null, 'Code corrigé le 07/11 (85c0f1a). Restent : expéditeur refusé par Brevo, purge des 218 messages en file.'),
('venaball-serveur', 'Messages d''erreur humains renvoyés par l''API', 'fait', '2026-11-07', 'Commit d541ac6, testé.'),
('venaball-serveur', 'Pages d''erreur en code 404 (elles répondent 200)', 'fait', '2026-11-07', 'Mesuré le 07/11 : elles répondent déjà 404, rien à corriger.'),
('venaball-serveur', 'Notifications push : un envoi par app, refus journalisés', 'fait', '2026-11-07', null),
('venaball-serveur', 'Console super-admin : archiver, restaurer, rattacher', 'fait', '2026-11-07', 'Première livraison.'),
('venaball-serveur', 'Bilans du staff pour les réunions', 'en_cours', null, 'Codé le 13/11 avec migration ; déploiement non confirmé.');

-- Titres longs ou tronqués dans le hub : on cible par début de titre, sur un
-- projet précis, et seulement si UNE seule étape correspond.
create temp table _maj_debut (slug text, debut text, statut text, fait_le date, description text) on commit drop;
insert into _maj_debut values
('venaball-club', 'Vraie version iPad', 'en_cours', null, 'Orientation et colonne faites le 07/11. Restent la saisie de match pensée pour iPad et les captures iPad.'),
('venaball-club', 'Espace coach V1', 'en_cours', null, 'Blocs A et B faits le 09/11 (effectif, créneaux) ; blocs C et D (avec migrations) à faire.'),
('venaball-club', 'File hors ligne', 'fait', '2026-11-10', 'Plafond de tentatives, aucun rejet perdu en silence.'),
('venaball-serveur', 'Migration MABB vers l''instance Venaball', 'abandonne', null, 'Pas cette saison : décision du 07/11, deux bases avec recopie (scripts/synchro.ps1, 10/11).'),
('venaball-serveur', 'Bascule : finir la doc 46', 'a_faire', null, 'Reportée à la saison suivante (même décision du 07/11 : deux bases cette saison).'),
('venaball-serveur', 'Route de la carte des clubs', 'fait', '2026-11-09', 'Commit a2233e2.'),
('venaball-serveur', 'Création de club : refus des doublons', 'fait', '2026-11-07', 'Commit b7d2d3d.'),
('venaball-serveur', 'Console : comptes sans club', 'fait', '2026-11-07', 'Lot A, commit 3f9ccb9.'),
('venaball-serveur', 'Club non validé archivé automatiquement', 'fait', '2026-11-10', 'Commande le 07/11, tâche planifiée OVH créée le 10/11 sur VELITO.'),
('venaball-serveur', 'Crons et sauvegarde nocturne sur MABB', 'a_faire', null, 'VELITO fait (13 tâches planifiées actives le 30/11, sauvegarde à 3 h 21). MABB : rien de vérifié.'),
('hub', 'Redirection ouverte après connexion', 'fait', '2026-11-07', 'src/lib/return-to.ts : seuls les chemins locaux et les sous-domaines Velito connus ; « //site » et « /\site » refusés.'),
('interactive', 'Loup-Garou : l''animateur lit les rôles', 'fait', '2026-11-13', 'Commit 18c98c6 : rôles et votes lus par des fonctions réservées à l''hôte.'),
('boites-a-livres', 'Exécuter le schéma et exposer le schéma livres', 'fait', '2026-12-07', 'Script 001 appliqué (empreinte vérifiée), schéma livres exposé, droits contrôlés : lecture publique des boîtes seulement.'),
('boites-a-livres', 'Projet Vercel apps/livres et domaine livres.velito.fr', 'fait', '2026-12-08', 'Projet Vercel « livres », CNAME OVH, domaine validé, site en ligne.'),
('boites-a-livres', 'Adresse du siège de VEA dans les mentions légales', 'abandonne', null, 'Remplacé : l''éditeur du site est VENA (décision du 07/12), mentions à jour.'),
('boites-a-livres', 'Compte Velito facultatif, points et badges', 'abandonne', null, 'Remplacé par les lots V3 et V4 de CADRAGE.md (08/12).'),
('boites-a-livres', 'Compteur public, agenda des animations, API en lecture', 'abandonne', null, 'Remplacé par les lots de CADRAGE.md (08/12).'),
('boites-a-livres', 'Résultat du vote', 'fait', '2026-12-04', 'Projet lauréat du budget participatif ; la Ville prévoit un lien vers le site.');

-- Garde-fou : chaque début de titre doit désigner UNE seule étape.
do $$
declare r record; n int;
begin
  for r in select * from _maj_debut loop
    select count(*) into n from shared.projet_etapes e join shared.projets p on p.id = e.projet_id
    where p.slug = r.slug and e.titre like r.debut || '%';
    if n > 1 then raise exception 'Début de titre ambigu (% étapes) : % / %', n, r.slug, r.debut; end if;
  end loop;
end $$;

update shared.projet_etapes e
set statut = m.statut,
    fait_le = case when m.statut = 'fait' then coalesce(e.fait_le, m.fait_le) end,
    description = coalesce(m.description, e.description)
from _maj m join shared.projets p on p.slug = m.slug
where e.projet_id = p.id and e.titre = m.titre and e.statut <> m.statut;

update shared.projet_etapes e
set statut = m.statut,
    fait_le = case when m.statut = 'fait' then coalesce(e.fait_le, m.fait_le) end,
    description = coalesce(m.description, e.description)
from _maj_debut m join shared.projets p on p.slug = m.slug
where e.projet_id = p.id and e.titre like m.debut || '%'
  and (e.statut <> m.statut or e.description is distinct from coalesce(m.description, e.description));

-- 2. Nouveau projet en ligne absent du hub ----------------------------------
insert into shared.projets (slug, nom, resume, statut, url_prod, depot, stack, ordre)
values ('prevention', 'Velito Prévention Numérique',
        'Site de prévention numérique (sécurité en ligne, bons usages) de l''écosystème Velito. En ligne, sans évolution depuis mai 2026.',
        'en_pause', 'https://prevention.velito.fr', 'Clavelclams/Velito-site (apps/prevention)', 'Next.js 16, Tailwind', 125)
on conflict (slug) do nothing;

update shared.projets set url_prod = 'https://tabledemarque.velito.fr'
where slug = 'table-de-marque-unss' and url_prod is null;

update shared.projets
set resume = 'Carte et fiches des boîtes à livres, signalements sans compte, QR code sur chaque boîte, espace bénévoles avec photos. Lauréat du budget participatif d''Amiens. Édité par VENA, conçu multi-villes : produit vendable à d''autres villes.'
where slug = 'boites-a-livres';

-- 3. Nouvelles étapes -------------------------------------------------------
create temp table _e (slug text, lot text, titre text, statut text, poids int, ordre int, fait_le date, description text) on commit drop;
insert into _e values
-- venaball
('venaball', 'Stores', 'Publication sur l''App Store et Google Play', 'fait', 5, 5, '2026-11-10', 'Validée par Apple le 06/11, en production Play le 10/11. Version 1.1 en production Play le 11/11, soumise à Apple (validation non confirmée).'),
('venaball', 'Saison', 'Prévenir d''une absence, séances annulées', 'en_cours', 2, 200, null, 'Codé les 12 et 13/11.'),
('venaball', 'Saison', 'Mes postes du week-end', 'en_cours', 2, 210, null, 'Codé le 16/11.'),
('venaball', 'Saison', 'Pages d''avant connexion', 'en_cours', 1, 220, null, 'Codé le 18/11.'),
('venaball', 'Saison', 'Mon match', 'en_cours', 3, 230, null, 'Codé les 25 et 26/11 (étapes 56-57 du §10.2), serveur pas déployé.'),
('venaball', 'Saison', 'Formulaire d''autorisation photo', 'en_cours', 2, 240, null, 'Codé le 08/12 (doc 63 côté serveur).'),
-- venaball-club
('venaball-club', 'Stores', 'Publication sur l''App Store et Google Play', 'fait', 5, 5, '2026-11-10', 'Validée par Apple le 06/11, en production Play le 10/11 avec fiche publique. Version 1.1 soumise à Apple le 11/11.'),
('venaball-club', 'Saison', 'Recherche, bilans du staff, séances annulées', 'en_cours', 2, 200, null, 'Codé le 13/11.'),
('venaball-club', 'Saison', 'Postes libres du week-end et dépôt du ZIP e-Marque', 'en_cours', 2, 210, null, 'Codé les 14 et 16/11.'),
('venaball-club', 'Saison', 'Vue Organisation et déplacements', 'en_cours', 3, 220, null, 'Codé le 24/11.'),
('venaball-club', 'Saison', 'Événements et retours de match', 'en_cours', 2, 230, null, 'Codé le 26/11.'),
('venaball-club', 'Saison', 'Autorisations photo', 'en_cours', 2, 240, null, 'Codé le 08/12.'),
-- venaball-serveur
('venaball-serveur', 'Exploitation', 'Tâches planifiées VELITO (13 crons actifs)', 'fait', 2, 300, '2026-11-30', 'Étape 49 du §10.2. Manque encore cron-annonces-notifier.'),
('venaball-serveur', 'Saison', 'Relecture des PDF FFBB, « C''est qui »', 'en_cours', 2, 310, null, 'Codé le 16/11, pas déployé.'),
('venaball-serveur', 'Saison', 'Annonces A1 à A4', 'en_cours', 2, 320, null, 'Codé le 17/11, pas déployé.'),
('venaball-serveur', 'Saison', 'Déplacements, OTM, réimport du calendrier, import FBI', 'en_cours', 3, 330, null, 'Codé le 24/11, pas déployé.'),
('venaball-serveur', 'Saison', 'Mon match et événements', 'en_cours', 2, 340, null, 'Codé les 25 et 26/11, pas déployé.'),
('venaball-serveur', 'Saison', 'Autorisations photo (doc 63)', 'en_cours', 2, 350, null, 'Codé le 08/12.'),
('venaball-serveur', 'Exploitation', 'Déployer et vérifier les étapes 29 à 59', 'a_faire', 4, 360, null, 'Le §10.2 les note « codé, pas déployé, PHP non vérifié ». Priorité avant d''ajouter quoi que ce soit.'),
-- hub
('hub', 'Gamification', 'Niveau Velito global (journal d''XP commun)', 'a_faire', 3, 300, null, 'Idée notée le 08/12 dans apps/hub/GAMIFICATION_VELITO.md. À concevoir avec la V3 de Livres. VEA (log_xp) sert de modèle.'),
-- interactive
('interactive', 'Pin''Point', 'Clé CARTO pour le fond de carte sans noms', 'fait', 1, 300, '2026-12-08', 'Clé demandée au nom de VENA, limitée à interactive.velito.fr, variable Config sur Vercel.'),
-- arena
('arena', 'Défi au score', 'Format défi au score (Stade vers l''Emploi)', 'fait', 4, 300, '2026-11-17', 'Migration 015 : rotations, écran géant, saisie staff, récap et CSV. Anonyme par construction. Utilisé en vrai le 17/11.'),
('arena', 'Données', 'Purge des tournois de test d''août', 'fait', 1, 310, '2026-11-17', '5 tournois, 25 joueurs, 112 logs, 39 badges supprimés en une transaction, triggers réactivés.'),
('arena', 'Pont VEA', 'Profil Arena en 1 clic depuis VEA', 'fait', 2, 320, '2026-11-17', 'Pseudo et année de naissance pré-remplis, jamais le prénom.'),
-- vea-site
('vea-site', 'Fait', 'Retrait du nom de la membre jeune (mineure)', 'fait', 1, 300, '2026-11-17', 'Commit 58cb1c7 : plus aucun nom complet sur le site public.'),
('vea-site', 'Fait', 'Bouton « Créer mon profil Arena »', 'fait', 1, 310, '2026-11-17', null),
-- boites-a-livres
('boites-a-livres', 'V1.1', 'Envoi de photos sécurisé, placement sur carte, table villes', 'fait', 4, 120, '2026-12-08', 'Migration 002 (19 contrôles PGlite), signature du fichier, réencodage sharp sans GPS, bombes refusées, bucket en écriture serveur seulement.'),
('boites-a-livres', 'V1.2', 'Page « Bientôt », état périmé à 30 jours, proposer un emplacement', 'a_faire', 2, 130, null, null),
('boites-a-livres', 'V2', 'Scan ISBN au dépôt, « déposé il y a X », parcours d''un livre', 'a_faire', 4, 140, null, 'Open Library puis BnF.'),
('boites-a-livres', 'V3', 'Comptes, pseudo, XP, anti-triche, liste de souhaits, référents', 'a_faire', 5, 150, null, null),
('boites-a-livres', 'V4', 'Carnet de lecteur, tier lists, images de partage, événements', 'a_faire', 4, 160, null, null),
('boites-a-livres', 'Décisions', 'Code public promis au budget participatif : décision avec la Ville', 'a_faire', 2, 170, null, 'Proposition : accès réservé + clause de réversibilité. CADRAGE.md §9.'),
-- cours
('cours', 'Fiches', '12 fiches et quiz (Arena, Interactive, Hub, VENA, Venaball)', 'fait', 3, 300, '2026-11-18', 'Commits 073b17a et e629720, réponses de quiz mélangées.'),
('cours', 'Fiches', 'Fiche « Accepter des photos sans accepter n''importe quel fichier »', 'fait', 1, 310, '2026-12-08', null),
('cours', 'Technique', 'Build réparé : lireJeu sorti du composant client', 'fait', 1, 320, '2026-11-18', 'Commit d4e6820.'),
-- table-de-marque-unss
('table-de-marque-unss', 'Cadrage', 'Maquette en ligne avec données fictives', 'fait', 2, 5, '2026-10-10', 'tabledemarque.velito.fr, HTML/JS sans serveur, 4 sports, signatures, PDF. Code dans Documents/maquette/emarque-unss, sans dépôt git.'),
('table-de-marque-unss', 'Cadrage', 'Mettre le code de la maquette sous git', 'a_faire', 1, 6, null, 'Aucun historique aujourd''hui : un dépôt privé avant le rendez-vous UNSS.');

insert into shared.projet_etapes (projet_id, lot, titre, statut, poids, ordre, fait_le, description)
select p.id, e.lot, e.titre, e.statut, e.poids, e.ordre,
       case when e.statut = 'fait' then e.fait_le end, e.description
from _e e join shared.projets p on p.slug = e.slug
where not exists (select 1 from shared.projet_etapes x where x.projet_id = p.id and x.titre = e.titre);

-- 4. Journal ----------------------------------------------------------------
create temp table _j (slug text, d date, type text, titre text, contenu text) on commit drop;
insert into _j values
('venaball', '2026-11-10', 'fait', 'En production sur l''App Store et Google Play', 'Venaball et Venaball Club : validées par Apple le 06/11, production Play le 10/11.'),
('venaball-serveur', '2026-11-07', 'decision', 'Deux bases cette saison, pas de bascule MABB', 'Décision du 07/11 : MABB et Venaball restent séparées pour la saison 2026-2027, avec recopie (synchro.ps1). La bascule (doc 46) est reportée.'),
('venaball-serveur', '2026-12-08', 'note', 'Beaucoup de code poussé, pas déployé', 'Les étapes 29 à 59 du §10.2 (annonces, déplacements, OTM, Mon match, événements, autorisations) sont codées mais notées « pas déployé, PHP non vérifié ». Déployer et vérifier avant tout nouveau lot.'),
('boites-a-livres', '2026-12-04', 'fait', 'Lauréat du budget participatif', 'La Ville prévoit un lien vers le site. Premier contact prospect (RESF 80) le même soir.'),
('boites-a-livres', '2026-12-07', 'decision', 'VENA éditeur du site', 'Mentions légales : VENA (SASU), VEA citée pour ses bénévoles.'),
('boites-a-livres', '2026-12-08', 'fait', 'Site en ligne sur livres.velito.fr', 'Schéma, projet Vercel, CNAME OVH. Lot V1.1 livré le même jour.'),
('boites-a-livres', '2026-12-08', 'decision', 'Cadrage V1 à V4 : produit VENA multi-villes', 'Jamais « ce livre est ici », toujours « déposé il y a X ». Comptes Velito seulement, pseudo aléatoire, interrupteur à 15 ans, XP calculée par le serveur avec anti-triche. Voir apps/livres/CADRAGE.md.'),
('arena', '2026-11-17', 'fait', 'Défi au score utilisé en vrai (Stade vers l''Emploi)', 'Écran géant et saisie staff en direct, aucun nom de participant stocké.'),
('interactive', '2026-12-08', 'bug', 'Fond de carte Pin''Point en « API KEY REQUIRED »', 'Le code lisait la clé CARTO depuis le 11/11 mais la variable n''existait pas sur Vercel. Clé créée et ajoutée le 08/12.'),
('hub', '2026-12-08', 'decision', 'Gamification : un niveau Velito commun', 'Chaque appli garde ses règles et envoie ses gains d''XP au hub, depuis son serveur seulement. À concevoir avec la V3 de Livres.');

insert into shared.projet_journal (projet_id, date_entree, type, titre, contenu)
select p.id, j.d, j.type, j.titre, j.contenu
from _j j join shared.projets p on p.slug = j.slug
where not exists (select 1 from shared.projet_journal x where x.projet_id = p.id and x.titre = j.titre);

commit;

-- CONTRÔLE : étapes restantes par projet
select p.slug, p.statut,
  count(*) filter (where e.statut = 'fait') as faites,
  count(*) filter (where e.statut in ('a_faire', 'en_cours')) as restantes
from shared.projets p left join shared.projet_etapes e on e.projet_id = p.id
group by p.slug, p.statut, p.ordre order by p.ordre;
