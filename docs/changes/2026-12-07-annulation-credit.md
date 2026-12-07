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
- Migration additive : montant_encaisse nullable ; aucun remplissage rétroactif, aucune migration exécutée en production.
- Aucun fichier source supprimé, aucun changement de permissions, aucun nouveau service déployé.

## Vérifications et limites
- Dix tests dédiés sur une base SQLite temporaire exigée par TestCase::exigerBaseDeTest ; six tests de statuts existants et trois tests frontend réussis.
- Syntaxe de tous les fichiers PHP concernés valide ; compilation du frontend réussie.
- Interface simulée sur ordinateur et téléphone : aucun bouton d’avoir/remboursement pour un document impayé, avance de 200 000 FCFA plafonnée à 200 000 sur un TTC de 1 000 000, dépassement refusé, aucune erreur JavaScript.
- Aucune session utilisateur réelle disponible : annulation et remboursement connectés non vérifiés. Aucun document métier réel modifié.
- Les anciens avoirs ne sont pas réécrits. Les anciennes annulations sans montant encaissé figé ne permettent pas un nouvel avoir/remboursement automatique : la preuve d’encaissement doit être vérifiée séparément, sans reconstruction silencieuse.
- Déploiement encore nécessaire, avec migration additive avant les fichiers qui utilisent le nouveau champ.
- L’environnement de test a installé les dépendances Laravel existantes avec une exception locale au blocage Composer des versions anciennes ; aucune politique ni dépendance de production modifiée.
