# Session unique par compte

## Comportement
Une nouvelle connexion remplace les précédentes du même utilisateur, pour tous les rôles. Les anciens cookies sont rejetés sur les routes protégées ; les anciens jetons sont supprimés. Les comptes existants utilisant un ancien cookie sans liaison devront se reconnecter. Aucune donnée métier historique n’est corrigée. Les clés MCP restent séparées.

## Fichiers modifiés
- backend/app/Services/SessionManager.php : création atomique sous verrou utilisateur, révocation tracée, liaison cookie, contrôle du rafraîchissement obsolète et reconnaissance de la session actuelle.
- backend/app/Http/Controllers/Api/AuthController.php : rafraîchissement atomique, déconnexion du jeton lié au cookie ; commentaires raccourcis pour respecter 300 lignes.
- backend/app/Http/Middleware/SessionActivityTracker.php : rejet des cookies remplacés.
- backend/bootstrap/app.php et backend/routes/api.php : vérification après l’authentification sur les routes utilisateur, sans affecter le MCP.
- src/lib/api.ts et src/hooks/use-auth.tsx : fermeture de l’interface après un refus 401.
- AGENTS.md et roadmap.md : organisation et vérifications.

## Fichiers créés
- backend/app/Services/SessionDevice.php : analyse de l’appareil extraite à comportement identique.
- backend/tests/Feature/SingleSessionTest.php : neuf tests, base SQLite dédiée.
- src/hooks/use-auth-session.ts et use-auth-permissions.ts : extraction des comportements existants en fichiers courts.
- src/hooks/use-session-revocation.ts : fermeture et notification.
- src/services/api/session-revocation.ts et session-revocation.test.js : messages et tests.
- Ce rapport.

Aucun fichier supprimé, aucune migration ni nouvelle dépendance applicative.

## Vérifications
Neuf tests PHP / 35 assertions ; trois tests frontend ; simulation navigateur du rejet et du retour à la connexion sans erreur JavaScript ; typecheck réussi. La Banque a aussi été vérifiée en simulation : dates du jour, totaux sur 25 opérations et réinitialisation. La revue indépendante a identifié la perte de session cookie lors de la révocation des autres sessions : corrigée et testée.

## Production
Publication Lovable confirmée et serveur LogistiGA mis à jour le 15/12/2026. Sauvegarde `/home/logiwkuh/backups/session_unique_20261215_112319.tgz` contrôlée. 512 fichiers frontend et six fichiers PHP vérifiés par SHA-256 après installation ; règles Apache inchangées, révision du cache renouvelée. Les pages de connexion ordinateur/téléphone répondent 200, sans badge ni erreur JavaScript. La route utilisateur applique le contrôle de session après Sanctum, vérifié via la liste des routes serveur. L’ensemble du frontend inclut les corrections Banque déjà validées : totaux serveur, pagination et journée par défaut. Le nouveau fichier principal `index-CQGtyA9W.js` est confirmé sur les deux publications. La copie isolée utilisée pour les tests a été supprimée après les contrôles.

## Limites
Pas de test avec deux comptes/navigateurs réellement connectés à la production : les tests de session utilisent une copie isolée et aucune session métier n’a été utilisée ou modifiée pour vérifier.
