# Feuille de route : idées tirées des 15 vidéos du 10/12/2026

Source : `Documents/Velito Expertise Numerique Amiens/video à regarder et transcrire/2026-12-10_transcriptions_et_idees.md`.
À attaquer **après le lot en cours de Livres**. Rien ici n'est validé pour le
code tant que la spec courte du chantier n'a pas été écrite et validée.

## Ordre retenu (10/12/2026)

| # | Chantier | Projet | Effort | Statut |
|---|---|---|---|---|
| A1 | Les 15 attaques rejouées sur **Livres** | livres | faible | à faire en premier |
| A2 | Les 15 attaques rejouées sur **Arena** | arena | faible à moyen | ensuite |
| A3 | Les 15 attaques sur le **Hub**, **Interactive**, **VEA** | hub, interactive, vea | moyen | ensuite |
| A4 | Les 15 attaques sur l'**API Venaball** | mabb-site | moyen | après le déploiement des étapes 29 à 59 |
| B | Rapports de plantage + événements dans les deux applis Venaball | Pirb store, club-store | faible à moyen | après A1-A2 |
| C | Lien unique vers le bon store (`venaball.fr/app`) avec comptage par source | Venaball | faible | avec B |
| G | Cartes de match à partager (image automatique, sans paris) | Venaball | moyen | à confirmer avec les clubs |
| D | Générateur de pages légales pour les stores (modèle interne) | monorepo | moyen | plus tard |
| E | « Vidéo vers fiche » : script local de transcription et de synthèse | outil perso / cours | faible | plus tard |
| F | Effets pixel art (MIT) dans les jeux d'Interactive | interactive | faible | bonus |

## A. Les 15 attaques (vidéo 07)

Pour chaque appli, un test automatique ou une vérification écrite par attaque.
Résultat attendu : un tableau « attaque, comment on la bloque, preuve (test ou
fichier) », plus les trous trouvés et corrigés.

1. Aller sur `/admin` sans droits.
2. Changer l'identifiant dans l'adresse (accès à la donnée d'un autre).
3. Trouver une clé secrète dans le navigateur.
4. Modifier un prix ou une valeur calculée côté client.
5. Envoyer une quantité négative ou absurde.
6. Simuler un paiement ou une validation.
7. Réutiliser 100 fois une action à usage unique (code promo, code OAuth, validation de score).
8. S'inscrire en se donnant un rôle d'admin.
9. Deviner un mot de passe (limitation des tentatives).
10. Faire ignorer ses consignes à une IA intégrée (si l'appli en a une).
11. Glisser un script dans un champ texte (pseudo, message).
12. Envoyer un fichier qui n'est pas ce qu'il prétend être.
13. Trouver un `.env` ou un fichier de configuration exposé.
14. Envoyer une requête directe à la base avec la clé publique.
15. Dépasser les limites (signalements, propositions, API) pour saturer.

Déjà en place, à prouver par des tests : RLS et droits par colonne (Supabase),
`service_role` jamais côté navigateur, photos contrôlées et réencodées (Livres),
code OAuth à usage unique (Hub), validation de score atomique (Arena), clés
d'API en empreinte avec quota (Arena).
Trou connu : `login_throttling` désactivé sur Venaball (mabb-site).

Sorties : corrections, une fiche de cours par attaque marquante, matière pour
la partie sécurité du dossier CDA, série TikTok « j'ai attaqué mes propres applis ».

## B. Savoir quand les applis Venaball plantent (vidéo 10)

- Rapports de plantage avec la ligne fautive, le modèle et la version du système.
- Quelques événements : inscription terminée, écran trop lent, abandon d'un parcours.
- **Minimisation** : aucune identité ni donnée de joueuse dans les événements,
  mention dans la politique de confidentialité et dans les fiches des stores
  (rubriques « données collectées »), vigilance pour les mineures.
- **Décision ouverte** : Sentry (intégration Expo) ou Crashlytics (Firebase déjà présent).

## C. Lien unique vers le bon store (vidéo 13)

`venaball.fr/app?src=tiktok` : App Store sur iPhone, Google Play sur Android,
QR code sur ordinateur. Comptage par source sans cookie ni donnée personnelle
(un compteur par valeur de `src`). Réutilisable pour toutes les futures applis.

## G. Cartes de match à partager (format inspiré de la vidéo 08, sans paris)

Image générée depuis les données Venaball (résultat du week-end, meilleure
marqueuse), prête à poster par le club. **Branchée sur les autorisations
photo** (pas de visage ni de nom d'une joueuse sans autorisation).
**Décision ouverte** : à valider auprès de deux ou trois clubs avant de coder.

## D. Pages légales pour les stores (vidéo 12)

Trois questions (comptes, statistiques, publicité) → politique de
confidentialité, assistance, suppression de compte, conditions d'utilisation,
cohérentes avec ce que fait l'appli. Usage interne et argument commercial VENA,
pas un produit public (marché déjà occupé).

## E. Vidéo vers fiche

Le 10/12, 15 vidéos ont été transcrites en local avec Whisper « small »
(faster-whisper, int8). Prochaine marche : un script réutilisable qui transcrit
un dossier et produit une fiche (idées, utile pour qui), puis, au besoin, une
fiche de révision pour cours.velito.fr.

## F. Effets pixel art (vidéo 15)

Bibliothèque de 244 effets en code (licence MIT à vérifier dans le dépôt)
compatible Phaser, Pixi.js, Kaplay, Three.js. Pour les moments forts des jeux
d'Interactive.

## Décisions ouvertes

1. Sentry ou Crashlytics pour B.
2. L'audit « anti-vibe-coding » en offre VENA : à reprendre une fois A1 à A3 faits.
3. G : validé seulement si des clubs le demandent.

## Hors de ce dépôt (conversation VEA)

Défi « temps d'écran » de classe (vidéo 06), atelier « réviser avec l'IA sans
tricher » (vidéo 11), ateliers de création de jeux (vidéo 15).
