# Paiements des documents exonérés — rapport de correction

## Résultat
Le problème signalé est confirmé sur le code courant et dans la fenêtre de paiement : pour un document exonéré de TVA/CSS, le reste enregistré de 1 000 000 FCFA était plafonné à 810 000 FCFA. Le TTC contient déjà les exonérations existantes.

La fenêtre utilise maintenant le reste enregistré et déduit uniquement une exonération nouvellement choisie. Les exonérations existantes sont conservées, ne demandent pas de nouveau motif et ne sont pas renvoyées au serveur lors d'un simple paiement. Cela évite également un recalcul inutile du document au paiement. Le serveur reste responsable de la validation finale.

## Fichiers
- Modifiés : `src/components/PaiementModal.tsx`, `src/components/shared/ExonerationTaxesSelector.tsx`, `AGENTS.md`, `roadmap.md`.
- Créés : `src/components/paiement/types.ts`, `payment-exoneration.ts`, `payment-exoneration.test.js`, `usePaiementModalData.ts`, `PaiementModeFields.tsx`, `index.ts` et ce rapport.
- Supprimés : aucun.
- Découpage limité à la fenêtre de paiement : logique et champs séparés, tous les fichiers concernés restent sous 300 lignes.

## Vérifications
- 20 tests Bun réussis, 93 assertions : neuf règles de paiement/exonération et onze régressions banque/trésorerie.
- Huit soumissions de paiement dans la fenêtre réelle avec appels de données simulés : OT et facture exonérés à 1 000 000 FCFA, sans TVA à 1 010 000 FCFA, sans CSS à 1 180 000 FCFA, solde partiel à 600 000 FCFA, ancien cas OT à 1 040 000 FCFA, nouvelle CSS et parcours téléphone.
- Montant maximum, bouton « Payer la totalité », refus du dépassement et données envoyées vérifiés. Aucun champ d'exonération renvoyé pour une exonération inchangée. Pour une nouvelle CSS, seule l'économie de 10 000 FCFA est déduite et la TVA déjà exonérée reste préservée.
- Captures ordinateur et téléphone inspectées : taxes déjà exonérées indiquées, aucun motif supplémentaire demandé, paiement intégral possible.
- Aucune erreur JavaScript d'exécution ; avertissements de références React et connexion WebSocket du banc de test déjà présents avant correction.
- Dernière vérification automatique : compilation OK ; `git diff --check` réussi.

## Infrastructure et limites
Aucune dépendance installée, aucune modification serveur, migration, donnée historique ou déploiement en production. Les appels de paiement ont été simulés : aucune somme réelle encaissée. L'absence de session propre à l'application empêche la vérification d'un paiement connecté réel et de sa relecture en production.