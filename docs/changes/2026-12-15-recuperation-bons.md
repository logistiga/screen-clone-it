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
- Aucun déploiement en production demandé pour cette modification ; validation connectée réelle non effectuée.
