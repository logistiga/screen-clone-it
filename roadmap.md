# Correction description des notes de débit

## Désignation dans le PDF des notes de débit
- [x] Intégrer le logo LOGISTIGA directement dans le PDF ; fixer les marges A4, les retours à la ligne et éviter les coupures des totaux/signatures ; masquer dates et tarif journalier inutiles pour Divers.
- [x] Déployer le 15/12/2026 après sauvegarde vérifiée : 512 fichiers interface et 7 fichiers serveur contrôlés par SHA-256 ; règles Apache conservées, cache renouvelé, badge absent, connexion ordinateur/téléphone contrôlée.
- [x] Prévoir une colonne Désignation explicite pour tous les types, avec retour à la ligne et référence séparée pour Divers ; aucune donnée historique modifiée.
- [x] Générer deux PDF (Divers et Détention) avec des lignes de démonstration : désignation complète, accents, référence et montant vérifiés ; une page chacun, inspection visuelle sans chevauchement ni texte coupé.
- [x] Générer le PDF réel NDV-2026-0003 en production en lecture seule : désignation actuellement enregistrée « xxxxxxwwwww », référence 00 et logo intégrés ; une page A4 inspectée sans texte coupé. Téléchargement par un compte connecté réel non testé, faute de session.

## Paiement des documents déjà exonérés
- [x] Confirmer la double déduction dans la fenêtre de paiement : document exonéré de 1 000 000 FCFA plafonné à 810 000 FCFA.
- [x] Déduire uniquement les nouvelles exonérations, ne pas redemander de motif ni réappliquer les exonérations existantes ; conserver les contrôles serveur et les anciennes données.
- [x] Vérifier les régressions : 20 tests réussis, huit paiements simulés soumis avec succès sur ordinateur/téléphone, plafonds et données envoyées vérifiés ; aucune erreur d'exécution, compilation OK.
- [x] Déployer le 06/12/2026 : sauvegarde contrôlée, 439 fichiers vérifiés par SHA-256, règles Apache conservées, badge absent, cache renouvelé ; nouvelle fenêtre de paiement servie, connexion ordinateur/téléphone sans erreur d'exécution.
- [ ] Vérifier un paiement connecté réel sur OT/facture : session de l'application indisponible ; aucun paiement métier effectué.

## Enregistrement et affichage international
- [x] Placer « Équivalent en USD/EUR » et « Taux utilisé » sous le Total TTC dans les PDF ; garder l'encadré explicatif et les titres/numéros existants.
- [x] Vérifier la sauvegarde serveur : DEV-2026-0077 enregistré en USD à 600, resource et PDF réel conformes ; tests de sauvegarde/relecture des trois modèles sur SQLite dédiée (38 assertions), sans toucher aux anciennes données.
- [x] Afficher l'équivalent USD/EUR dans les récapitulatifs de création, modification et fiches des trois documents ; restaurer également la devise des brouillons.
- [x] Tester dix règles frontend, les six formulaires en simulation, trois fiches et trois PDF navigateur ; neuf PDF serveur générés avec modèles temporaires, archives de sauvegarde valides.
- [x] Déployer les nouveaux récapitulatifs le 02/12/2026 : sauvegarde contrôlée, 441 fichiers vérifiés, règles Apache conservées, badge absent et cache renouvelé ; neuf PDF serveur et devis réel USD conformes, connexion ordinateur/téléphone sans erreur.
- [ ] Vérifier les écritures UI contre l'API réelle : aucune session utilisateur disponible ; simulation UI et tests de persistance isolés effectués séparément, aucune écriture métier réelle.

## Suppression du badge en production
- [x] Masquer le badge dans les paramètres de publication.
- [x] Retirer le badge, son style et son script de la copie serveur ; renouveler la révision du cache après sauvegarde et installer la dépendance du service worker.
- [x] Vérifier l'absence du badge sur le site de production et la version publiée : connexion disponible, aucune erreur JavaScript, HTML en cache sans badge.

## Actualisation des totaux de caisse
- [x] Identifier les clés d’actualisation incohérentes entre les écrans de caisse et les opérations de paiement.
- [x] Rafraîchir les soldes après les opérations financières réussies et charger toutes les pages des totaux mensuels, sans modifier les anciennes données.
- [x] Tests de régression et parcours simulé entrée/sortie vérifiés ; aucune erreur JavaScript, compilation OK.
- [ ] Vérification des opérations réelles : session de production indisponible ; aucun paiement réel effectué ; frontend déployé le 15/12/2026.

## Date d’arrivée des conteneurs
- [x] Ajouter une colonne affichant la date et l’heure de première présence dans l’application, depuis `created_at`, sans modifier les données.
- [x] Vérifier l’affichage simulé sur ordinateur et téléphone ; date absente affichée « — », compilation OK.
- [x] Déployer la colonne en production avec sauvegarde ; index et fichier conteneurs vérifiés par SHA-256, HTTP 200.

- [x] Afficher les désignations des frais sur la fiche et le PDF, sans modifier les données.
- [x] Vérifier le rendu simulé sur ordinateur et téléphone ; compilation sans erreur.
- [ ] Vérifier une note réelle et son PDF : session de production et environnement PHP indisponibles ici.

## Filtres catégorie OT et factures
- [x] Corriger la transmission et l'application des catégories, sans modifier les données.
- [x] Tester les trois catégories et le retour à la première page : six parcours navigateur simulés, quatre tests PHP réussis.
- [x] Déployer les filtres OT et factures en production avec sauvegarde ; fichiers vérifiés, site et nouveaux assets HTTP 200.
- [ ] Vérifier les filtres sur les données réelles : session utilisateur de production indisponible ; écran de connexion vérifié sans erreur.
## Clés MCP dans Assistant IA
- [x] Onglet « Clés MCP » : créer (affichée une fois), lister, révoquer ; serveur MCP accepte ces clés.
- [x] En production (sauvegardes faites, table créée, MCP redémarré, clé inconnue refusée, clé existante OK).

## Déploiement devises internationales
- [x] Tester les équivalents USD 600 / EUR 665 FCFA et la conservation du taux enregistré : 4 tests réussis.
- [x] Sauvegarder puis envoyer les fichiers frontend et backend en production ; migration additive exécutée seule, sans modifier les anciens documents.
- [x] Vérifier 438 fichiers par SHA-256, les pages et MCP en HTTP 200 ; neuf PDF FCFA/USD/EUR générés sans enregistrement, montants extraits vérifiés et facture USD inspectée visuellement.
- [ ] Vérifier l'enregistrement puis la relecture d'un document international dans une session réelle : accès utilisateur de production indisponible ; aucun document métier créé pour les tests.

## Relevé client en tableau unique
- [x] Regrouper tous les documents et paiements dans un tableau chronologique, avec références, totaux distincts et présentation compacte.
- [x] Trois tests réussis ; téléchargement depuis la fiche client simulée, tableau unique de 11 lignes, PDF sur une page et aucune erreur JavaScript.

## Avoirs lors des nouvelles annulations
- [x] Bloquer les avoirs sans paiement et plafonner le crédit au montant encaissé sur factures et OT, y compris les chemins secondaires.
- [x] Garder l'historique des paiements sans remboursement automatique lorsqu'un avoir est créé ; synchroniser l'interface.
- [x] Tester les règles : dix tests dédiés sur SQLite isolée, six régressions de statuts et trois tests frontend ; interface simulée ordinateur/téléphone, compilation OK ; aucune donnée historique modifiée.
- [ ] Vérifier une annulation via un compte connecté réel : session indisponible ; aucune annulation métier effectuée.
- [x] Déployer le 07/12/2026 : archive de sauvegarde validée, neuf fichiers serveur et 439 fichiers frontend vérifiés SHA-256, migration additive seule ; 25 anciennes annulations inchangées, règles Apache conservées, connexion ordinateur/téléphone HTTP 200 sans badge ni erreur JavaScript.

## Session unique et mise en production
- [x] Vérifier les connexions par cookie et par jeton, indépendantes du MCP.
- [x] Remplacer les sessions précédentes sous verrou utilisateur et tracer les fermetures.
- [x] Tester deux connexions, refus des anciennes sessions cookie/jeton, rafraîchissement et rollback : 9 tests PHP (35 assertions), 3 tests frontend ; retour à la connexion vérifié en navigateur simulé, compilation contrôlée.
- [x] Publier et déployer le 15/12/2026 : 512 fichiers frontend et 6 fichiers serveur identiques par SHA-256, sauvegarde contrôlée, règles Apache inchangées, cache renouvelé ; connexion réelle ordinateur/téléphone HTTP 200 sans badge ni erreur JavaScript.
- [ ] Vérifier deux connexions utilisateur réelles en production : aucune session utilisateur disponible ; scénarios testés sur une base isolée et interface simulée.

## Récupération des bons refusés
- [x] Ajouter une récupération individuelle confirmée, sans paiement, sur toutes les sources.
- [x] Vérifier le parcours simulé : annulation sans requête, refus serveur, retour à décaisser sans paiement ; huit tests PHP / 33 assertions sur base temporaire dédiée ; compilation OK, revue sans anomalie.
- [x] Déployer le 15/12/2026 : sauvegarde recovery_bons_20261215_133623.tgz vérifiée ; 512 fichiers interface et 2 fichiers serveur contrôlés SHA-256 ; règles Apache conservées, cache renouvelé. Publication Lovable confirmée, connexion ordinateur/téléphone et bouton en simulation sur la version production vérifiés ; action sans connexion HTTP 401.
- [ ] Vérifier une récupération réelle avec un compte connecté : aucune session utilisateur disponible ; aucun bon réel modifié.

## Liste complète des clients dans les formulaires
- [x] Charger toutes les pages dans les sélecteurs OT et les formulaires partageant le même défaut, sans modifier les données.
- [x] Tester la recherche et la sélection d’un client situé après la première page : deux tests API réussis, parcours OT avec 501 clients sur deux pages réussi en simulation, aucune écriture.
- [x] Déployer le 22/12/2026 sur facturation.logistiga.pro : sauvegarde clients_20261222_115624.tgz validée, 513 fichiers contrôlés SHA-256, règles Apache conservées, HTML et cache public identiques aux fichiers livrés ; recherche et sélection simulées sur la version production, connexion ordinateur/téléphone vérifiée sans erreur JavaScript.
- [ ] Vérifier la modification d’un OT avec un compte connecté réel : session utilisateur indisponible ; aucun document réel modifié pendant les contrôles.

## Recherche et identification des achats Garage en caisse
- [x] Rechercher les références et bénéficiaires, et conserver les filtres de caisse.
- [x] Ajouter le numéro de bon aux prochaines descriptions Garage (paiement complet et avance), sans modifier les anciennes écritures.
- [x] Huit tests PHP réussis ; quatre fichiers déployés après sauvegarde contrôlée, références 10840/10841 retrouvées ; anciennes lignes et solde inchangés. Affichage local/production vérifié avec session simulée.
