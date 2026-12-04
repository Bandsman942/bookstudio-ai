# Variables Vercel et recette de première publication — BookStudio AI by DTSC

**Périmètre et état actualisé 5 novembre 2026 :** BookStudio v0.21.0-alpha en production au moment de préparer la v0.22, et aucune installation ClamAV isolée opérationnelle. Projet Vercel `bookstudio-ai`, équipe `bandsmans-projects`, dépôt `Bandsman942/bookstudio-ai`, branche `main`, root `apps/web`, Node 22.x. L'application est **distincte** de DTSC Platform ; jamais de chaîne de connexion ou de cookie partagé.

## Variables nécessaires dans Vercel / Production

| Nom exact | Obligatoire | Type | Source et usage |
|---|---|---|---|
| `DATABASE_URL` | Oui | Secret | Connection **poolée** Neon / projet `bookstudio-ai-dtsc` / branche `production` / DB `bookstudio`. Ne jamais utiliser l'URL DTSC Platform. |
| `DIRECT_URL` | Oui pour Prisma CLI et migration | Secret | URL **directe** Neon du **même** projet / même branche ; jamais partagée dans le client ou le dépôt. |
| `APP_ORIGIN` | Oui | Texte | URL HTTPS canonique, p. ex. `https://<domaine-definitif>`, sans slash final. Ne pas inventer le domaine avant déploiement. |
| `BOOKSTUDIO_PUBLIC_SIGNUP` | Oui | Texte | `false` (déjà configurée sur le projet Vercel). |
| `AI_PROVIDER_ENABLED` | Oui | Texte | `false` jusqu'au lot IA + quotas/confidentialité (déjà configurée). |

**Ne pas fournir à Vercel :** les trois `BOOKSTUDIO_BOOTSTRAP_*` (script ponctuel uniquement sur une machine sûre). `NODE_ENV` est géré par Vercel.

## Variables futures, à ajouter lorsque le lot correspondant est livré

| Nom | Condition d'activation |
|---|---|
| `OBJECT_STORE_ENDPOINT` | Implémentation stockage objet sécurisé |
| `OBJECT_STORE_BUCKET` | Idem |
| `OBJECT_STORE_ACCESS_KEY_ID` | Idem, secret |
| `OBJECT_STORE_SECRET_ACCESS_KEY` | Idem, secret |
| `DTSC_API_BASE_URL` | Contrat serveur-à-serveur DTSC publié, versionné et approuvé |
| `DTSC_OIDC_ISSUER` | SSO OIDC validé, aucune réutilisation de cookies DTSC |

Les deux dernières ne doivent pas être remplies simplement avec l'URL publique DTSC : elles attendent une véritable intégration contractuelle. Aucun jeton OpenRouter/IA n'est nécessaire lorsque `AI_PROVIDER_ENABLED=false`.

## Variables Supabase et antivirus (état progressif)

- Les sources privées DOCX sont stockées dans **Supabase Storage**. La configuration actuelle doit être vérifiée sans exposer de secret ni de lien signé ; le Vercel Blob anciennement envisagé (#46) a été abandonné.
- `BOOKSTUDIO_SOURCE_SCAN_QUEUE_ENABLED` : **OFF** (variable absente en production à la dernière vérification), ne pas activer avant worker ClamAV réellement hébergé et vérifié.
- `BOOKSTUDIO_SCAN_WORKER_ENABLED` : **OFF** (variable absente), ne jamais ajouter de secrets M2M avant une infrastructure isolée validée et des tests EICAR réels.
- `BOOKSTUDIO_REQUIRE_SCANNED_SOURCES` : `false`, à conserver jusqu'à promotion immuable, quarantaine et migration des documents antérieurs.
- Les clés de service Supabase, secrets Neon et jetons M2M ne doivent jamais apparaître dans GitHub, dans les requêtes navigateur ni dans les journaux.

## Obligation documentaire avant chaque livraison

La [porte documentaire](RELEASE-DOCUMENTATION-GATE.md) est bloquante : mise à jour du guide utilisateur, API, design/architecture, exploitation, QA E2E, notes/changelog et backlog **sur la PR de la version**. `pnpm release:check` refuse une version >= v0.22 dont les références essentielles sont absentes. La CI et l'E2E du propriétaire doivent viser le code final documenté. Ne déverrouiller Vercel que pour le commit `main` fusionné et explicitement autorisé.

## Provisionnement du propriétaire (une seule fois)

Après migration sur la base cible, utiliser `pnpm --filter @bookstudio/database bootstrap:owner` en fournissant **uniquement dans l'environnement privé d'exécution** : `DATABASE_URL`, `BOOKSTUDIO_BOOTSTRAP_EMAIL`, `BOOKSTUDIO_BOOTSTRAP_NAME`, `BOOKSTUDIO_BOOTSTRAP_PASSWORD` (>=16 caractères). Ne jamais enregistrer ces valeurs dans GitHub, le chat, les captures d'écran ou les variables persistantes de Vercel.

## Procédure de publication

1. CI de toutes les PR P0 verte et validation E2E manuelle dans `docs/qa/E2E-AUTH-RELEASE.md`.
2. Planifier la migration Neon production et tester sa compatibilité sur une copie.
3. Contrôler les variables (existence et cibles, jamais leurs valeurs).
4. Fusionner la version validée dans `main` ; lever le verrou `commandForIgnoringBuildStep` seulement après autorisation finale.
5. Vérifier les logs, cookies, origine, ACL et une sauvegarde/restauration ; n'attribuer le domaine public qu'après la recette de publication.

**Ne pas considérer un build CI ou une première page Vercel comme une preuve que l'application est utilisable en production.**

## Lot v0.23.0-alpha — propriétés et statut

- **Aucune variable nouvelle** ; aucun changement à `DATABASE_URL`, `DIRECT_URL` ni aux secrets Supabase.
- **Aucune migration Prisma nouvelle** ; seules `books.book_type`, `books.language` et `books.status` existantes sont concernées.
- Requiert documentation `docs/releases/v0.23.0.md`, guide et API, CI finale, E2E propriétaire et snapshot Neon avant production.
- Conserver les flags antivirus OFF tant que ClamAV dédié n'est pas installé et validé.

## Candidate v0.24.0-alpha — pagination bibliothèque

- Aucun changement de variables d'environnement, pas de nouvelle migration Prisma.
- L'API liste les livres par pages via Neon. Contrôler latences des requêtes `GET /api/v1/books` et montées en charge (24/100 livres/page), accès cross-tenant et comportement en réseau faible.
- Le moteur de recherche sur titre emploie `contains` sur PostgreSQL. **L'indexation trigramme n'est pas revendiquée** ; mesurer avant ajout d'extension/index et migration dédiée.
- Sauvegarder la base Neon avant fusion, vérifier main-only, Preview OFF, santé/version, runtime et journal réel **après** READY. ClamAV non installé et flags OFF.

## Candidate v0.26.0-alpha — progression des ouvrages

Aucune migration SQL ni variable Vercel pour ce lot. `GET /api/v1/books/{bookId}/progress` consulte des lignes de révision existantes et ne renvoie que des agrégats et identifiants autorisés ; surveiller la latence et les erreurs de lecture sous charge. En cas de panne des statistiques, la vue d'ensemble doit rester ouverte. Documentation et CI avant fusion, snapshot Neon puis publication main-only, Preview OFF, health/version et journal réel après READY. ClamAV demeure hors service.

## Candidate v0.27.0-alpha — copies d'éditions

Aucune migration Prisma ni variable Vercel : tables Book/Edition/Manuscript/Chapter/DocumentRevision et AuditEvent existantes. Vérifier transaction PostgreSQL Serializable, conflit P2034/P2002 et temps d'exécution de l'API de copie. Capacité synchronisée volontairement bornée à 500 chapitres actifs / 20 MiB ; les livres plus volumineux requièrent une future file worker sans altération des sources. Aucun nouveau mode ClamAV. Après documentation complète/CI/E2E propriétaire, snapshot Neon et production exclusivement depuis `main` ; ne pas publier une branche feature ni Preview.

## Candidate v0.28.0-alpha — correctif UI et comparaison

Pas de migration SQL ni variable Vercel. La comparaison utilise les tables d'éditions, chapitres et dernières révisions existantes ; mesurez les latences de `GET /api/v1/books/{id}/editions/compare` et surveillez 422 pour les grandes éditions. La route renvoie seulement les changements de métadonnées/empreintes **sans** le texte ou le hash. Le correctif menu utilise un portail DOM côté client : vérifier la stabilité de l'overlay dans Chrome mobile/desktop, faible réseau, la fermeture et le focus. Livraison uniquement après la porte documentaire et E2E BON ; snapshot Neon puis main prod Vercel, Preview OFF, journal réel après READY. Scanner ClamAV non installé.

## Candidate v0.29.0-alpha — restaurer un snapshot vers une édition nouvelle

Aucune variable ni migration Prisma additionnelle ; accès aux tables déjà en production (`book_snapshots`, `document_revisions`, `chapters`, `editions`, `manuscripts`, `audit_events`). Préflight du contenu enregistré jusqu’à **500 chapitres / 20 MiB** et transaction Serializable jusqu’à 20 s : surveiller les dépassements de temps, 409 et 422, contention des éditions, et latence des sauvegardes (le PATCH verrouille désormais la ligne du livre avant de vérifier l’édition active). Si un fork échoue, la transaction s’annule entièrement. Ne jamais purger les anciennes éditions comme procédure de rollback. Le déploiement reste **main-only**, Preview OFF, documentation intégrée dans la PR et CI/E2E validés avant snapshot Neon et levée temporaire du verrou Vercel. Après READY, vérifier les API privées et la création de nouvelle édition sur environnement autorisé. ClamAV non installé, flags scan OFF, aucune fausse attestation.

## Candidate v0.30.0-alpha — historique et restauration de révision de chapitre

Aucune migration Prisma ni variable Vercel nouvelle. Les tables `document_revisions`, `chapters`, `editions`, `users` et `audit_events` existantes sont utilisées. La liste des révisions est paginée par séquence décroissante, 20/50 lignes maximum, sans charger de prose ; seul l'aperçu d'une révision explicitement ouverte renvoie son texte. La restauration de chapitre verrouille la ligne livre puis vérifie l'édition courante et la séquence avant d'ajouter une révision, dans une transaction `Serializable`. Superviser 401/403/404/409/422 et les latences de restauration sous réseau faible. Aucun ancien texte n'est effacé ; le statut repasse à DRAFT. Snapshots Neon et possibilité de rollback applicatif sans purger les données. Publication uniquement après documentation, CI, E2E propriétaire, snapshot Neon et merge `main`. Builds Vercel verrouillés, Preview OFF. ClamAV serveur dédié toujours non installé et flags OFF.

## Candidate v0.31.0-alpha — comparaison de deux révisions sans perte

Aucune migration, variable, worker supplémentaire ni appel réseau IA. Nouvelle API GET privée `/api/v1/books/{bookId}/chapters/{chapterId}/revisions/compare?from=N&to=M` sur les **textes enregistrés**, contrôle RBAC membre et édition courante, cache `private,no-store`. Borne stricte 250 000 caractères UTF-16 et 12 000 unités lexicales par texte, 4 millions de cellules du calcul LCS (environ 8 MiB de matrice Uint16, plus segments). Les longues parties communes sont éliminées avant la matrice. La requête retourne 422 **sans troncature** si le budget est dépassé ; ne pas contourner ce garde-fou en Vercel. Surveiller p95 latence comparateur, codes 422/503, CPU/mémoire et absence de prose dans les logs ; l'API renvoie volontairement des segments de texte au membre authentifié qui les a demandés, **jamais** à des tiers ou à une IA. CI complète, E2E propriétaire, snapshot Neon pré-fusion, Vercel main-only Preview OFF. ClamAV OFF.

## Candidate v0.32.0-alpha — duplication d'ouvrage sans copies de sources

Aucune migration Prisma, secret, bucket, worker ou variable Vercel nouvelle. Nouvelle API privée POST de duplication du livre : lecture des chapitres actifs à leur `revisionSeq` exacte, transaction Serializable, verrou SELECT FOR UPDATE appliqué au livre autorisé par membership OWNER/EDITOR. Nouveau Book DRAFT, Edition 1, Manuscript et DocumentRevision 0. **Ne jamais copier** les objets Supabase, sources, jobs/attestations ClamAV, snapshots, commentaires ni permissions. UUID `operationId` dans le journal permet un replay 200 fiable. Max 500 chapitres et 20 MiB JSON+texte, 20 secondes transaction ; 409 si conflit, 422 sans troncature. Contrôles p95 et anomalies 5xx ; aucune prose dans l'audit ou les logs. Documentation, unit tests, HTTP E2E multi-tenant et `release:check` doivent passer dans la PR ; E2E utilisateur explicitement BON avant snapshot Neon et fusion main. Vercel production seulement, Preview OFF, ClamAV OFF.

## Candidate v0.33.0-alpha — copie sûre d'un chapitre actif

Nouvelle route POST privée `/api/v1/books/{bookId}/chapters/{chapterId}/duplicate`, sans migration, variable, worker ni nouveau bucket. Member OWNER/EDITOR, Origin anti-CSRF, confirmation, `operationId` UUID idempotent stocké dans l'audit du chapitre source, préconditions d'édition courante, séquence et `updatedAt` ; `FOR UPDATE` sur le livre et transaction `Serializable` avec rollback total en cas de conflit. Copie uniquement du dernier contenu sauvegardé du chapitre, nouveau chapitre/revision 0 **à la fin**, statut DRAFT. Ne **jamais** copier les sources, commentaires, imports, scans, attestations, snapshots ou permissions. Limites 500 chapitres et 20 MiB JSON+texte, max 15s transaction ; surveiller codes 409/422/503 et latence p95 sans journaliser de prose. Tests CI `chapter-copy:check`, HTTP E2E multi-tenant, doc gate, typecheck/build. E2E propriétaire avant snapshot Neon production, merge main et Vercel prod-only Preview OFF ; health/version et journal postprod. ClamAV dédié non installé, OFF.

## Candidate v0.34.0-alpha — copie de chapitre entre deux ouvrages du même workspace

GET privé `/api/v1/books/{bookId}/chapter-copy-targets` : seul le membre OWNER/EDITOR du workspace source peut découvrir ses ouvrages **modifiables**, limite 50 réponses, `hasMore` et recherche titre (sans prose). POST privé `/api/v1/books/{bookId}/chapters/{chapterId}/copy-to-book` : transaction `Serializable` verrouillant les **deux lignes livres dans l'ordre UUID** pour éviter les interblocages, révalidation des deux éditions, de la séquence de révision et des dates. Destination DRAFT, source intacte, une unique révision n°0 de nouveau chapitre, aucun commentaire, source/import/scan Supabase, snapshot ni ACL recopié. Idempotence `operationId` enregistrée sans prose et retour 200 au retry. Bornes 500 chapitres cible et 20 MiB JSON+texte source, rollback 409/422. Aucune migration/variable supplémentaire. Surveiller p95, 409/422/503 et absence de prose dans les journaux. Contrôle CI `chapter-targets:check` + `chapter-copy:check`, E2E PostgreSQL multi-tenant, doc gate, typecheck/build, puis propriétaire E2E BON et snapshot Neon prod AVANT merge main. Vercel production-only Preview OFF, health/version et journal réel ; ClamAV OFF.

## Candidate v0.35.0-alpha — fusion éditoriale non destructive de chapitres

Nouvelle API POST `/api/v1/books/{bookId}/chapters/{chapterId}/merge`, sans migration ni variable nouvelle. La route valide membership OWNER/EDITOR, Origin, deux chapitres distincts et actifs de la dernière édition ; verrou `SELECT ... FOR UPDATE OF b`, transaction `Serializable`, révision/updatedAt des deux sources optimistes. Crée un **troisième** chapitre ID neuf en fin de sommaire avec une révision 0 de blocs JSON A puis B, statut livre remis DRAFT. Original, snapshots, commentaires, sources Supabase/imports/scan conservés sans héritage. `operationId` UUID et hash des paramètres dans l'audit (aucune prose) pour replay 200 fiable ; 409 collision/concurrence, 422 si >500 chapitres ou document réuni >2 MiB/complexité. Aucun contenu tronqué, pas d'IA. Timeout transaction 20 secondes ; mesurer conflits et temps p95, ne pas journaliser le manuscrit. CI `chapter-merge:check`, E2E HTTP PostgreSQL, release:check, types/build/UI/perf avant E2E propriétaire. Snapshot Neon prod AVANT merge, Vercel production main uniquement Preview OFF, health/version et journal postprod. Scanner ClamAV isolé non installé et OFF.

## Candidate v0.36.0-alpha — recherche/remplacement local, aucune nouvelle route

L'outil de recherche/remplacement apparaît dans le Studio, pas dans une route backend : pas de migration, pas de variable, pas de RAG/IA ni de journal des termes recherchés. Le navigateur interroge **uniquement le document ProseMirror en mémoire**. Les opérations de remplacement s'effectuent par une transaction candidate, refus si total >500, chaîne de substitution >1000 caractères ou document >2 MiB/20 000 nœuds, puis un unique dispatch si validé. Le mécanisme autosave existant persiste la nouvelle révision via `PATCH /api/v1/books/{bookId}/chapters/{chapterId}` et le contrôle `baseRevision`. Le toast local n'est pas une confirmation du serveur. Un conflit de révision, un état offline, erreur ou récupération bloquent une nouvelle action de substitution jusqu'à résolution. Interdire tout envoi des recherches ou manuscrits aux logs, analytics ou API externe. QA finale : `chapter-find:check` (Unicode, littéral, marques, limite 2 MiB et Undo), typecheck, E2E HTTP, `release:check`, UI/perf/build. Documentation obligatoire AVANT Vercel. E2E propriétaire v0.36 BON puis snapshot Neon prod pré-merge, Vercel production `main` uniquement, Preview OFF et journal postprod. ClamAV OFF.

## Candidate v0.37.0-alpha — recherche ciblée et menu mobile (#179, #180)

API existante `GET /api/v1/search` : prise en charge de `bookId` privé facultatif et pagination `offset` multiple de 30 (≤30000), LIMIT 31 pour signaler `hasMore` sans tronquer silencieusement, tri déterministe et `Cache-Control: private,no-store`. Recherche ILIKE paramétrée avec wildcards échappées, accès membership sur `books` avant lecture de textes, édition actuelle/chapter révision courante uniquement. La page /search?bookId=... vérifie aussi le titre avant SSR. Pas de migration, nouveau secret, index vectoriel ni worker ; surveiller latence p95 SQL et le nombre de 400/401/404/503, ne pas loguer texte ou requêtes privées.

UI : `WorkspaceShell` partage le sidebar existant dans Bibliothèque, Archives, Recherche et fiche de livre, mais expose un hamburger **☰ en haut à gauche** sous 900px et un drawer off-canvas à défilement indépendant. `StudioEditor` améliore son hamburger, navigation et avertissements de brouillons. Tester 320/375/390/768/1150/1440px, long sommaire, z-index des menus contextuels (portal 2000 > drawer 1211), FR/EN, clair/sombre, safe-area iOS et clavier. Vérifier que le sommaire et le panneau de navigation restent accessibles au téléphone sans perte des données. Sécurité RBAC et API inchangées pour la navigation.

CI `search-paging:check`, `mobile-workspace:check` (contract statique seulement), E2E HTTP PostgreSQL privé 35 chapitres (30+5), `release:check`, UI/perf, Prisma, types/build. **Documentation prépublication obligatoire** avant toute fusion et Vercel, puis propriétaire `E2E v0.37.0-alpha BON`, snapshot Neon production **avant** squash main, Vercel main-only Preview OFF, health/version/logs et journal postproduction après livraison. ClamAV reste OFF/non installé.

## Candidate v0.38.0-alpha — navigation des sections du chapitre courant

Le composant `ChapterSectionOutline` s'appuie sur `extractChapterSectionOutline` dans le navigateur pour **lire seulement** les nœuds de titres H1/H2/H3 du document ProseMirror actif, y compris le brouillon. Aucun endpoint, requête réseau, migration, variable d'environnement, stockage, index ou ressource ClamAV supplémentaire. Navigation par une transaction de **sélection seule** (`docChanged=false`) après revérification de l'ancre, sans sauvegarde, sans logs de prose, sans changement des révisions. Les deux onglets Chapitres/Sections sont dans l'unique sidebar du Studio, accessible via hamburger jusqu'à 900px, avec filtre et signalement au-delà de 300 titres. Les actions contextuelles ⋯ de chapitres restent uniquement dans l'onglet Chapitres ; navigation vers d'autres chapitres soumise à la protection des brouillons.

Gate CI : `pnpm section-outline:check`, `pnpm test`, `pnpm release:check`, `pnpm ui:check`, `pnpm perf:check`, E2E HTTP PostgreSQL existant, worker, types/build. **Recette visuelle propriétaire indispensable** sur Chrome mobile, Safari iOS si disponible, 320/375/768/900/1440px, lecture seule, dark/light, mode concentration et >300 titres. Après `E2E v0.38.0-alpha BON` seulement : snapshot Neon production avant fusion main, Vercel production main-only Preview OFF, sonde READY/health/version/logs, journal postproduction documents-only. ClamAV isolé toujours OFF.

## Candidate v0.39.0-alpha — correctif du Studio Android et repères locaux (#185)

Le correctif ferme un conflit de cascade CSS ayant laissé la sidebar Manuscrit de 248 px dans le flex à ≤760 px ; le centre se retrouve au premier plan sur 320–900 px, avec navigation gauche en volet fixe et bouton direct étincelles pour le volet droit « Intelligence éditoriale » jusqu'à 1150 px. La navigation, les commentaires existants, les brouillons et le sommaire H1–H3 de v0.38 restent disponibles. Les indicateurs locaux (mots/paragraphes/titres/paragraphes longs >180 mots) lisent exclusivement le document en mémoire et ne sont pas une analyse IA. Aucun endpoint, migration Prisma, secret, variable, scan ou worker nouveau ; ClamAV OFF.

Avant fusion : `pnpm editorial-structure:check`, `pnpm mobile-workspace:check`, `pnpm section-outline:check`, `pnpm release:check`, `pnpm test`, `pnpm ui:check`, `pnpm perf:check`, E2E HTTP privé, typecheck/build et **recette physique Android** à 320/360/375/390/768/900 px avec focus, clavier, redimensionnement et lecture seule. **Attendre `E2E v0.39.0-alpha BON` explicite** sur dernier SHA CI vert, créer snapshot Neon `production` AVANT fusion main, puis Vercel production main-only Preview OFF avec `/api/health`, `/api/version`, logs et journal après READY. Un test CSS statique ne valide pas à lui seul la capture du téléphone.

## Production vérifiée v0.39.0-alpha — 9 novembre 2026

Après E2E propriétaire BON, CI #270 SUCCESS et snapshot Neon production `snap-calm-truth-bfjb7ftc` **avant merge**, PR #186 fusionnée sur main `626a718ad2f0`, déploiement Vercel `dpl_F21fTNTpn77U9FoHSBTNPJfeGkmg` READY, `GET /api/health` 200 DB ready et `GET /api/version` 200 v0.39.0-alpha. Aucun cluster d'erreurs runtime dans la fenêtre sondée, Preview OFF, `commandForIgnoringBuildStep=exit 0` restauré. Aucune migration ni nouveau secret/worker ; ClamAV OFF. Journal réel `docs/deployments/2026-11-09-v0.39.0-alpha.md`.

## Candidate v0.40.0-alpha — sommaire global en lecture seule (#189)

Nouvelle route privée `GET /api/v1/books/{bookId}/chapters/{chapterId}/outline`, 60 titres H1–H3 **sauvegardés** au maximum par page, filtre littéral et offset bornés, compteur exact, `Cache-Control: private,no-store`. Le serveur revérifie la session et l'appartenance livre/workspace/édition courante, puis lit le JSON **d'un seul chapitre actif**. La réponse ne contient pas les paragraphes ; ne pas journaliser les titres, filtres ni URL privées. Surveiller p95 latence, volume de requêtes par chapitre, 400/401/404/503 et charge Prisma. Aucune migration, variable, worker, IA ni flag ClamAV. Un navigateur qui garde un lien ancien doit recevoir un avertissement de révision, pas un saut incertain.

**Avant fusion/production** : `pnpm release:check`, `pnpm book-outline:check`, `pnpm section-outline:check`, `pnpm test`, `pnpm ui:check`, `pnpm perf:check`, E2E HTTP PostgreSQL multi-tenant, Prisma, typecheck/build au **dernier SHA**, puis E2E propriétaire réel sur téléphone. Ne fusionner qu'après **`E2E v0.40.0-alpha BON`** ; prendre un snapshot Neon production protégé AVANT fusion, Vercel depuis `main` seulement, Preview OFF ; vérifier READY/health/version et journal rédigé après observation. ClamAV dédié OFF.

## Candidate v0.41.0-alpha — parties persistantes, migration PostgreSQL (#192)

Le schéma introduit `manuscript_parts` et `chapters.part_id` **nullable** avec FK `(part_id, manuscript_id)` de même édition ; la migration `20261109170000_manuscript_parts` est strictement additive. Aucun contenu, source, révision, position ou snapshot existant n'est réécrit. Les parties sont conservées lors de la copie d'édition ou de livre, mais le snapshot historique v1 n'en contient pas : ne pas prétendre à une restauration fidèle de ces métadonnées depuis les anciennes versions. Aucun nouveau secret, fournisseur IA ou paramètre ClamAV.

**Avant toute production**, sur la PR candidate et le SHA final : `pnpm release:check`, `pnpm book-parts:check`, `pnpm book-outline:check`, `pnpm test`, `pnpm ui:check`, `pnpm perf:check`, `pnpm db:generate`, `pnpm db:deploy` **sur PostgreSQL isolé CI**, E2E HTTP multi-tenant, typecheck/build. La présence de la migration dans CI ne permet pas son exécution anticipée en production. Tester manuellement Android Chrome 320/360/375/390 et tablette 768/900 : hamburger, sommaire, Studio, clavier, focus, clair/sombre, 13+ chapitres, compte VIEWER, réseau lent.

**Après validation propriétaire explicite `E2E v0.41.0-alpha BON` et CI verte seulement** : effectuer un snapshot Neon **de la branche de production** avant la fusion, enregistrer son ID, fusionner sur `main` et laisser le pipeline Vercel production uniquement `prisma migrate deploy → pnpm build` appliquer la migration. Pas de Preview ni de `--prod` depuis une branche. Si le verrou d'ignoreCommand bloque le déploiement attendu, ne débloquer que le SHA exact de `main` suivant le protocole validé, puis restaurer `exit 0` et Preview OFF. Vérifier READY, `/api/health` 200 `database:ready`, `/api/version` 200 version 0.41.0-alpha, erreurs runtime et opérations des parties dans un livre de test non sensible ; journal postproduction ensuite. En cas d'échec, conserver les données et le snapshot ; rollback applicatif de la version, **ne pas supprimer `part_id` ou `manuscript_parts` manuellement** sans plan approuvé de migration de retour. ClamAV demeure OFF.

**Résultat observé le 9 novembre 2026 :** E2E BON, CI #280 SUCCESS, snapshot Neon `snap-lively-pond-bf59cpah` avant PR #193 fusionnée (`205522a`), déploiement contrôlé du commit `main` `dpl_CPQGJe6P3FNvit3RiQYpqohEUxvJ` READY. Santé et version HTTP 200 (`database:ready`, `0.41.0-alpha`), aucun cluster d'erreurs runtime dans l'heure interrogée. `commandForIgnoringBuildStep=exit 0` et Preview OFF restaurés ; aucune publication de branche feature. ClamAV OFF. [Journal réel](../deployments/2026-11-09-v0.41.0-alpha.md).

## Candidate v0.42.0-alpha — déplacement groupé et Studio à trois scrolls (#195, #196)

**Aucun changement de schéma** : la nouvelle route privée `PATCH /api/v1/books/{bookId}/parts/{partId}/move` réordonne uniquement les champs `chapters.position` dans une transaction sérialisable. Un jeton `expectedOrderToken` recalculé sous verrou protège les mouvements concurrents et `expectedEditionId` exclut les éditions historiques. Les deux `UPDATE` SQL paramétrés garent les lignes dans des slots temporaires libres puis réutilisent exactement les slots actifs initiaux ; tous les chapitres retirés conservent leurs positions, aucun `DocumentRevision` ni objet Supabase n'est touché. Surveiller codes 400/401/403/404/409/422/503 et volume de permutations, sans journaliser les titres ou la prose. Aucun secret, migration, variable, worker ou scan nouveau.

Le Studio utilise désormais `position:fixed;inset:0;height:100dvh` afin d'éviter le scroll du document et son espace vide. Tester très concrètement Windows Chrome à 1366×768, zoom 125/150/200%, navigateur Android 320/360/375/390, tablette 768/900, clavier virtuel et safe areas. Vérifier les trois défilements indépendants (navigation gauche, éditeur central, intelligence droite), les tiroirs exclusifs et l'état vide H1–H3 avec lien au sommaire global qui protège les brouillons. Les contrats statiques CSS ne remplacent pas cette recette physique.

**Gate** : release/doc complète dans PR avant CI ; `pnpm release:check`, `pnpm book-parts:check`, `pnpm studio-navigation:check`, `pnpm test`, `pnpm ui:check`, `pnpm perf:check`, PostgreSQL HTTP E2E, Prisma, typecheck/build au SHA final. Attendre **`E2E v0.42.0-alpha BON` propriétaire** avant tout snapshot/fusion. Après validation : snapshot Neon de la branche production **avant** merge, fusion `main`, déploiement Vercel exclusivement de ce SHA `main`, Preview OFF, santé/version/runtime et journal réel. Conserver `commandForIgnoringBuildStep=exit 0` durant la recette. **ClamAV OFF.**
## Candidate v0.43.0-alpha — snapshots v2 et exports hiérarchiques

- **Sans migration SQL ni nouveau secret** : les manifests de snapshot v2 résident dans le JSON existant `book_snapshots.revision_manifest`; les anciens manifests v1 continuent de fonctionner et ne sont jamais modifiés.
- Avant toute fusion : `pnpm release:check`, `pnpm snapshot-fork:check`, `pnpm test:export`, API E2E PostgreSQL, types et build sur le SHA exact ; E2E propriétaire explicite **`v0.43.0-alpha BON`**. Au besoin, exécuter les cas du guide de recette avec 2 parties, chapitres Unicode, DOCX/PDF/Markdown, nouvelle édition et réexport historique.
- **Risque de rollback** : v0.42 ne comprend pas les manifests v2 nouvellement créés. Un retour au code ancien peut temporairement rendre ces seules versions inaccessibles. Ne supprimer aucun snapshot, aucune révision ou partie pour corriger ce symptôme : restaurer une application compatible avec v2. Snapshot Neon de production **avant** fusion main.
- Surveillance : refus `SNAPSHOT_CORRUPT` 409, limites d'export 413/PDF 25 MiB, échecs de nouvelle édition, temps de réponse sur 500 chapitres ; aucune journalisation des titres/paragraphes de manuscrits ou d'URL de fichiers privés.
- Déploiement inchangé : verrou `commandForIgnoringBuildStep=exit 0`, Preview OFF ; après E2E BON seulement, sauvegarde Neon, squash vers `main`, déverrouillage temporaire contrôlé, Vercel production main-only, health/version 200 et `database=ready`, recherche d'erreurs, puis verrou restauré et journal réel après READY. **ClamAV OFF** sans serveur dédié.

## Production vérifiée v0.43.0-alpha — 1er décembre 2026

E2E propriétaire BON, CI #292 SUCCESS au SHA `2f697b69e13fdf61573f1f0ce095f4fc70f69778`, snapshot Neon `snap-silent-tooth-bfc5hmep` avant fusion, PR #200 fusionnée sur `main` `4e69592a3da93c371a7ae0d94fac96819dd7923d`, Vercel `dpl_GyW88mRDHkqf5dqBHLzSbqNDiVjT` READY, health/version HTTP 200, base ready. Verrou `exit 0` et Preview OFF demandés et mise à jour acceptée. ClamAV OFF. [Journal](../deployments/2026-12-01T14-25-33Z_v0.43.0.md).

## Candidate v0.44.0-alpha — tableaux éditoriaux

Aucune migration ni nouveau secret. La validation des chapitres accepte désormais des nœuds table/tableRow/tableCell/tableHeader au niveau racine ; les limites 2 MiB/20000 nœuds et ACL restent en vigueur. 100 lignes, 20 colonnes, 1000 slots par tableau et 4000 par chapitre. Préflight PDF 422 EXPORT_TABLE_LAYOUT_UNSUPPORTED si cellule trop étroite ou groupe rowspan indivisible trop grand. Ne pas loguer la prose, les titres ou URL. Le rollback vers v0.43 ne sait pas lire les tables : conserver snapshots et révisions, interdire toute édition par l'ancien lecteur et restaurer une version compatible avant réouverture. E2E réel Word/PDF/mobile et CI au SHA final, snapshot Neon avant fusion, production main-only, Preview OFF, contrôles health/version et journal. ClamAV reste OFF.

## Production vérifiée v0.44.0-alpha

E2E propriétaire BON ; CI #305 SUCCESS (144 Node, 37 Python) au SHA `7761d4df2c9cb0de9574e30187d7ca412c712fa5` ; snapshot Neon `snap-square-bird-bfru25c7` avant fusion ; PR #204 main `e6648f9a1563518ab4eb0bf15c07ac5cadf249a8` ; Vercel `dpl_5oDKKn39kbJA363RHnJEXXMqsFzU` READY ; health/version HTTP 200, DB ready. Verrou `exit 0`/Preview OFF réappliqué. Aucun secret ou migration supplémentaire ; ClamAV OFF.

## Candidate v0.45.0-alpha — typographie de paragraphes

Attributs JSON bornés textAlign, firstLineIndent, lineSpacing ; null conserve les défauts. Seuls les paragraphes/titres racine acceptent des valeurs non nulles. Refus 400 DOCUMENT_TYPOGRAPHY_INVALID, sans écrasement de révision. Pas de migration, variable ou secret. DOCX natif, PDF espacement calculé, Markdown HTML. Ancien client peut supprimer les attributs inconnus ; ne pas autoriser l'édition pendant rollback vers v0.44. Sauvegarde Neon préalable et CI dernier SHA, E2E propriétaire BON, Vercel production main-only et verrou/Preview OFF, santé/version/runtime et journal. ClamAV OFF.

## Production vérifiée v0.45.0-alpha

E2E propriétaire BON ; CI #314 SUCCESS (150 Node, 37 Python) au SHA `a1f65a5470704b9d47c29093c744236f675c24a1` ; snapshot Neon `snap-tiny-glade-bfhhq9bc` avant fusion ; PR #205 main `aa053a072e6bea2108687689fbe123865fb8e600` ; Vercel `dpl_4R4sh5tviUZaztyB7oAqE5XKhdR3` READY ; health/version HTTP 200, DB ready. Verrou `exit 0`/Preview OFF réappliqué. Aucun secret ou migration supplémentaire ; ClamAV OFF.

## Candidate v0.46.0-alpha — marques scientifiques

Pas de migration ni nouveau secret. Les marques JSON éditoriales sont bornées et validées ; erreur DOCUMENT_SCIENTIFIC_MARK_INVALID (400). PDF refuse les blocs surdimensionnés et groupes de cellules non paginables sans export partiel. Ancien lecteur incompatible avec les nouvelles marques ; interdire écriture sur version ancienne, conserver les révisions et rétablir un lecteur compatible. CI finale, E2E propriétaire, sauvegarde Neon, main-only, Preview OFF, contrôle health/version/runtime et journal requis. ClamAV OFF.

## Couverture mathématique PDF

La CI #325 a révélé un glyphe absent des sous-ensembles WOFF. Le fallback Noto Sans Math complet (SIL OFL 1.1) est préparé **au build/test/dev uniquement**, depuis `google/fonts` au commit `dbd1ab6e65dc59bcda3ca8de9fd372f58f98e0af`, blob Git `7e505c9bad286732f4d6daf0165e6b6cbbe57079` (1 015 396 octets). Le script vérifie taille et empreinte Git avant toute écriture atomique ; cache vérifié et aucun téléchargement au runtime. Le fichier TTF et sa licence sont inclus dans le tracing Next pour les API d'export. Les 15 symboles du ruban sont vérifiés par FontKit dans les quatre styles ; refus explicite des autres glyphes non couverts, sans remplacement silencieux. Le build nécessite l'accès à raw.githubusercontent.com en absence de cache valide ; aucune donnée de manuscrit n'est transmise.

## Production vérifiée v0.46.0-alpha

E2E propriétaire BON ; CI #326 SUCCESS (157 Node, 37 Python) au SHA `0f393549d4c8a25526fd7acba0c8db720b26a246` ; snapshot Neon `snap-fragrant-moon-bfxqb9g3` avant fusion ; PR #207 main `ab3ad18464f7474e7fb6e8512cfd4c3d697a7289` ; Vercel `dpl_ZNaU2foro388rBTapDNXiSBvD7nL` READY ; health/version HTTP 200, DB ready. Verrou `exit 0`/Preview OFF réappliqué. Aucun secret ou migration supplémentaire ; ClamAV OFF.

## Candidate v0.47.0-alpha — notes éditoriales

Pas de migration ni secret. Nœud JSON editorialNote inline, attrs kind note/citation et body de 1 à 2000 caractères sans contrôles ; 200 par chapitre, uniquement dans paragraphe racine. Erreurs 400 DOCUMENT_NOTE_INVALID/DOCUMENT_NOTE_LIMIT. Le numéro est dérivé, non persisté. Les anciens clients ne reconnaissent pas le nœud : bloquer toute écriture en rollback et conserver les révisions ; ne pas réenregistrer avec ancien lecteur. Word notes natives ; PDF/Markdown fin de chapitre. Préserver les ACL sur aperçu des révisions et éditions. CI SHA final et E2E propriétaire BON avant snapshot Neon, fusion et Vercel main-only, verrou/Preview OFF, health/version et journal. ClamAV OFF.

## Candidate v0.48.0-alpha — notes structurées (#212)
Sans nouvelle route, migration, dépendance, secret, worker ou variable. Le contrat partagé de validation accepte les emplacements inline documentés, sous les bornes JSON et tables existantes. Surveiller 400 DOCUMENT_NOTE_INVALID/LIMIT, 409 de sauvegarde, erreurs d'export et latences p95 sur manuscrits/tableaux longs ; ne jamais consigner le corps des notes. Ancien lecteur v0.47 peut refuser les nouvelles positions : en rollback bloquer l'écriture des manuscrits concernés, conserver les révisions/snapshots et restaurer uniquement via procédure approuvée. CI au SHA final, recette propriétaire BON, snapshot Neon puis fusion main, production Git-only, Preview OFF, contrôles health/version et journal postproduction. IA externe et ClamAV OFF.

Complément #214 v0.48 : refonte UI du ruban sans changement serveur, variable, migration ni dépendance. Surveiller erreurs d'interaction et sauvegarde, mobile et thèmes. Relancer CI complète après intégration, vérifier la recette visuelle avant E2E BON ; verrou Vercel inchangé.

## Candidate v0.49.0-alpha — taille des caractères (#216)
Aucune migration, dépendance, variable, route, secret ou fonte nouvelle. Validation sur le JSON existant ; surveiller 400 DOCUMENT_SCIENTIFIC_MARK_INVALID, 409 d'autosave, erreurs export et p95 PDF sur longs paragraphes en grande taille. Le PDF de lecture augmente l'espace vertical par ligne pour les tailles mixtes ; ne pas certifier visuellement la pagination sans recette. Ancien lecteur v0.48 ne reconnaît pas editorialFontSize : interdire l'édition des manuscrits concernés lors du rollback et conserver les révisions. Aucun export public ou envoi IA ; ClamAV OFF. CI complète et documentation au SHA final, E2E BON, snapshot Neon avant fusion, Vercel Git main uniquement, Preview OFF, sondes et journal.

## #218 — aperçu chapitre et saut de page
Nouvelle route GET privée PDF A4 avec révision explicite, aucun stockage de fichier, cache no-store, URL blob révocable côté navigateur ; le PDF utilise le moteur existant et son plafond de taille. Ne jamais exposer l'aperçu publiquement. Surveiller latence/erreurs 409,413,422,503 et consommation CPU. Limite 200 sauts root par chapitre, ancien code incompatible avec pageBreak : interdire l'édition des chapitres concernés en rollback. Preview Vercel OFF ; aucune migration ni nouvelle dépendance. Recette navigateur requise, notamment lecteur PDF mobile.

## Candidate v0.50 — familles de polices
Aucune migration, variable, nouvelle dépendance ou route. CSS Fontsource locale, fichiers WOFF Noto supplémentaires provenant de la dépendance existante et tracés par le glob existant. Fallback Unicode par famille/style/grapheme ; surveiller EXPORT_FONT_UNAVAILABLE, EXPORT_UNSUPPORTED_GLYPHS et latence PDF. Ancien code v0.49 ne reconnaît pas editorialFontFamily : interdire l'édition concernée en rollback. CI au SHA final, recette BON, snapshot Neon, main-only, Preview OFF, contrôles health/version. ClamAV et IA externe OFF.

## Candidate v0.51 — typographie tableaux
Aucune migration, route, dépendance, variable ou secret. Le moteur PDF mesure les hauteurs avant placement des groupes de lignes ; surveiller EXPORT_TABLE_LAYOUT_UNSUPPORTED et latence PDF sur grands tableaux. Ne pas éditer avec v0.50 ou antérieure les révisions contenant des tailles/familles dans les cellules. Conserver sauvegardes et snapshots. Gate CI au SHA final, recette propriétaire BON, snapshot Neon, main-only, Preview OFF, sondes et journal. ClamAV et IA externe OFF.

## Candidate v0.52 — pagination des tableaux
Aucune migration, variable, dépendance ni route. Préflight de hauteur avant tracé de chaque tableau ; surveillance de EXPORT_TABLE_LAYOUT_UNSUPPORTED et latence des PDF longs. La répétition est un changement de projection, sans nouvelles marques ni schéma : rollback ne nécessite pas de transformation des révisions. Conserver le snapshot Neon avant fusion et la publication main-only Preview OFF. CI finale, E2E BON, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.53 — styles académiques
Aucune migration, nouvelle dépendance, route, variable ou secret. Surveiller DOCUMENT_TYPOGRAPHY_INVALID et erreurs export. L'ancien client peut ignorer ou supprimer l'attribut editorialStyle lors d'une édition : interdire l'édition des révisions concernées en rollback, conserver les snapshots. CI finale au SHA, E2E BON, snapshot Neon, main-only Preview OFF, sondes et journal. IA externe/ClamAV OFF.

## Candidate v0.54 — légendes de tableaux
Aucune migration, nouvelle dépendance, route, variable ou secret. La projection de numérotation est pure, calculée d'après la révision figée. Surveiller DOCUMENT_TYPOGRAPHY_INVALID et erreurs export. En rollback vers v0.53 ou antérieur, ne pas éditer les documents portant tableCaption : ancienne validation peut rejeter le rôle. Conserver les snapshots. CI au SHA final, E2E BON, snapshot Neon, main-only Preview OFF, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.55 — répertoire des tableaux
Aucune migration, dépendance, route, variable ou secret. Contrôler les exports longs et l'éventuelle augmentation du nombre de pages des livres légendés ; aperçu de chapitre sans répertoire. La liste est une projection, rollback vers v0.54 compatible au niveau des données (pas de nouvel attribut), mais l'ancien export ne contient pas la liste. CI au SHA final, E2E BON, snapshot Neon, main-only Preview OFF, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.56 — équations textuelles
Aucune migration, dépendance, route, variable ou secret. Suffixes calculés à la lecture de la révision figée. Surveiller DOCUMENT_TYPOGRAPHY_INVALID, rendu Unicode et exports scientifiques. En rollback vers v0.55 ou antérieur, ne pas éditer les documents portant equation : ancienne validation peut rejeter le rôle. Préserver snapshots. CI au SHA final, E2E BON, snapshot Neon, main-only Preview OFF, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.57 — contrôle éditorial des snapshots
Aucune migration, dépendance ou variable. Nouvelle valeur format=preflight sur la route d'export existante, lecture seule et réponse JSON privée sans cache. Vérification des droits et empreintes avant diagnostic, plafonds existants (500 chapitres, 8 Mio de texte, validation par chapitre). Surveiller erreurs 409/413/503 et temps de réponse sur gros snapshots. Aucun rendu PDF ni transmission externe. Rollback v0.56 compatible côté données, format preflight indisponible. CI au SHA final, E2E BON, snapshot Neon, production main-only Preview OFF, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.58 — prévol du PDF de lecture
Aucune migration, dépendance ou variable. GET export?format=pdf-preflight réutilise l'export et son contrôle d'accès, ne conserve pas les octets générés. Limites synchrones spécifiques 100 chapitres, 1 Mio texte, 4 Mio JSON, plus les limites du moteur. Ce sont des plafonds d'admission, pas une garantie de durée ; surveiller temps, mémoire, 413, 422 et 503, tests de charge complémentaires nécessaires avant ouverture publique. Ne pas lancer en arrière-plan automatiquement. Rollback v0.57 compatible données, format indisponible. CI au SHA final, E2E BON, snapshot Neon, main-only Preview OFF, sondes et journal. ClamAV/IA externe OFF.

## Candidate v0.59 — registre éditorial des illustrations
Migration additive Neon `20261203193000_editorial_media_metadata` : trois champs nullable et compteur default 0 sur source_security_records. Aucun backfill de manuscrit, aucune modification Supabase ou nouvelle variable. Sauvegarde Neon avant fusion, vérifier migration CI puis production, health/version, audit sans texte et erreurs 409/423/503. Rollback applicatif v0.58 conserve les colonnes : ne pas éditer/reconfirmer les sources pendant rollback, car l'ancienne confirmation ne réinitialise pas les métadonnées. Pas de suppression des colonnes. Registre lecture seule pour REVIEWER/VIEWER ; OWNER/EDITOR métadonnées uniquement. Aucune nouvelle URL signée, aucun accès aux octets via media. ClamAV/IA OFF ; insertion et export média interdits jusqu'à promotion immuable, vérification réelle et contrat snapshots.

## Complément UI v0.59 (#249)
Sept onglets Word-like ; les routes existantes de fichiers, média, snapshots, prévols et exports sont appelées explicitement depuis le Studio. Les appels ne sont pas lancés au montage du ruban. Pas de migration/variable supplémentaire. Contrôler les régressions de brouillons, permissions, navigation, erreurs source et téléchargement ; revue navigateur 320px, 390px et desktop. Le retour vers la v0.58 retire ces accès intégrés, sans modifier le contenu de révision ; appliquer également les limites de rollback de la migration média. CI finale au nouveau SHA requise.

## Candidate v0.60.0-alpha — recherche par occurrence (#250)
Aucune nouvelle migration, variable ni dépendance. Surveiller latence, mémoire, 422/503 de la route privée GET /api/v1/books/{bookId}/search ; plafond 500 chapitres et 20 Mio avant transfert, pages de 30. Ne jamais journaliser requêtes ou extraits. CI finale, E2E BON, snapshot Neon, fusion main. Autorisation Vercel temporaire limitée au SHA fusionné, Preview OFF ; confirmer le démarrage du build avant verrou exit 0 puis vérifier READY, health/version et journal. ClamAV et IA restent OFF.

## Candidate v0.61 — titres DOCX revus (#252)
Aucune nouvelle migration, dépendance ou variable. Surveiller les 422 DOCX_BLOCKS_INVALID ; ne jamais journaliser le contenu revu. ClamAV et IA OFF, procédure de publication ciblée main et snapshot préalable inchangée. Vérifier READY et les sondes après fusion autorisée.

## Candidate v0.62 — formatage direct DOCX (#254)
Aucune migration, dépendance ou variable. Surveiller les erreurs de limites et de validation sans journaliser le texte. Déploiement main-only avec snapshot préalable et autorisation propriétaire, ClamAV/IA OFF. Vérifier READY et sondes après fusion.

## Candidate v0.63 — mise en page Word (#257)
Aucune migration, dépendance ou variable. Contrôler erreurs de validation sans journaliser le manuscrit. ClamAV/IA OFF ; procédure de livraison main-only avec snapshot préalable et validation propriétaire inchangée. Vérifier READY et sondes après fusion.

## Candidate v0.64 — listes DOCX (#259)
Aucune migration, dépendance ou variable. Vérifier les erreurs de limites/validation sans journaliser le contenu des ouvrages ; numbering.xml 2 Mio. ClamAV/IA OFF. Snapshot préalable, fusion main-only après E2E BON, Vercel READY et sondes.

## Candidate v0.65 — exports natifs (#261)
Aucune migration, dépendance ou variable. Surveiller les échecs EXPORT_LIST_STRUCTURE_UNSUPPORTED et EXPORT_LIST_DEPTH_UNSUPPORTED sans journaliser le manuscrit. IA/ClamAV OFF. Snapshot, fusion main-only après E2E BON, READY et sondes.

## Production v0.65 et candidate unique v0.66 (#263)
La publication v0.65 est vérifiée : PR #262, main 346497da, CI #425 et #426 SUCCESS, snapshot préalable snap-noisy-cell-bfpnrwop, Vercel dpl_2gNZ65FppQPxdUNkKgqKBWga5wvT READY, alias et sondes HTTP 200/DB ready. Voir le journal daté 2026-12-04-v0.65.0-alpha. Les mises à jour du verrou exit 0 et Preview OFF ont été acquittées ; SSO conservée.

Candidate v0.66 : Sans changement de route, migration, variable ou dépendance applicative. jsdom 26.1.0 de développement et double métadonnées CI uniquement ; ne jamais précharger ce double en production ni réutiliser ses identifiants factices. Surveiller les erreurs DOCX_BLOCKS_INVALID, DOCX_TEXT_TOO_LARGE, DOCX_STRUCTURE_TOO_LARGE, DOCX_TABLE_UNSUPPORTED/LIMIT et refus PDF, temps/mémoire sur manuscrits longs ; ne pas journaliser texte, notes ou adresses de manuscrits. Aucun changement aux contrôles ACL/CSRF/scan ni au stockage original.

La sécurité des binaires reste dans son état existant ; ne pas activer IA/ClamAV ou exposer une source bloquée. JSON éditorial compatible v0.65 ; en rollback conserver les révisions et ne pas réimporter les sources complexes via l’ancien parseur. CI complète au SHA final et E2E v0.66 BON avant snapshot, fusion conditionnée au SHA et déploiement main-only ; SSO, Preview OFF, verrou exit 0 après démarrage du build, READY/alias/health/version/logs et journal réel obligatoires.

## Correctifs ciblés autorisés le 4 décembre 2026
Next.js 16.4.3 → 16.4.6 et fflate 0.8.2 → 0.8.3, avec override borné `fflate@<0.8.3` pour la copie transitive pdfkit → png-js. Le propriétaire a explicitement autorisé leur intégration dans la même PR v0.66. La version produit reste 0.66.0-alpha ; aucune publication supplémentaire. Les paquets existants sont corrigés, sans nouveau service ni variable applicative.

Origine : échec local SecurityFatalError du build, confirmé par l’audit du registre et la [publication officielle Next.js](https://nextjs.org/blog/november-2026-security-release). Les sept avis Next remontés par l’audit concernent la plage jusqu’à 16.4.4 ; le correctif est disponible en 16.4.5 et inclus en 16.4.6. Pour fflate, GHSA-px8p-9vwx-vf98 concerne unzipSync/ZIP64 avant 0.8.3 ; le contrôle préalable rejette aussi les tailles sentinelles ZIP64, avec régression ciblée. Le corpus légitime et les refus d’archives doivent être rejoués sur les nouvelles dépendances. Aucun scénario d’exploitation Next n’est revendiqué : vérification par version résolue, build et contrôles HTTP/ACL ; les fonctions use-cache/Edge concernées ne sont pas ajoutées par ce lot.

L’audit initial signale aussi deepmerge-ts 7.1.5 (GHSA-ggr8-5vv4-36mx) et effect 3.21.0 (GHSA-7589-6fvf-x4pw), transitifs de l’outil Prisma via @prisma/config. Ces deux alertes restent hors des correctifs ciblés autorisés ; aucune absence d’exploitabilité ni sécurité globale n’est certifiée. Elles restent à examiner avec les P0 sécurité et ne sont pas masquées par les tests fonctionnels.

## v0.66 publiée ; nouvelle candidate v0.67 (#265)
Publication v0.66 vérifiée : PR #264 après BON, snapshot snap-shiny-shadow-bf0ils5j, main 8284cba8, CI #428/#429 SUCCESS, Vercel dpl_8UWGfw8y8FT55n4dfj6wzrZBzLNJ READY, domaine et health/version 200/DB ready. Verrou exit 0 et Preview OFF réappliqués avec acquittement ; SSO conservée. Voir journal daté 2026-12-04-v0.66.0-alpha.

Candidate v0.67 : Sans changement de route, migration, variable, dépendance ou service. Nouveau champ format des spans du contrat revu, valeurs finies du modèle existant. Surveiller erreurs DOCX_BLOCKS_INVALID/DOCX_TEXT_TOO_LARGE, refus PDF et mémoire/latence des manuscrits typographiés ; ne pas consigner texte, corps de notes ou contenu des styles. En rollback v0.66, recharger l’interface et interdire les reprises d’anciens payloads contenant format ; révisions déjà importées compatibles avec les marques existantes.

Nouvelle version autorisée distinctement après la v0.66 intégrée. CI finale et E2E v0.67 BON avant snapshot/fusion conditionnée au SHA et production main-only ; SSO, Preview OFF, verrou rétabli, READY, alias, health/version et logs. IA/ClamAV OFF, binaires bloqués inchangés, deux alertes transitives d’outillage Prisma toujours en suivi.

## v0.67 publiée ; candidate v0.68 (#267)
Publication v0.67 : PR #266 après BON, snapshot snap-icy-base-bfmljuep, main c86535b8, CI #430/#431 SUCCESS, Vercel dpl_9rVvGtoPuYMJa2PUD2XLWXJoQ1RE READY et alias/sondes HTTP 200, DB ready. Verrou exit 0 et previews OFF réappliqués/acquittés, SSO enabled all conservée ; détails et limites au journal réel 2026-12-04-v0.67.0-alpha.

v0.68 : rapport local DOCX (inventaire, diagnostics bornés, hash client). Aucun service, variable, dépendance, migration ou route nouvelle ; rollback v0.67 retire le rapport sans toucher aux sources/révisions/imports. Aucun stockage serveur du rapport et aucune valeur de diagnostic brute/texte/lien dans les logs. Surveiller mémoire/latence de l’aperçu, échecs XML et archive ; hash absent explicitement toléré. Les repères XML sont des échantillons source, pas des pages. CI finale et BON propre avant publication selon procédure main-only ci-dessus. IA/ClamAV OFF ; alertes d’outillage Prisma toujours en suivi.

La publication v0.68 est vérifiée depuis `main` (`590ac6f592d8`). Le déploiement `dpl_DeBC8NpBu3eM9E2YzABkvUSmh1nd` est READY et les sondes ont répondu HTTP 200. Le verrou `exit 0` et Preview OFF ont été réappliqués et acquittés. La SSO couvre tous les déploiements. [Journal v0.68](../deployments/2026-12-04-v0.68.0-alpha.md)
