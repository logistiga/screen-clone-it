# Suppression de la marque visible — 2 décembre 2026

- Paramètre de publication : badge « Edit with Lovable » masqué.
- Production externe : suppression réelle du bloc badge, de ses styles et de son script dans l'index servi à toutes les pages ; index et version gzip remplacés.
- Service worker : révision de l'index précaché mise à jour et dépendance `workbox-202800e1.js` installée ; version gzip actualisée et anciennes variantes Brotli des fichiers modifiés retirées.
- Sauvegarde : `/home/logiwkuh/backup_sans_badge_20261202_1326.tgz`.
- Aucun composant métier, document, donnée historique ou backend modifié ; aucun refactoring métier.
- Vérification navigateur sur les deux sites : badge et lien promotionnel absents, texte visible sans mention Lovable, connexion disponible, aucune erreur JavaScript.
- Capture production inspectée : aucun badge dans le coin inférieur droit.
- Cache de l'index contrôlé : aucune copie du badge. Le parcours entièrement hors connexion n'a pas été validé.
- Les dépendances internes de développement et les clés de brouillons existantes restent intactes pour ne pas casser l'application ; elles ne sont pas des marques visibles.
- Fichiers du projet modifiés : `AGENTS.md`, `roadmap.md` ; rapport créé. Aucun fichier source métier supprimé.