# Déploiement du paiement des documents exonérés — 6 décembre 2026

## Livraison
- Publication demandée pour `https://screen-clone-it.lovable.app`, puis version effectivement récupérée : entrée `assets/index-wUPpIq6F.js`, fenêtre `assets/PaiementModal-Bj7tTZAt.js`.
- Version installée sur `https://facturation.logistiga.pro` : 439 fichiers contrôlés par SHA-256 dans le dossier de préparation serveur puis dans le dossier de production.
- Fichiers récupérés depuis la liste officielle du service worker, dépendance Workbox incluse ; aucune compilation manuelle effectuée.
- Marquage de suivi injecté par l'hébergement exclu de l'index copié, badge promotionnel absent. Révision du précache de l'index renouvelée ; fichiers gzip cohérents et anciennes variantes Brotli des fichiers d'entrée retirées.
- Règles Apache `.htaccess` inchangées, anciens assets conservés pour les sessions ouvertes. Aucun fichier serveur métier, document ou paiement modifié ; aucune migration ni nouvelle dépendance de l'application.

## Sauvegarde
- Archive : `/home/logiwkuh/backup_payment_exemption_20261206_111254.tgz`.
- Version frontend précédente sauvegardée avant transfert ; backend et service MCP exclus car inchangés.
- Intégrité gzip de l'archive vérifiée avant et après installation.

## Vérifications
- Contrôles de sécurité de base : aucun problème signalé ; certains contrôles non applicables à ce projet, analyse approfondie non exécutée.
- Pages `/login`, `/ordres`, `/factures` : HTTP 200.
- Entrée, fenêtre de paiement, service worker et dépendance Workbox : HTTP 200 et sommes SHA-256 identiques aux fichiers préparés.
- Index servi : nouvelle entrée confirmée, aucun badge ni script promotionnel copié, nouvelle révision du précache confirmée.
- Navigateur réel sur ordinateur 1270 × 734 et téléphone 390 × 844 : connexion disponible, deux champs, badge absent, aucune erreur JavaScript d'exécution ; captures inspectées.
- Correction préalablement vérifiée : 20 tests réussis et huit soumissions de paiement simulées, sans encaissement réel.

## Fichiers du projet
- Modifié : `roadmap.md`.
- Créé : ce rapport.
- Supprimés : aucun. Aucune refactorisation supplémentaire.

## Limite
Le paiement connecté réel sur OT/facture et sa relecture restent non vérifiés : aucune session utilisateur de l'application disponible. Aucun paiement métier créé pour les tests et aucune ancienne donnée corrigée.