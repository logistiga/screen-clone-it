# Vérification de l'enregistrement et récapitulatif international

## Résultat constaté en production
- Lecture directe limitée au document montré : `DEV-2026-0077` contient `devise_conversion=USD`, `taux_conversion=600.0000`, total TTC 1 000 000 FCFA.
- Resource Laravel : USD, 600 et 1 000 000 correctement renvoyés.
- PDF réel généré en lecture seule : encadré international, 1 666,67 $, taux 600, une page ; inspection visuelle réussie.
- Les trois tables disposent des colonnes. Aucun OT ou facture international encore enregistré au moment de la vérification.
- Archives internationale et badge contrôlées par lecture de toutes leurs entrées : valides.
- Aucun ancien document corrigé, aucun paiement ni document fictif enregistré en production.

## Changements livrés dans le code, non déployés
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
- Les nouveaux affichages et le nouveau modèle PDF ne sont pas encore envoyés en production.