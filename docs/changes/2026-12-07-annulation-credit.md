# Correction des avoirs à l’annulation — 07/12/2026

## Résultat
- Une facture ou un OT sans encaissement est annulé sans avoir, sans numéro d’avoir et sans remboursement.
- Un avoir ne porte que sur le paiement enregistré, jamais sur la partie TTC non payée.
- Pour les factures, la case existante permet de différer la création de l’avoir ; pour les OT payés, l’avoir est créé à l’annulation.
- Les paiements historiques restent enregistrés ; l’annulation ne crée plus une sortie de caisse automatique en parallèle d’un avoir.
- Un remboursement consomme le crédit disponible, empêchant de rembourser puis de réutiliser le même avoir.
- Les écrans affichent le plafond envoyé par le serveur ; la confirmation d’annulation reprend le résultat réellement enregistré.

## Fichiers créés
- backend/app/Services/Annulation/AnnulationCredit.php
- backend/database/migrations/2026_12_07_000001_add_montant_encaisse_to_annulations.php
- backend/tests/Feature/AnnulationCreditTest.php
- src/components/annulations/annulation-credit.ts
- src/components/annulations/annulation-credit.test.ts
- Ce rapport.

## Fichiers modifiés
- backend/app/Services/AnnulationService.php
- backend/app/Services/Facture/FactureMaintenanceService.php
- backend/app/Http/Controllers/Api/{AnnulationController,AnnulationAvoirController,FactureController}.php
- backend/app/Models/Annulation.php
- backend/app/Http/Resources/AnnulationResource.php
- src/lib/api/annulations.ts
- src/components/{AnnulationModal,RemboursementAnnulationModal}.tsx
- src/pages/Annulations.tsx
- AGENTS.md et roadmap.md

## Refactorisation et infrastructure
- Règle centralisée et deux chemins d’annulation des factures réunis dans le service existant.
- Retrait des fonctions inutilisées qui reconstruisaient automatiquement des annulations/avoirs historiques.
- Migration additive : montant_encaisse nullable ; aucun remplissage rétroactif ; migration exécutée seule en production le 07/12/2026.
- Aucun fichier source supprimé, aucun changement de permissions, aucun nouveau service déployé.

## Vérifications et limites
- Dix tests dédiés sur une base SQLite temporaire exigée par TestCase::exigerBaseDeTest ; six tests de statuts existants et trois tests frontend réussis.
- Syntaxe de tous les fichiers PHP concernés valide ; compilation du frontend réussie.
- Interface simulée sur ordinateur et téléphone : aucun bouton d’avoir/remboursement pour un document impayé, avance de 200 000 FCFA plafonnée à 200 000 sur un TTC de 1 000 000, dépassement refusé, aucune erreur JavaScript.
- Aucune session utilisateur réelle disponible : annulation et remboursement connectés non vérifiés. Aucun document métier réel modifié.
- Les anciens avoirs ne sont pas réécrits. Les anciennes annulations sans montant encaissé figé ne permettent pas un nouvel avoir/remboursement automatique : la preuve d’encaissement doit être vérifiée séparément, sans reconstruction silencieuse.
- Déploiement effectué : migration additive avant installation des fichiers serveur et du frontend.
- L’environnement de test a installé les dépendances Laravel existantes avec une exception locale au blocage Composer des versions anciennes ; aucune politique ni dépendance de production modifiée.


## Mise en production
- Site : https://facturation.logistiga.pro ; publication également demandée et nouvelle version vérifiée sur https://screen-clone-it.lovable.app.
- Sauvegarde : /home/logiwkuh/backups/annulation_credit_20261207_083214/files.tgz (49 Mo, archive testée) ; annulations sauvegardées sur le serveur dans annulations.jsonl, empreinte SHA-256 vérifiée.
- Neuf fichiers PHP livrés et relus par SHA-256, 439 fichiers frontend contrôlés sur le serveur.
- Nouvelle entrée : /assets/index-Ci0C0xh8.js ; service worker et dépendance Workbox inclus, révision du cache HTML renouvelée.
- Règles Apache de production inchangées ; scripts injectés de la copie publiée exclus du HTML auto-hébergé.
- Migration 2026_12_07_000001 exécutée seule ; comparaison des 25 anciennes annulations avec leur sauvegarde identique, hors nouvelle colonne nullable.
- Connexion réelle sur ordinateur et téléphone : HTTP 200, nouvelle version confirmée, badge absent, aucune erreur JavaScript.
- Le transfert fichier par fichier a dépassé la limite d’attente ; finalisation par archive vérifiée, sans rejouer la migration ni modifier les documents.
- Les clients HTTP automatisés génériques reçoivent 403 du serveur ; le navigateur réel a confirmé HTTP 200 et le formulaire de connexion fonctionnel.
- Annulation et remboursement avec compte connecté restent non vérifiés, faute de session disponible ; aucun paiement ou annulation métier réalisé.
