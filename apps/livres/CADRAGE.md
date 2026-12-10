# Cadrage : Boîtes à livres (livres.velito.fr)

Version 1 du 08/12/2026, issue du brainstorming avec Clavel. **À valider avant tout code.**
Ce document fait foi pour le fonctionnement, les règles et l'ordre des lots. Le
README décrit ce qui existe ; ce document décrit ce qu'on construit et pourquoi.

---

## 1. Vision

Une appli web installable qui transforme les boîtes à livres d'une ville en
réseau suivi par une communauté de lecteurs : trouver une boîte, voir ce qui y
a été déposé récemment, déposer un livre en 10 secondes, être prévenu quand un
livre souhaité apparaît, tenir son carnet de lecteur.

**Trois rôles pour un même produit :**

| Rôle | Ce que ça apporte |
|---|---|
| Projet citoyen Amiens (budget participatif) | Gratuit pour la Ville : porte d'entrée, visibilité, futurs projets |
| Produit VENA | Vendable à d'autres villes et médiathèques : multi-villes dès le départ |
| Projet CDA (à côté) | Carte, scan, upload sécurisé, notifications, modération, RGPD |

**Indicateurs de réussite :** comptes Velito créés via l'appli, livres déposés,
villes ou structures intéressées, prospects VENA générés.

## 2. Ce qui nous distingue (et ce qu'on ne refait pas)

- **Le lien physique** : un livre réel, dans une boîte réelle, dans ta ville.
  Babelio, Booknode, Gleeph font les avis sur tous les livres du monde ; nous,
  seulement sur les livres qui circulent dans les boîtes.
- **On n'affiche jamais « ce livre est ici »**, toujours « déposé ici il y a X ».
  Personne ne contrôle une boîte : la plupart des prises ne seront pas déclarées.
- **Tout reste utilisable sans compte** pour consulter et signaler une boîte.

## 3. Utilisateurs

| Qui | Situation | Besoin |
|---|---|---|
| Passant | Devant une boîte, scanne le QR | État, derniers dépôts, déposer ou signaler en un geste |
| Lecteur inscrit | Chez lui ou en balade | Carte, filtres, liste de souhaits, carnet, XP |
| Référent de boîte | Utilisateur impliqué | Être alerté, faire l'inventaire, mettre à jour la photo |
| Modérateur | Stagiaires puis utilisateurs de confiance | Valider photos et textes signalés |
| Ville / structure cliente | Vue d'ensemble | État du réseau, données, reprise |

Testeurs : les jeunes de VEA.

## 4. Règles de fonctionnement

### 4.1 État d'une boîte
- États : `bon`, `a_remplir`, `abimee`, `inconnu`.
- « Abîmée » l'emporte sur tout ; un dépôt ne répare pas une porte.
- **Péremption à 30 jours** sans aucune nouvelle : la boîte repasse en
  `inconnu` (calcul à la lecture, pas de tâche planifiée).

### 4.2 Livres déposés
- **Dépôt en 10 secondes maximum** : scan du QR de la boîte, puis du code-barres
  ISBN. Titre, auteur et couverture se remplissent seuls.
- Livre sans ISBN : titre + photo, c'est tout.
- Avis sur l'état du livre : **facultatif**, jamais une étape bloquante.
- Affichage « déposé il y a X » avec un **vieillissement visuel** (couleur,
  icône) ; le livre disparaît de la liste au bout de **30 jours**.
- **Parcours d'un livre** : un même ISBN déposé puis repris dans plusieurs boîtes
  forme un trajet visible.
- Prise déclarée : facultative, encouragée par l'XP.

### 4.3 Comptes, pseudo, âge
- Connexion **uniquement par le compte Velito** (hub, OAuth VENA).
- **Pseudo généré aléatoirement** (« Hibou Pressé 42 »), jamais le vrai nom.
- **Interrupteur à 15 ans** : avant 15 ans on scanne, dépose, gagne de l'XP,
  mais rien de ce qu'on écrit ou photographie n'est public. Âge lu depuis le
  hub ; si inconnu, on applique la règle des moins de 15 ans.
- Aucune messagerie dans l'appli : plus tard via Morse (messagerie commune du hub).

### 4.4 XP, badges, anti-triche
- XP pour : déposer, prendre, faire l'inventaire d'une boîte, confirmer un dépôt.
- **Calcul uniquement côté serveur.**
- Plafond : **5 dépôts et 5 prises par 24 h** et par compte.
- Pas d'XP pour reprendre un livre qu'on a soi-même déposé.
- Même livre, même boîte, même compte : XP une seule fois par **30 jours**.
- **XP d'un dépôt « en attente »**, définitive quand un autre compte confirme
  (inventaire ou prise).
- Paires de comptes qui s'échangent sans cesse : signalées à un modérateur.
- Badges par paliers. Chaque XP alimente aussi le **niveau Velito global** (hub).

### 4.5 Liste de souhaits
- Alerte sur un titre, un auteur ou un genre, filtrable par boîtes ou quartiers.
- Canal : e-mail et notification de l'appli installée.
- Premier arrivé, premier servi : pas de réservation.
- Au plus une alerte par souhait et par jour.

### 4.6 Communauté
- **Carnet de lecteur** : livres pris ou déposés, « lu », note, tier lists,
  résumé court. Ne porte que sur des livres passés par une boîte.
- **Image de partage** générée au dépôt (story Instagram / TikTok) avec QR code.
- Boîtes visibles par tous ; leur contenu (« déposé il y a X ») par les inscrits.
- Événements : V4, annoncés dès la V1 dans une page « Bientôt ».

### 4.7 Photos : sécurité et modération
- Vérification du **vrai type** du fichier (octets de signature), pas de l'extension.
- Taille maximale 5 Mo.
- **Réencodage serveur** en nouveau fichier : supprime les métadonnées (GPS) et
  neutralise un fichier piégé.
- Nom de fichier aléatoire, stockage séparé qui ne sert que des images.
- Comptes récents : photo vérifiée avant publication. Au-delà d'un niveau :
  publication directe. 3 signalements : masquée en attente de modération.
- Consigne affichée : pas de visage, pas de plaque.
- Sanctions graduées : avertissement, suspension, suppression.

## 5. Multi-villes

- Table `villes` (slug, nom, zone géographique autorisée). Amiens est la ville
  par défaut.
- La contrainte actuelle « latitude entre 49.7 et 50.1 » (Amiens codé en dur)
  devient « dans la zone de la ville de la boîte ».
- Le nom de marque (au-delà de livres.velito.fr) sera choisi plus tard.

## 6. Données des livres

Open Library d'abord (libre, sans clé), BnF en secours (livres français). Une
seule couche d'accès (`lib/livres/catalogue.ts`) : changer de source ne touche
qu'un fichier.

## 7. Technique

Appli web installable (pas de store), Next.js, Supabase, Vercel, comme le reste
de l'écosystème. Notifications iPhone seulement si l'appli est ajoutée à l'écran
d'accueil : l'e-mail sert de secours.

## 8. Lots

Chaque lot : une fonctionnalité, ses tests, une fiche dans le site de cours.

| Lot | Contenu | Compte |
|---|---|---|
| **V1.1** | Upload sécurisé des photos de boîtes, placement sur la carte (clic ou « je suis devant »), table `villes` | Bénévoles |
| V1.2 | Page « Bientôt », état périmé à 30 jours, proposition d'emplacement | Non |
| V2 | Scan ISBN au dépôt, « déposé il y a X », parcours d'un livre, filtres | Pour déposer |
| V3 | Pseudo, XP, badges, anti-triche, souhaits et alertes, référents, inventaire | Oui |
| V4 | Carnet, tier lists, résumés, images de partage, événements | Oui |
| Hub | Journal d'XP commun et niveau Velito (Arena, VEA, Interactive, Livres ; Venaball en dernier). **À concevoir avec la V3**, voir `apps/hub/GAMIFICATION_VELITO.md` | Oui |

## 9. Décisions ouvertes

1. **Code public** : le dossier du budget participatif promet un dépôt GitHub
   public sous AGPL. Proposition à faire à la Ville : accès réservé + clause de
   réversibilité. À trancher avec la Ville avant l'inauguration.
2. **Nom de marque** pour la vente à d'autres villes : plus tard.
3. **Identité visuelle VENA** propre à l'appli (éviter le rendu générique).

## 9 bis. Place dans Ma Ville (ajout du 10/12/2026)

Livres est le **module 1 de Ma Ville** (projet VENA « app locale participative »,
fiche Notion). Le module 2 envisagé est l'appli des parcs d'Amiens Métropole
(prospect parc du Colvert). Conséquence pour ce code : garder séparés ce qui est
propre aux livres (signalements, dépôts) et ce qui est commun à tout lieu
(carte, fiche, QR code, photo, ville), sans généraliser avant d'avoir le besoin
réel des parcs.

## 10. Risques

| Risque | Parade |
|---|---|
| Inventaire faux, déception | Jamais « est ici », toujours « déposé il y a X » |
| Appli vide au lancement | Utile sans communauté : carte, état, derniers dépôts |
| Triche à l'XP | Règles 4.4, calcul serveur, XP en attente |
| Contenu inapproprié | Upload réencodé, modération, interrupteur 15 ans |
| Promesse open source non tenue | Décision 9.1 prise avec la Ville, par écrit |
