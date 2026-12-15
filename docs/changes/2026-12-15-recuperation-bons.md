# Récupération des bons refusés

## Créés
- `RecupererBonButton.tsx` : confirmation individuelle, permission caisse.creer, gestion des erreurs, rafraîchissement des listes et statistiques.
- `GarageSubTable.tsx`, `GaragePrimesSubTable.tsx` : séparation des deux tableaux existants pour respecter la limite de taille.
- `CaisseRecuperationController.php` : action locale transactionnelle, journalisation, refus des doublons et des bons déjà décaissés, y compris paiements partiels.
- `CaisseRecuperationTest.php` : huit tests isolés, 33 assertions.

## Modifiés
- `GarageTable.tsx`, `PrimesTable.tsx`, `types.ts`, `caisse.api.ts`, `api_finance.php`, `AGENTS.md`, `roadmap.md`.
- Aucun fichier supprimé, aucune dépendance, migration ou modification d'infrastructure.

## Vérifications et limites
- Compilation sans erreur ; revue indépendante sans anomalie retenue.
- Navigateur simulé : annulation sans requête, erreur serveur conservant le dialogue, bon retiré des refusés et présent à décaisser ; aucune requête de paiement.
- Huit tests PHP réussis sur SQLite temporaire dédiée, application copiée dans /tmp : récupération ciblée, toutes sources, référence exacte, doublon, paiements complet/partiel, rollback si journalisation échoue.
- Aucun bon réel récupéré, aucune donnée historique corrigée automatiquement.
- Déployé le 15/12/2026 : archive `/home/logiwkuh/backups/recovery_bons_20261215_133623.tgz` vérifiée ; 512 fichiers interface et 2 fichiers serveur conformes SHA-256 ; règles Apache conservées, caches de routes/vues vidés, précache renouvelé.
- Version `/assets/index-7OFa4yEL.js` vérifiée sur facturation.logistiga.pro et screen-clone-it.lovable.app ; badge absent, connexion disponible à 1280 et 390 px sans erreur JavaScript.
- Huit tests serveur relancés avec succès ; parcours de récupération simulé également vérifié sur les fichiers servis en production.
- Route installée avec auth:sanctum, session.track, user.active, audit, déduplication et permission caisse.creer ; appel sans connexion rejeté HTTP 401.
- Aucune migration, aucune récupération réelle ; validation connectée réelle non effectuée faute de session utilisateur.
