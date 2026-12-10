---
titre: "Boîtes à livres d'Amiens"
avancement: 30
statut: "en prod"
maj: 2026-12-08
---

## C'est quoi

`livres.velito.fr` recense les boîtes à livres d'Amiens : une carte, une fiche par boîte (ouverte par le QR code collé dessus), et des boutons sans compte pour dire « j'ai déposé un livre » ou « elle est vide ». Les bénévoles gèrent les boîtes et leurs photos depuis un espace réservé. Le projet est lauréat du budget participatif d'Amiens ; le site est édité par VENA, gratuitement pour Amiens, et conçu multi-villes pour devenir un produit vendable à d'autres villes.

Le cadrage complet, des fonctionnalités aux règles anti-triche, est dans `apps/livres/CADRAGE.md` (V1 à V4) : dépôt d'un livre en scannant son ISBN, « déposé il y a X jours » (jamais « ce livre est ici »), liste de souhaits avec alertes, carnet de lecteur, XP calculée par le serveur.

## Les choix techniques

- **Next.js 16 et Supabase**, comme le reste de l'écosystème. Schéma `livres` à part, lecture publique des boîtes actives seulement, aucune écriture depuis le navigateur : tout passe par des actions serveur qui contrôlent avant d'écrire avec `service_role`.
- **Zéro donnée personnelle des habitants** : un signalement garde la boîte, le type et un message facultatif. Ni nom, ni e-mail, ni adresse IP.
- **Multi-villes dès la V1.1** : table `villes` avec une zone autorisée. Le contrôle « la boîte est dans Amiens » écrit en dur est devenu un trigger « la boîte est dans la zone de sa ville ».
- **Photos sécurisées** (V1.1) : signature du fichier vérifiée, réencodage par `sharp` qui supprime le GPS, images géantes refusées, stockage où seul le serveur écrit. Voir la fiche « Accepter des photos sans accepter n'importe quel fichier ».
- **Placement d'une boîte** par clic sur la carte ou « Je suis devant la boîte », au lieu de taper des coordonnées.

## État d'avancement honnête

- **En ligne depuis le 08/12/2026**, sans aucune boîte saisie : le recensement sur le terrain et les QR codes sont à faire.
- **Testé** : 27 tests de règles, 15 tests de photos, 14 + 19 contrôles SQL sur un vrai Postgres local. Le réencodage a été vérifié sur de vraies images. Lint et build verts.
- **Pas encore testé en vrai** : l'envoi d'une photo depuis un téléphone et « Je suis devant la boîte » sur le terrain.
- **Décision ouverte** : le dossier du budget participatif promettait un code public sous AGPL. À trancher avec la Ville avant l'inauguration.

## Prochaines étapes

1. Saisir les boîtes existantes avec photo, imprimer et coller les QR codes, envoyer l'adresse à la Ville.
2. Lot V1.2 : page « Bientôt », état périmé à 30 jours, « proposer un emplacement ».
3. V2 : scan ISBN au dépôt et « déposé il y a X jours ».
