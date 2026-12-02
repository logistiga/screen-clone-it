# Vérification de l'enregistrement et récapitulatif international

## Résultat constaté en production
- Lecture directe limitée au document montré : `DEV-2026-0077` contient `devise_conversion=USD`, `taux_conversion=600.0000`, total TTC 1 000 000 FCFA.
- Resource Laravel : USD, 600 et 1 000 000 correctement renvoyés.
- PDF réel généré en lecture seule : encadré international, 1 666,67 $, taux 600, une page ; inspection visuelle réussie.
- Les trois tables disposent des colonnes. Aucun OT ou facture international encore enregistré au moment de la vérification.
- Archives internationale et badge contrôlées par lecture de toutes leurs entrées : valides.
- Aucun ancien document corrigé, aucun paiement ni document fictif enregistré en production.

## Changements livrés et déployés
- `DeviseConversionSummary` créé pour les récapitulatifs de création, édition, fiches et PDF : « Équivalent en USD/EUR » et « Taux utilisé » sous le TTC, jamais un deuxième total à payer.
- Composants financiers devis/OT/facture et leurs pages reliés à la devise existante.
- PDF React des trois documents : équivalent sous TTC, encadré conservé, espace supplémentaire réservé pour la pagination.
- Partial Blade `devise-recapitulatif` créé et inclus après TTC dans le modèle partagé.
- Lectures de documents individuels dotées d'une nouvelle clé de cache via `src/services/api/document-read.ts` ; devis rechargé à l'ouverture pour éviter les informations périmées dans les PDF.
- Brouillons de création devis/OT/facture : devise incluse dans la sauvegarde et restauration.
- Aucun titre/numéro de document transformé : le document montré est bien un devis ; une facture conserve son propre titre et numéro.
- Architecture documentée dans AGENTS.md, roadmap actualisée. Aucun fichier supprimé, aucune migration ni nouvelle infrastructure.

## Tests
- Vitest : 10 tests réussis (calculs, conservation des taux USD/EUR, lectures fraîches et absence d'effet sur les écritures/listes).
- PHPUnit : deux tests, 38 assertions réussies ; sauvegarde, relecture, modification et remise à null sur les trois modèles, SQLite temporaire dédiée, événements désactivés. Aucune base métier utilisée.
- Navigateur local : éditions USD/EUR, enregistrement simulé EUR 665 puis relecture sur les trois formulaires ; création avec restauration USD puis affichage EUR sur les trois formulaires.
- Auto-sauvegarde de brouillon vérifiée après passage EUR sur devis et OT ; restauration/affichage facture vérifiés, auto-sauvegarde facture non confirmée dans cet essai.
- Trois fiches affichent l'équivalent ; trois PDF navigateur téléchargés et inspectés : équivalent sous TTC lisible, encadré conservé.
- Neuf PDF serveur produits avec vues temporaires non déployées, FCFA/USD/EUR sur trois types ; équivalent présent uniquement pour USD/EUR, une page chacun. Devis USD et facture EUR inspectés visuellement.
- QA : aucun nouveau chevauchement dans les récapitulatifs ; le PDF OT conteneur présente déjà un cachet superposé aux conditions et le titre CONNAISSEMENT, éléments préexistants non modifiés dans ce périmètre.
- Compilation : build OK ; git diff --check réussi.

## Limites
- Absence de session utilisateur : parcours connecté contre API de production non testé. Les tests UI simulés et persistance réelle isolée sont complémentaires, pas un essai intégré de production.
- La capture initiale ne suffit pas à établir la cause de l'absence du bloc PDF ; enregistrement et PDF serveur réel sont corrects. Protection contre les lectures périmées ajoutée sans prétendre prouver cette cause.
## Déploiement du 02/12/2026
- Publication Lovable demandée puis nouvelle version effectivement récupérée et identifiée par ses fichiers ; installation sur `facturation.logistiga.pro` terminée.
- Sauvegarde `/home/logiwkuh/backup_currency_summary_20261202_134106.tgz` contrôlée avant remplacement.
- 441 fichiers vérifiés SHA-256 ; deux partials Blade installés (dépendance avant parent), cache de vues vidé. Aucun changement de migration, données métier, permissions ou infrastructure.
- Publicité Lovable retirée de l'index livré ; dépendances hors connexion incluses, révision index du service worker renouvelée et vérifiée. Règles Apache inchangées.
- Neuf PDF générés par les modèles désormais installés, sans enregistrement : FCFA/USD/EUR pour devis/OT/facture ; une page chacun, équivalent et taux présents uniquement si devise choisie.
- Devis réel `DEV-2026-0077` relu et PDF régénéré : USD 600, 1 000 000 FCFA, équivalent 1 666,67 $ sous TTC ; contrôle visuel réussi, ainsi que facture EUR fictive non enregistrée.
- Page de connexion HTTP 200 sur ordinateur et téléphone : bouton présent, aucun badge, débordement ni erreur JavaScript ; nouvelle version et révision de cache confirmées.
- Contrôle sécurité avant publication : aucun problème signalé par les contrôles disponibles ; certains non applicables sans backend Cloud. Analyse approfondie du code non exécutée.
- Limite inchangée : aucune session utilisateur disponible pour tester un nouvel enregistrement connecté en production ; aucune écriture métier faite pour les essais.