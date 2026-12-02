# Déploiement production — 2 décembre 2026

## Livraison
- Tous les fichiers frontend publiés envoyés à `facturation.logistiga.pro` ; règles Apache de production conservées, anciens assets conservés pour les sessions ouvertes.
- 17 fichiers backend du changement international livrés : contrôleur de conversion, six validations, trois ressources, trois modèles, service de conversion OT, migration et deux vues PDF.
- Migration `2026_12_02_000001_add_devise_conversion_to_documents` exécutée seule : colonnes nullables sur devis, ordres_travail et factures. Aucun recalcul ni correction des anciennes données.
- Aucun fichier métier supprimé ; anciennes variantes Brotli des fichiers d'entrée retirées pour éviter une version périmée.
- Aucun refactoring ni nouvelle infrastructure ; caches Laravel de configuration, routes et vues vidés.

## Sauvegarde
- `/home/logiwkuh/backup_international_20261202_1319.tgz` : backend, assets et fichiers d'entrée précédents.

## Vérifications
- Quatre tests de conversion réussis : USD 600, EUR 665, absence de devise et taux enregistré.
- Syntaxe des 17 fichiers PHP contrôlée avant installation.
- 438 fichiers livrés vérifiés par SHA-256 ; fichiers PDF frontend et conversion également vérifiés via HTTP.
- Pages `/login`, `/devis`, `/ordres`, `/factures`, `/ordres/3069/pdf`, santé MCP et fichier conversion : HTTP 200.
- Navigateur réel sur la connexion : deux champs, aucune erreur JavaScript.
- Neuf PDF générés par Laravel/DomPDF sur le serveur avec documents fictifs uniquement en mémoire : devis, OT, facture, chacun en FCFA/USD/EUR.
- Extraction PDF : total 3 000 000 FCFA, équivalent 5 000,00 USD à 600, équivalent 4 511,28 EUR à 665 ; aucun encadré pour FCFA. Chaque PDF tient sur une page.
- Facture USD inspectée visuellement : encadré sous le récapitulatif, pas de chevauchement.
- Compilation de l'aperçu : build OK.

## Limites
- Aucun accès utilisateur de production disponible pour vérifier l'enregistrement et la relecture dans les formulaires réels.
- Aucun document, paiement ou conversion métier créé en production pendant ces contrôles.
- Les vérifications anciennes ouvertes dans roadmap.md restent bloquées par cette absence de session ; cette livraison ne prétend pas les avoir réalisées.