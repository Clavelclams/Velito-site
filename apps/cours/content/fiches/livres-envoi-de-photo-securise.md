---
titre: "Accepter des photos sans accepter n'importe quel fichier"
projet: "livres"
bloc: 1
themes: ["securite-applicative", "tests", "metier"]
source: "apps/livres/lib/livres/photo.ts, apps/livres/lib/livres/photo-serveur.ts, apps/livres/components/EnvoiPhoto.tsx, apps/livres/sql/002_livres_villes_photos.sql"
date: 2026-12-08
---

## Le concept

Sur livres.velito.fr, les bénévoles envoient la photo d'une boîte depuis leur téléphone. Un envoi de fichier est une porte d'entrée classique pour une attaque : un script déguisé en image, un fichier piégé, une image géante qui sature la mémoire du serveur. J'ai empilé quatre contrôles, du moins cher au plus cher.

**1. La signature du fichier, pas son nom.** Le nom `boite.jpg` et le type `image/jpeg` viennent du navigateur, donc de n'importe qui. Les premiers octets disent ce qu'est vraiment le fichier : `FF D8 FF` pour un JPEG, `89 50 4E 47` pour un PNG, `RIFF....WEBP` pour un WebP. Un script PHP renommé en `.jpg` n'a pas cette signature : il est refusé avant même d'être ouvert. Le SVG est refusé exprès, parce qu'il peut contenir du JavaScript.

**2. La taille.** 4 Mo maximum côté serveur. Vercel refuse de toute façon au-delà de 4,5 Mo par requête.

**3. Le réencodage.** Le serveur ne garde jamais le fichier reçu. La bibliothèque `sharp` lit les pixels et fabrique une image neuve en WebP de 1600 px maximum. Tout ce qui n'est pas un pixel disparaît : les métadonnées EXIF (dont la position GPS du téléphone et son modèle), les commentaires, du code caché à la fin du fichier. Avant de supprimer l'EXIF, j'applique l'orientation (`.rotate()`), sinon la photo arriverait couchée.

**4. La bombe de décompression.** Un PNG de 250 Ko peut annoncer 9000 × 9000 pixels, soit 81 millions de pixels à décompresser en mémoire. `limitInputPixels: 40 000 000` le refuse. Je l'ai testé avec une vraie image fabriquée pour ça.

**Le stockage.** Le fichier part dans un bucket Supabase public en lecture, sans aucune politique d'écriture : seul le serveur (clé `service_role`) peut y déposer quelque chose. Le nom est un UUID aléatoire, et la base impose le format `boites/<id de la boîte>/<uuid>.webp` par une contrainte `CHECK` : impossible d'y glisser `../`, une adresse externe ou une autre extension.

**Le navigateur réduit aussi la photo**, mais pour une autre raison : une photo de téléphone pèse 3 à 8 Mo, trop lourd pour Vercel et pour la 4G d'un parc. Ce n'est pas une sécurité, puisque tout ce qui se passe dans le navigateur peut être contourné.

## Comment je l'explique au jury

« Je ne fais jamais confiance au fichier reçu. Je vérifie sa vraie signature dans ses premiers octets, pas son nom. Je limite sa taille. Puis le serveur le réencode : je ne stocke pas le fichier envoyé, mais une image neuve fabriquée à partir de ses pixels, ce qui supprime au passage la position GPS du téléphone. Je bloque aussi les images géantes qui satureraient la mémoire. Les photos sont rangées sous un nom aléatoire, dans un espace où seul le serveur peut écrire, et la base refuse tout chemin qui ne respecte pas le format attendu. Les règles sont dans un module pur testé, et le réencodage a été vérifié sur de vraies images. »

## La question vicieuse du jury

**« Pourquoi vérifier la signature si de toute façon vous réencodez ? »**

C'est de la défense en profondeur, et les deux contrôles n'ont pas le même coût. Vérifier 12 octets ne coûte rien et écarte tout de suite l'immense majorité des faux fichiers, sans jamais les donner à une bibliothèque de décodage d'images. Ces bibliothèques ont déjà eu des failles exploitables avec des fichiers piégés. Moins je leur donne de fichiers douteux, moins j'y suis exposé. Le réencodage, lui, protège contre ce que la signature ne voit pas : un vrai JPEG qui contient des données cachées ou des métadonnées personnelles. Si l'un des deux contrôles a un trou, l'autre est encore là.
