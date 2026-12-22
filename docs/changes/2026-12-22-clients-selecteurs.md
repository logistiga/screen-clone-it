# Liste complète des clients

## Règle
Lorsqu’on choisit ou change un client, tous les clients renvoyés par le serveur doivent être disponibles, même s’ils sont sur une autre page. La recherche ne doit pas être limitée à la première page.

## Cause confirmée dans le code
Les sélecteurs demandaient 500 ou 1 000 clients, mais ne lisaient qu’une réponse. Le contrôleur limite chaque réponse à 500 clients. `ClientCombobox` recherche uniquement dans la liste reçue.

## Lieux contrôlés par lecture du code
- Création et modification OT : corrigées avec `useAllClients`.
- Création et modification factures : corrigées avec `useAllClients`.
- Création et modification devis : corrigées via `useDocumentPageData`, partagé par `DevisPageShell`.
- Notes de débit : relâche, divers, détention, réparation et ouverture de port ; création et modification corrigées via leurs formulaires dédiés ou communs.
- Paiements globaux OT et factures : sélecteurs clients corrigés ; aucun calcul ni paiement modifié.
- Reporting et son export : sélecteur corrigé ; aucun calcul financier modifié.
- Export de relevé (`ExportModal`) : utilisait déjà toutes les pages ; conserve ce comportement.
- Liste Clients : pagination progressive et recherche serveur déjà présentes ; inchangée.
- Recherche globale : recherche serveur et cinq résultats de prévisualisation par type, pas un sélecteur exhaustif ; inchangée.
- Préchargement de navigation : première page volontairement chargée pour accélérer la navigation ; inchangé.
- API Clients : pagination serveur conservée ; aucune modification serveur.
- Services hors-ligne et file de synchronisation : aucun appel des formulaires aux clients hors-ligne trouvé ; non concernés par ce parcours. Aucune tâche de fond ni fonction de base de données n’assemble la liste de sélection des formulaires contrôlés.

## Fichiers
Créés : `src/services/api/client-options.ts`, son test et ce rapport.
Modifiés : `use-all-clients`, `useDocumentPageData`, les pages OT/factures/notes et Reporting, les deux fenêtres de paiement global, les formulaires commun et Divers des notes, `roadmap.md`.
Supprimés : aucun.
Réorganisation : chargement HTTP dans le service API, composition dans le hook existant.
Infrastructure : livraison de l’interface sur le serveur de production ; aucune modification du serveur applicatif ni de la base de données.

## Vérifications
- Deux tests Bun réussis : collecte des trois pages clients et régression pagination caisse.
- Navigateur local : 501 clients sur deux pages simulées, recherche SOMIVAB, résultat unique, sélection du client 501, aucune écriture ni erreur JavaScript.
- Compilation automatique : réussie après les modifications de code.
- Les autres écrans ont été contrôlés par lecture, pas par des parcours navigateur distincts.

## Limites et risques
Pas de modification de données ni d’enregistrement d’un OT réel testé : aucune session utilisateur réelle disponible. Toutes les pages sont chargées avant utilisation ; une liste volumineuse nécessite davantage de lectures, partagées par le cache commun. Les permissions, paramètres et documents historiques restent inchangés.

## Déploiement du 22/12/2026
- Production : `https://facturation.logistiga.pro`, fichier principal `index-CztfPKhw.js`.
- Sauvegarde : `/home/logiwkuh/backups/clients_20261222_115624.tgz`, validée avant installation.
- 513 fichiers contrôlés par SHA-256 après installation ; `.htaccess` conservé à l’identique, anciens fichiers hachés conservés pour les sessions ouvertes.
- HTML sans badge promotionnel ; révision du précache renouvelée et dépendance Workbox incluse. HTML et `sw.js` reçus dans le navigateur identiques aux fichiers livrés.
- Deux tests API relancés avec succès, compilation de production et contrôle de types réussis.
- Version réellement servie : recherche SOMIVAB et sélection du client 501 après deux pages simulées réussies, aucune écriture ni erreur JavaScript.
- Connexion réelle disponible en HTTP 200 sur ordinateur (1280 px) et téléphone (390 px), sans erreur JavaScript.
- Les réponses métier du parcours OT sont simulées ; aucun compte réel utilisé, aucun OT enregistré. Les autres formulaires n’ont pas été exercés séparément.