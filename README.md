# BookStudio AI by DTSC

Application autonome de rédaction, de révision et d'édition intelligente de livres — dépôt `Bandsman942/bookstudio-ai`.

## Version et état réel

- **v0.68.0-alpha publiée en production privée le 4 décembre 2026**. Rapport local de revue DOCX avec inventaire, diagnostics localisés et export JSON privé avec empreinte source. [Fiche](docs/releases/v0.68.0.md) · [Recette](docs/qa/E2E-DOCX-REPORT-0.68.0.md) · [Journal](docs/deployments/2026-12-04-v0.68.0-alpha.md).
- **v0.67.0-alpha livrée le 4 décembre 2026 (PR #266, CI #430/#431 SUCCESS, READY et sondes 200)** ([journal](docs/deployments/2026-12-04-v0.67.0-alpha.md)) : typographie Word représentable à l’import, directe et héritée. [Fiche](docs/releases/v0.67.0.md) · [Recette](docs/qa/E2E-DOCX-TYPOGRAPHY-0.67.0.md).
- **v0.66.0-alpha livrée (READY, health/version 200) le 4 décembre 2026** : cinq lots de fidélité DOCX intégrés et correctifs ciblés. [Journal](docs/deployments/2026-12-04-v0.66.0-alpha.md).
- **v0.65.0-alpha livrée (READY, health/version 200) le 4 décembre 2026** : export natif des listes et sous-listes. [Journal](docs/deployments/2026-12-04-v0.65.0-alpha.md). [Fiche](docs/releases/v0.65.0.md) · [Recette](docs/qa/E2E-NATIVE-LISTS-0.65.0.md).
- **v0.64.0-alpha livrée (Vercel READY) le 4 décembre 2026** ([journal](docs/deployments/2026-12-04-v0.64.0-alpha.md)) : listes Word simples. [Fiche](docs/releases/v0.64.0.md) · [Recette](docs/qa/E2E-DOCX-LISTS-0.64.0.md).
- **v0.63.0-alpha livrée (Vercel READY) le 4 décembre 2026** ([journal](docs/deployments/2026-12-04-v0.63.0-alpha.md)) : mise en page directe Word. [Fiche](docs/releases/v0.63.0.md) · [Recette](docs/qa/E2E-DOCX-LAYOUT-0.63.0.md).
- **v0.62.0-alpha livrée (Vercel READY) le 4 décembre 2026** ([journal](docs/deployments/2026-12-04-v0.62.0-alpha.md)) : conservation du formatage direct Word. [Fiche](docs/releases/v0.62.0.md) · [Recette](docs/qa/E2E-DOCX-FORMATTING-0.62.0.md).
- **v0.61.0-alpha livrée (Vercel READY) le 4 décembre 2026** ([journal](docs/deployments/2026-12-04-v0.61.0-alpha.md)) : hiérarchie H1–H3 des titres DOCX explicitement reconnus. [Fiche](docs/releases/v0.61.0.md) · [Recette](docs/qa/E2E-DOCX-HEADINGS-0.61.0.md).
- **v0.60.0-alpha livrée (Vercel READY) le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.60.0-alpha.md)) : recherche par occurrence et panneau de navigation Word-like. [Fiche](docs/releases/v0.60.0.md) · [Recette](docs/qa/E2E-BOOK-SEARCH-0.60.0.md).
- **v0.59.0-alpha livrée (Vercel READY) le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.59.0-alpha.md)) : registre privé des illustrations confirmées, métadonnées, crédit et texte alternatif, permissions et statut de scan. [Fiche](docs/releases/v0.59.0.md) · [Recette](docs/qa/E2E-MEDIA-REGISTRY-0.59.0.md).
- **v0.58.0-alpha livrée le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.58.0-alpha.md)) : prévol réel du PDF de lecture, nombre de pages et taille générés, blocages contextualisés. [Fiche](docs/releases/v0.58.0.md) · [Recette](docs/qa/E2E-PDF-PREFLIGHT-0.58.0.md).
- **v0.57.0-alpha livrée le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.57.0-alpha.md)) : contrôle éditorial de prépublication des snapshots, cinq diagnostics non bloquants et rapport privé par chapitre. [Fiche](docs/releases/v0.57.0.md) · [Recette](docs/qa/E2E-SNAPSHOT-PREFLIGHT-0.57.0.md).
- **v0.56.0-alpha livrée le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.56.0-alpha.md)) : équations textuelles éditables, centrage par défaut et numéros calculés par chapitre dans les exports. [Fiche](docs/releases/v0.56.0.md) · [Recette](docs/qa/E2E-TEXT-EQUATIONS-0.56.0.md).

- **v0.55.0-alpha livrée le 3 décembre 2026** ([journal](docs/deployments/2026-12-03-v0.55.0-alpha.md)) : répertoire des tableaux, diagnostics locaux des légendes et liste automatique dans les exports figés. [Fiche](docs/releases/v0.55.0.md) · [Recette](docs/qa/E2E-TABLE-INDEX-0.55.0.md).

- **v0.54.0-alpha livrée le 2 décembre 2026** ([journal](docs/deployments/2026-12-02-v0.54.0-alpha.md)) : légendes de tableaux associées par adjacence, numérotation automatique par chapitre en édition et export. [Fiche](docs/releases/v0.54.0.md) · [Recette](docs/qa/E2E-TABLE-CAPTIONS-0.54.0.md).

- **v0.53.0-alpha livrée le 2 décembre 2026** ([journal](docs/deployments/2026-12-02-v0.53.0-alpha.md)) : styles éditoriaux Résumé et Légende, Word natif et projections PDF/Markdown. [Fiche](docs/releases/v0.53.0.md) · [Recette](docs/qa/E2E-EDITORIAL-STYLES-0.53.0.md).

- **v0.52.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.52.0-alpha.md)) : répétition des en-têtes éligibles et pagination des tableaux PDF. [Fiche](docs/releases/v0.52.0.md) · [Recette](docs/qa/E2E-TABLE-PAGINATION-0.52.0.md).

- **v0.51.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.51.0-alpha.md)) : tailles et familles de polices dans les cellules et en-têtes de tableaux, géométrie PDF adaptée. [Fiche](docs/releases/v0.51.0.md) · [Recette](docs/qa/E2E-TABLE-TYPOGRAPHY-0.51.0.md).

- **v0.50.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.50.0-alpha.md)) : familles de polices IBM Plex Sans et Noto Sans dans le ruban, validation et exports. [Fiche](docs/releases/v0.50.0.md) · [Recette](docs/qa/E2E-FONT-FAMILY-0.50.0.md).

- **v0.49.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.49.0-alpha.md)) : tailles de caractères explicites (8–36 pt), Studio compact, Affichage, aperçu PDF A4 avec nombre de pages et sauts de page, validation et exports Word/PDF/Markdown. [Fiche](docs/releases/v0.49.0.md) · [Recette](docs/qa/E2E-FONT-SIZE-0.49.0.md).

- **v0.48.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.48.0-alpha.md)) : notes et citations dans titres principaux, listes, citations et cellules ; ruban professionnel à icônes SVG (issues #212/#214), même garde serveur et numérotation à l'export. [Fiche](docs/releases/v0.48.0.md) · [Recette](docs/qa/E2E-STRUCTURED-NOTES-0.48.0.md).

- **v0.47.0-alpha livrée le 1er décembre 2026** ([journal](docs/deployments/2026-12-01-v0.47.0-alpha.md)) : notes et citations manuelles ancrées, Word notes natives, PDF/Markdown notes de fin de chapitre. [Fiche](docs/releases/v0.47.0.md) · [Recette](docs/qa/E2E-EDITORIAL-NOTES-0.47.0.md).

- **v0.46.0-alpha livrée en production privée le 1er décembre 2026** : marques scientifiques et couverture PDF. [Fiche](docs/releases/v0.46.0.md) · [Journal](docs/deployments/2026-12-01T15-23-36Z_v0.46.0.md).

- **v0.45.0-alpha livrée en production privée le 1er décembre 2026** : alignement, retrait première ligne et interligne. [Fiche](docs/releases/v0.45.0.md) · [Journal](docs/deployments/2026-12-01T15-07-04Z_v0.45.0.md).

- **v0.44.0-alpha livrée en production privée le 1er décembre 2026** : tableaux natifs, commandes de cellules, persistance et exports. [Fiche](docs/releases/v0.44.0.md) · [Journal](docs/deployments/2026-12-01T14-53-36Z_v0.44.0.md).

- Version de production **à vérifier dynamiquement** par `GET /api/version` et `GET /api/health` sur `https://bookstudio-ai.dtsc-platform.com` ; ne jamais déduire le déploiement du fichier `release.json`.
- Dernier déploiement Vercel READY **v0.66.0-alpha le 4 décembre 2026** : `8284cba8` ; health/version HTTP 200, base ready, SSO conservée.
- **v0.40.0-alpha livrée en production privée le 9 novembre 2026** : sommaire global du livre, sections H1–H3 sauvegardées consultables à la demande et navigation sûre vers le Studio (#189). E2E propriétaire BON, CI #274 SUCCESS, snapshot Neon avant fusion, déploiement Vercel READY depuis main `3ecb8c9`, health/version 200. [Fiche v0.40](docs/releases/v0.40.0.md) · [journal vérifié](docs/deployments/2026-11-09-v0.40.0-alpha.md).
- **v0.41.0-alpha livrée en production privée** : parties persistantes de l'édition courante, affectation contiguë de chapitres, sommaire hiérarchique mobile/Studio, copie des parties dans les nouvelles éditions et livres dupliqués. Migration additive PostgreSQL, E2E BON, CI #280 SUCCESS, snapshot Neon préalable, Vercel READY depuis `main`. [Fiche v0.41](docs/releases/v0.41.0.md) · [recette](docs/qa/E2E-BOOK-PARTS-0.41.0.md).
- **v0.42.0-alpha — livrée** : déplacement atomique de **parties entières** et correction du Studio plein écran : navigation à défilement indépendant, sections accessibles et fin du vide inférieur. Issues [#195](https://github.com/Bandsman942/bookstudio-ai/issues/195) et [#196](https://github.com/Bandsman942/bookstudio-ai/issues/196). E2E BON, CI #284 SUCCESS et Vercel READY ; [fiche](docs/releases/v0.42.0.md) · [journal](docs/deployments/2026-11-09-v0.42.0-alpha.md).
- **v0.43.0-alpha — livrée en production privée** : nouveaux snapshots v2 des parties/chapitres, restauration historique de la hiérarchie en édition indépendante, sommaire parties/chapitres dans les exports DOCX/PDF/Markdown. Compatibilité v1, conservation de toutes les révisions ; CI #292 SUCCESS et E2E propriétaire BON. [Issue #199](https://github.com/Bandsman942/bookstudio-ai/issues/199) · [fiche](docs/releases/v0.43.0.md) · [recette](docs/qa/E2E-SNAPSHOT-PART-EXPORTS-0.43.0.md).
- Version **v0.22.0-alpha livrée** : réorganisation des chapitres (PR #134), validation propriétaire **E2E BON**, documentation prépublication contrôlée en CI #179 et main #180 SUCCESS. Prochain lot métier restant à développer : propriétés et pilotage des ouvrages.
- Versionnement et politique : [VERSIONING](docs/ops/VERSIONING.md), [CHANGELOG](CHANGELOG.md), [fiche v0.22](docs/releases/v0.22.0.md).
- **v0.23.0-alpha déployée en production privée le 5 novembre 2026**, propriétés du livre et statut éditorial (issue #136, PR #137), CI main #184 et Vercel READY au commit `531d21175d40`. Voir [fiche v0.23](docs/releases/v0.23.0.md) et [journal de production](docs/deployments/2026-11-05T18-51-19Z_v0.23.0.md).
- Lot livré **v0.24.0-alpha** : bibliothèque paginée, recherche et filtres, indicateurs consolidés, issue #138 (PR #140, validée E2E ; prochain lot #141 sur le sélecteur d'import indépendant). Voir [fiche v0.24](docs/releases/v0.24.0.md).
- **Obligation avant TOUT déploiement :** consulter [la porte documentaire et technique](docs/ops/RELEASE-DOCUMENTATION-GATE.md) et exécuter `pnpm release:check`. Documentation utilisateur, API, technique, exploitation, recette, roadmap, changelog, limites et rollback doivent être à jour **dans le commit testé**, avant fusion/deploiement. Après READY, publier le journal de déploiement au SHA/ID réel (sans réécrire les faits historiques).
- Cycle : issue → branche → PR → documentation → tests/CI → validation E2E propriétaire → snapshot Neon → fusion `main` → **production uniquement**, aucune Preview → vérification READY/API → verrou Vercel + journal.

- **v0.26.0-alpha livrée** : progression détaillée et privée d'un livre, chapitres avec/sans texte et activité (#145), après validation E2E. [Fiche v0.26](docs/releases/v0.26.0.md).

- **Version livrée v0.27.0-alpha** : éditions multiples, copie non destructive du manuscrit courant et historique en lecture seule (issue #148). **E2E propriétaire BON, CI #201/#202, Vercel READY.** [Release v0.27](docs/releases/v0.27.0.md).

- **v0.28.0-alpha livrée** : comparaison de deux éditions et correction des modales de menus contextuels des ouvrages (issues #152/#151), après E2E propriétaire et CI #205. [Fiche v0.28](docs/releases/v0.28.0.md).

## Fonctionnalités déjà disponibles dans l'alpha privée

- Monorepo Next.js, TypeScript, Tiptap, Prisma et Neon PostgreSQL isolé de DTSC Platform.
- Authentification locale (cookies HttpOnly), workspace RBAC OWNER/EDITOR/REVIEWER/VIEWER et actions métier vérifiées côté serveur.
- Bibliothèque multi-ouvrages : création, renommage, archivage et restauration sans effacement.
- Chapitres : création, édition, autosave, contrôle des conflits, renommage, retrait et restauration réversible ; **réorganisation par déplacement d'un cran disponible depuis v0.22**.
- Révisions, versions/snapshots immuables et export PDF/DOCX/Markdown de lecture avec limites documentées.
- Recherche privée, commentaires simples, volet manuscrit défilant, menus contextuels/tactile et raccourcis ; notifications globales contextualisées.
- UI FR/EN, thèmes clair/sombre/système ; première tranche du ruban Word-like.
- Import DOCX par lots après prévisualisation/revue humaine, stockage de source privé sur Supabase et registre de provenance/analyses en Neon. **Le scanner ClamAV n'est PAS installé ni actif sur les manuscrits de production**.

## Limites importantes

- **Sécurité documentaire P0 non terminée :** pas de serveur antivirus isolé actif, pas de quarantaine/promotion immuable réellement raccordée, pas de sauvegarde binaire hors site prouvée. Les issues #104, #126, #131 et #133 restent ouvertes ; aucun mode strict ni flag de file scanner à activer.
- Import PDF avec OCR fidèle et médias/notes/tables Word avancés à poursuivre ; export PDF de lecture ≠ PDF imprimeur.
- Ruban Word-like ≠ Microsoft Word complet ; tableaux avancés #73, typographie #74 et suivi des modifications #75 restent à développer.
- Pas d'ouverture commerciale générale ni de garanties de récupération/scan tant que les P0 opérationnels ne sont pas validés.

## Utilisation et documentation

- [Guide utilisateur — livres, chapitres et droits](docs/guides/CHAPITRES.md)
- [API versionnée](docs/api/openapi.yaml)
- [Conception des menus contextuels](docs/design/ACTIONS-CONTEXTUELLES.md)
- [Procédure d'exploitation Vercel/Neon](docs/ops/VERCEL_PRODUCTION.md)
- [Backlog priorisé](docs/roadmap/BACKLOG.md)

## Démarrage et contrôles

Node.js >=22.18, pnpm 10/Corepack et base Neon **BookStudio dédiée** :

```bash
corepack enable
pnpm install
cp .env.example apps/web/.env.local
# Renseigner les secrets uniquement dans un fichier non versionné
pnpm db:generate
pnpm db:migrate
pnpm dev
```

Avant PR/livraison : `pnpm release:check && pnpm test && pnpm typecheck && pnpm build`. Migrations production uniquement après snapshot et procédure validée. Cahier des charges : [document de référence](docs/CAHIER_DES_CHARGES_v1.md).


## Prochaine version en recette (NON DÉPLOYÉE)
- **v0.29.0-alpha livrée** : restauration d'un snapshot historique dans une édition indépendante, sans écraser les précédentes, avec prévention des sauvegardes tardives sur des chapitres devenus historiques (#155). [Release candidate](docs/releases/v0.29.0.md) · [E2E](docs/qa/E2E-SNAPSHOT-FORK-0.29.0.md). Livrée après CI #210, validation propriétaire, snapshot Neon et déploiement Vercel READY ; ClamAV différé.

## v0.30.0-alpha — livrée en production privée

Historique paginé de toutes les révisions sauvegardées d'un chapitre, aperçus privés et restauration non destructive vers une nouvelle révision depuis le Studio (#158). Tests unitaires/HTTP E2E et documentation obligatoires dans la PR ; livrée après E2E propriétaire BON, CI #216 et snapshot Neon antérieur à la fusion ; Vercel READY. Les versions précédentes restent immuables et ClamAV reste OFF. [Documentation QA](docs/qa/E2E-CHAPTER-HISTORY-0.30.0.md).

## v0.31.0-alpha — livrée en production privée

Comparaison privée, précise et non destructive des textes enregistrés de deux révisions d'un chapitre (#161) : Historique → sélecteurs → Comparer ; ajouts, suppressions, parties inchangées, limites explicites sans troncature. [Fiche de release](docs/releases/v0.31.0.md) · [QA](docs/qa/E2E-CHAPTER-DIFF-0.31.0.md). CI/documentation obligatoires dans la PR ; E2E v0.31 propriétaire BON, CI #221 SUCCESS, snapshot Neon pré-fusion, Vercel READY. ClamAV toujours reporté.

## v0.32.0-alpha — livrée en production privée

Issue BS-004f #164 : commande **Dupliquer un ouvrage** depuis les menus contextuels des livres. Un nouveau livre indépendant DRAFT est créé avec l'édition 1 et uniquement les chapitres actifs dans leur **dernière révision enregistrée**, sans transférer les fichiers sources, imports, scans, commentaires, snapshots, éditions historiques, droits ou publications. La copie est transactionnelle et les retries sont idempotents. [Release](docs/releases/v0.32.0.md) · [Recette E2E](docs/qa/E2E-BOOK-DUPLICATE-0.32.0.md). **Production actuelle : v0.32.0-alpha**, propriétaire E2E BON et GitHub CI #229 SUCCESS, snapshot Neon de protection avant fusion et Vercel READY. ClamAV OFF.

## v0.33.0-alpha — livrée en production privée

Nouvelle fonctionnalité **Dupliquer ce chapitre…** dans les menus contextuels du sommaire et du Studio, issue #167 (BS-004g). Une nouvelle ID de chapitre est ajoutée à la fin de l'édition courante, avec une révision zéro portant uniquement le **dernier contenu enregistré** du chapitre source. Les commentaires, révisions historiques, imports, sources, snapshots, scans et permissions ne sont pas copiés ; source originale conservée. Réexécution idempotente sous lock du livre. [Release](docs/releases/v0.33.0.md) · [E2E](docs/qa/E2E-CHAPTER-COPY-0.33.0.md). Production actuelle **v0.33.0-alpha**, E2E propriétaire BON, CI #235 SUCCESS, snapshot Neon protégé avant merge main et Vercel READY. ClamAV OFF.

## v0.34.0-alpha — livrée en production privée

BS-004h issue #170 : **Copier un chapitre dans un autre livre…** depuis son menu ⋯. Choix d'un ouvrage modifiable du **même workspace**, recherche titre, copie indépendante du **dernier contenu réellement enregistré** à la fin de l'édition courante de destination (nouvel ID, révision 0). Source intacte et livre destination en Brouillon. Idempotence, verrouillage des deux ouvrages, contrôle multi-tenant, refus explicite sans troncature ; aucun commentaire, source Supabase, snapshot, ancienne révision ni attestation ClamAV copié. [Release](docs/releases/v0.34.0.md) · [QA](docs/qa/E2E-CHAPTER-CROSS-BOOK-0.34.0.md). Production actuelle **v0.34.0-alpha**, E2E propriétaire BON, CI #243 SUCCESS, snapshot Neon protégé avant fusion et Vercel READY. Preview OFF, ClamAV OFF.

## v0.35.0-alpha — livrée en production privée

Issue BS-004i #173 : nouvelle commande **Fusionner avec un autre chapitre…** dans les menus de chapitres, créant un **troisième chapitre indépendant** en fin du livre depuis les deux dernières révisions enregistrées, dans l'ordre choisi, avec JSON/formatage conservé et révision 0. Les originaux, historiques et commentaires ne sont jamais écrasés, le statut retourne à Brouillon. API privée transactionnelle idempotente, limites éditeur 2 Mio sans troncature, UI FR/EN accessible. [Release](docs/releases/v0.35.0.md) · [Recette E2E](docs/qa/E2E-CHAPTER-MERGE-0.35.0.md). Production actuelle **v0.35.0-alpha**, E2E propriétaire BON, CI #248 SUCCESS au SHA final, snapshot Neon protégé avant fusion et Vercel READY. ClamAV toujours OFF.

## v0.36.0-alpha — livrée en production privée

BS-005a issue #176 : **rechercher et remplacer dans le chapitre ouvert dans Studio**, via ⌕ ou Ctrl/Cmd+F/H. Texte littéral (pas de regex), navigation suivant/précédent, option sensible à la casse, remplacement isolé ou global après confirmation explicite. Les éditions existantes/formatages sont protégés : seules les correspondances **entièrement dans un segment de texte** sont remplaçables, sans écraser les styles adjacents. Remplacer tout est **atomique et annulable d'un seul Ctrl+Z**, limite 500 résultats, résultat intégral ≤2 MiB validé avant mutation, autosave existant, aucune requête IA ni nouvelle route. UI FR/EN, mobile et clair/sombre. [Release](docs/releases/v0.36.0.md) · [QA](docs/qa/E2E-CHAPTER-FIND-0.36.0.md). Production actuelle **v0.36.0-alpha**, E2E propriétaire BON, CI #254 SUCCESS, snapshot Neon protégé avant fusion et Vercel READY. ClamAV OFF.

## v0.37.0-alpha — livrée en production privée

Deux évolutions : **Recherche dans un seul livre** (issue #179) depuis la vue d'ensemble et le Studio, avec accès privé aux seules dernières révisions enregistrées, pages de 30 résultats et bouton pour charger la suite, sans perdre des résultats au-delà de 30 ; **hamburger mobile du workspace** (issue #180), visible au **coin supérieur gauche** (44 px) sur Bibliothèque, ouvrages, Archives et Recherche, révélant **toutes les options de la barre latérale desktop** et les chapitres/actions, avec fermeture, défilement, accessibilité, thèmes et safe area iOS. Hamburger du Studio renforcé, conservant le blocage de navigation si un brouillon n'est pas sauvegardé.

[Release candidate](docs/releases/v0.37.0.md) · [Conception](docs/design/BOOK-SEARCH-MOBILE-0.37.0.md) · [E2E](docs/qa/E2E-BOOK-SEARCH-MOBILE-0.37.0.md). **Production actuelle v0.37.0-alpha**, propriétaire E2E BON, GitHub CI #261 SUCCESS au SHA final, snapshot Neon protégé avant fusion, Vercel READY. Preview OFF. ClamAV toujours reporté/OFF. ClamAV toujours reporté/OFF.

## v0.38.0-alpha — livrée en production privée

BS-005c issue #183, suite du cahier des charges §5.1 : **sommaire dynamique des sections H1–H3 dans le Studio**. Dans le menu gauche (hamburger sur mobile/tablette), basculez entre **Chapitres** et **Sections** ; les titres de section de votre chapitre courant apparaissent avec indentation, filtre Unicode, compteur réel et navigation directe sans modifier le texte ni la révision. Les listes dépassant 300 titres affichent une limite explicite et restent consultables via filtre. Les menus contextuels des chapitres restent dans l'onglet Chapitres, les brouillons sont protégés. Aucun endpoint, migration ou IA ajoutés. [Release](docs/releases/v0.38.0.md) · [QA](docs/qa/E2E-SECTION-OUTLINE-0.38.0.md).

**Production v0.38.0-alpha vérifiée** : E2E propriétaire BON, GitHub CI #265 SUCCESS, snapshot Neon `snap-curly-recipe-bfml77am` avant PR #184 fusionnée, main `393ac0c76d13`, Vercel `dpl_DNXRdpPCD6z1yHiWoBfknm3g6r3F` READY, santé/version 200. [Journal réel](docs/deployments/2026-11-09-v0.38.0-alpha.md). Preview OFF, ClamAV OFF. Le défaut mobile sous 760px est traité en v0.39.

## v0.39.0-alpha — livrée en production privée : Studio mobile et repères éditoriaux locaux

Issue #185 : correction du Studio **écrasé sur téléphone** par la barre Manuscrit persistante ; sous 900px, l'éditeur retrouve la largeur utile et le hamburger ☰ ouvre le panneau gauche en surimpression. Un bouton **étincelles** offre un accès direct au panneau droit **Intelligence éditoriale**, avec commentaires et premiers repères locaux (mots, paragraphes, titres et paragraphes longs). Il ne s'agit **pas** d'une correction par IA ; aucun texte n'est transmis à un fournisseur IA. Vues exclusives, fermeture accessible, FR/EN, thèmes, brouillons et sommaire H1–H3 préservés. [Release candidate](docs/releases/v0.39.0.md) · [Design](docs/design/STUDIO-MOBILE-EDITORIAL-0.39.0.md) · [Recette mobile](docs/qa/E2E-STUDIO-MOBILE-0.39.0.md).

**Production vérifiée** : E2E propriétaire BON, GitHub CI #270 SUCCESS, snapshot Neon `snap-calm-truth-bfjb7ftc` avant PR #186 fusionnée, commit `main` `626a718ad2f0`, Vercel `dpl_F21fTNTpn77U9FoHSBTNPJfeGkmg` READY, santé/version HTTP 200 (DB ready). [Journal réel](docs/deployments/2026-11-09-v0.39.0-alpha.md). Preview OFF, ClamAV OFF ; IA générative non activée.

### Complément v0.59 — Studio Word-like (#249)
Sept onglets accessibles Fichier, Accueil, Insertion, Mise en page, Références, Révision, Affichage. Accès aux fichiers sources, illustrations (métadonnées seules), versions, exports et prévols dans la zone centrale sans quitter le chapitre. Les commandes de typographie, recherche, notes, légendes, équations, tableaux, commentaires et historique utilisent les moteurs existants. Voir [recette Word-like](docs/qa/E2E-WORDLIKE-STUDIO-0.59.0.md).
