# Relevé client — tableau unique

- Modifiés : `ExportReleveModal.tsx`, `ReleveClientPdf.tsx`, `AGENTS.md`, `roadmap.md`.
- Créés : `releve/releve-data.ts`, `releve/releve-html.ts`, `releve/releve.css`, `releve/releve-data.test.js`.
- Supprimés : aucun fichier ; anciens tableaux et génération HTML dupliquée retirés.
- Refactorisation ciblée : générateur commun, types explicites, fichiers de moins de 300 lignes.
- Présentation : tableau chronologique unique, référence du paiement et document associé si disponibles, totaux factures et règlements séparés, en-tête/pied de page compacts.
- Vérification : trois tests unitaires réussis, export navigateur sur fiche client simulée avec 6 factures et 5 paiements, PDF A4 d'une page, aucune cellule débordante ni erreur JavaScript ; compilation OK.
- Infrastructure et données : aucune modification du serveur, des règles comptables ou des données historiques.
- Limites : accès réel connecté non disponible, contrôle effectué avec données de test ; non déployé en production.
