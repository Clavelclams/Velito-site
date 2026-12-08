# Gamification Velito : niveau global (idée notée le 08/12/2026)

**Statut : en attente. À concevoir en même temps que la V3 de Livres**
(voir `apps/livres/CADRAGE.md`, section 8).

## L'idée

Chaque appli de l'écosystème donne de l'XP pour ce qu'on y fait. Tout
s'additionne dans le compte Velito : un niveau par appli, et un niveau Velito
global visible sur le hub.

## Ce qui existe déjà

- **VEA** : journal `log_xp`, barème serveur (tournoi, bénévolat, spectateur),
  scan de présence par QR, niveau par saison (`computeLevel`), XP manuelle admin.
  C'est le modèle à généraliser.
- **ARENA** : ELO et badges.

## Principe retenu

1. Un **journal d'XP commun dans le hub** : utilisateur, appli, action, points,
   date, et une **clé unique par action** (un gain ne compte jamais deux fois).
2. Chaque appli garde **ses règles** (barème, anti-triche, saisons) et envoie
   ses gains **depuis son serveur uniquement**.
3. **Niveau Velito = somme**, courbe de niveaux unique ; niveau par appli
   visible dans chaque appli.
4. **Badges transversaux** sur le hub (ex. actif dans 3 applis).

## Applis concernées, par ordre de branchement

VEA (existant), Livres (V3), ARENA, Interactive, Cours (si ouvert à d'autres),
Venaball en dernier (serveur Symfony séparé : lien par API).

## À trancher au moment venu

1. XP brute ou normalisée entre applis (éviter qu'une appli écrase les autres).
2. Niveau global : cumul à vie, ou remis à zéro par saison comme VEA.
3. Visibilité pour les mineurs (public ou seulement pour soi).
4. Récompenses réelles ou non (si oui, anti-triche renforcé).

## Règle à appliquer dès maintenant

Toute nouvelle XP, dans n'importe quelle appli, se calcule **côté serveur** et
passe par **un journal** (comme VEA). Le branchement au hub sera alors simple.
