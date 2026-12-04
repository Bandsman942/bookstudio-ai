# Historique des modifications — BookStudio AI by DTSC

Toutes les évolutions sont consignées selon [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et [Semantic Versioning](https://semver.org/lang/fr/). Le contenu est classé en **Ajouté / Modifié / Corrigé / Sécurité / Supprimé**. Les dates sont en UTC.

## [Non publié]

## [0.68.0] — alpha privée publiée le 4 décembre 2026 (PR #268, CI #432/#433)
- #267 : rapport de revue DOCX local, inventaire des blocs extraits, émissions et repères source bornés, empreinte SHA-256 et export JSON sans texte/liens/nom privé. FR/EN, diagnostics paginés ; import simple/batch et contrôles serveur inchangés. Journal réel de publication v0.67.

## [0.67.0] — alpha privée livrée le 4 décembre 2026 (PR #266, CI #430/#431, READY et sondes 200)
- #265 : import des polices/tailles/couleurs/surlignages/scripts représentables, héritage et priorité directe ; spans bornés, aperçu FR/EN, cellules et restrictions des listes, tests de round-trip et de révisions. Sans migration/route/dépendance/variable nouvelle.

## [0.66.0] — alpha privée livrée le 4 décembre 2026 (PR #264, CI #428/#429, READY et sondes 200)
- Correctifs ciblés autorisés : Next.js 16.4.6 et toutes les copies résolues de fflate 0.8.3 ; rejet ZIP64 préalable. Alertes transitives Prisma restantes documentées dans la recette.
- #263 : import DOCX des listes imbriquées, starts/restarts et découpage borné ; styles basedOn et priorité directe ; tableaux/fusions ; liens sûrs et notes éditoriales ; corpus synthétique DOCX/PDF de lecture et round-trip DOCX, régressions et rapport d’omissions. Sans migration/route/variable de production ; jsdom de test verrouillé. Pas d’import PDF/OCR ni de certification visuelle.

## [0.65.0] — alpha privée livrée le 4 décembre 2026 (PR #262, CI #425/#426, Vercel READY et sondes 200)
- #261 : export DOCX natif des listes, numérotation indépendante et sous-listes du Studio ; restitution hiérarchique PDF/Markdown. Import des sous-listes non inclus.

## [0.64.0] — alpha privée livrée (Vercel READY), 4 décembre 2026 (PR #260, CI #423)
- #259 : listes Word simples à puces et décimales de niveau 0, aperçu, import éditable, continuation et départ conservés, export de lecture avec numéros corrects, validation et budgets. Limites signalées ; DOCX exporté à préfixes textuels.

## [0.63.0] — alpha privée livrée (Vercel READY), 4 décembre 2026 (PR #258, CI #421)
- #257 : conservation après revue des alignements, retraits et interlignes directs Word représentables, aperçu et import simple/groupé, validation stricte et avertissements. Pas d'arrondi ni de fidélité générale certifiée.

## [0.62.0] — alpha privée livrée (Vercel READY), 4 décembre 2026 (PR #255, CI #419)
- #256 : mise en forme collective des paragraphes/titres principaux sélectionnés (alignement, retrait, interligne, reset), styles éditoriaux compatibles, taille et famille de police multi-blocs, valeurs mixtes, garde-fous et annulation atomique.
- #254 : conservation après revue du gras, italique, soulignement simple et barré direct Word ; plages UTF-16 validées et bornées, aperçu, import simple/groupé, compatibilité texte seul. Pas de fidélité complète ni de nouvelle capacité binaire.

## [0.61.0] — alpha privée livrée (Vercel READY), 4 décembre 2026 (PR #253, CI #407)
- #252 : conservation des niveaux de titres Word H1–H3 reconnus dans l'aperçu et les imports revus simples/groupés ; contrôle strict, compatibilité H2 sans niveau, avertissement H4–H9. Pas de nouvelle capacité binaire ni de certification de fidélité générale.

## [0.60.0] — alpha privée livrée (Vercel READY), 3 décembre 2026 (PR #251, CI #405)
- #250 : recherche exhaustive bornée dans un ouvrage sauvegardé, total des occurrences, extraits surlignés, navigation Studio par chapitre et page, sauts révision/ordinal, surlignages locaux temporaires ; recherche lecture à travers marques adjacentes, remplacement conservateur maintenu. Détection de pages périmées, FR/EN, mobile. Aucun schéma ni variable nouvelle.

## [0.59.0] — alpha privée livrée (Vercel READY), 3 décembre 2026 (PR #248, CI #403)
- BS-005i #249 : ruban Word-like à sept onglets, recherche/remplacement et historique via les panneaux déjà montés, accès direct aux commentaires et répertoire des tableaux, panneau central à chargement explicite pour sources/illustrations/snapshots et exports/prévols. Gel de l'éditeur pendant les opérations d'ouvrage, attente de sauvegarde, protection des formulaires et transferts, restauration globale depuis la fiche uniquement. Navigation clavier et scroll indépendant sur mobile. Aucune commande de rendu image ou IA fictive, aucune migration supplémentaire.
- BS-033o #247 : registre privé des images PNG/JPEG/WebP confirmées par livre, pagination 50, métadonnées titre/texte alternatif/crédit modifiables OWNER/EDITOR, contrôle génération/révision, audit sans texte, statut scan vérifié, reconfirmation réinitialise les métadonnées. GET/PATCH media, UI FR/EN à chargement explicite. Migration Neon additive quatre colonnes ; aucun changement Supabase ou accès binaire nouveau. Insertion et export des images restent interdits même si statut clean jusqu'au contrat de promotion immuable, validation du décodage et snapshots. Tests domaine et HTTP.

## [0.58.0] — alpha privée livrée le 3 décembre 2026 (PR #245, CI #395)
- BS-033n #244 : prévol PDF de lecture réel via GET export?format=pdf-preflight, ACL/intégrité de l'export. Exécution explicite du moteur, pages et octets générés, aucun PDF retourné ou conservé. Blocages glyphes/tableaux, limite et indisponibilité distincts. Plafond additionnel du prévol 100 chapitres/1 Mio texte/4 Mio JSON, sans modifier l'export normal. FR/EN, rapports et erreurs contextualisés. Tests moteur, HTTP, ACL et immutabilité. Aucun schéma, dépendance ni variable.

## [0.57.0] — alpha privée livrée le 3 décembre 2026 (PR #242, CI #390)
- BS-033m #241 : contrôle éditorial en lecture seule d'un snapshot, via GET export?format=preflight. Même chaîne ACL et intégrité manifeste/révisions que les exports, mêmes limites de texte, réponse JSON privée sans cache. Cinq diagnostics : chapitre sans texte, tableau sans légende numérotée, légende vide, légende orpheline et équation vide. Compteurs globaux et détails par chapitre figé sans extrait. Interface Versions & historique FR/EN, rapport repliable, fermeture, erreur contextualisée. Avertissements non bloquants ; aucun certificat PDF/impression/scientifique. Tests domaine et HTTP, aucune migration, dépendance ni variable.

## [0.56.0] — alpha privée livrée le 3 décembre 2026 (PR #239, CI #385)
- BS-033l #238 : style Équation textuelle numérotée sur paragraphe racine, 12 pt, centrage par défaut (alignement explicite prioritaire). Suffixe (n) calculé sur les équations non vides par chapitre ; décorations en édition et projection des exports Word/PDF/Markdown. Texte Unicode, marques existantes, notes et mise en forme préservés. Aucune évaluation ni interprétation LaTeX, fraction structurée, OMML ou renvoi stable. Numéro non persisté. Tests domaine, éditeur, exports et HTTP. Aucune migration, route ou dépendance.

## [0.55.0] — alpha privée livrée le 3 décembre 2026 (PR #236, CI #379)
- BS-033k #235 : inventaire local des tableaux, légendes numérotées renseignées/absentes/vides/orphelines, répertoire repliable. Liste automatique des tableaux légendés dans les exports de livre Word/PDF/Markdown, groupée par chapitre (ordinal et titre), depuis les révisions figées. Description textuelle abrégée à 160 caractères Unicode si nécessaire, notes non dupliquées, aucun numéro de page inventé. Aperçu A4 chapitre inchangé. Aucune mutation, migration, dépendance ou route. Tests domaine, exports et HTTP.

## [0.54.0] — alpha privée livrée le 2 décembre 2026 (PR #233, CI #374)
- BS-033j #232 : style Légende de tableau numérotée ; association au tableau immédiatement précédent, numéro ordinal dans le chapitre (tableaux non légendés compris). Préfixe numérique dérivé en édition et Word/PDF/Markdown, sans persistance du numéro ni mutation du texte. Légendes orphelines conservées, avertissement en édition, export sans numéro. Les légendes manuelles restent inchangées. Pas de champ Word SEQ, identifiant stable, numérotation globale ou figure binaire. Tests domaine, éditeur, exports et HTTP ; aucune migration, route ni dépendance.

## [0.53.0] — alpha privée livrée le 2 décembre 2026 (PR #230, CI #367)
- BS-033i #229 : styles Résumé et Légende sur paragraphe racine, choix et retour au texte courant, conservation de la mise en forme explicite et du texte. Validation fermée client/serveur, Word styles natifs nommés, PDF taille/couleur/espacement, Markdown HTML échappé avec rôle. Tests domaine, éditeur, exports et HTTP. Légendes manuelles, pas d'association automatique, numérotation ou image binaire. Aucun changement de route, migration ou dépendance.

## [0.52.0] — alpha privée livrée le 1er décembre 2026 (PR #227, CI #362)
- BS-033h #226 : répétition en PDF et aperçu du premier rang entièrement en-tête sans fusion verticale ; premier groupe de données solidaire de l'en-tête, groupes rowspan indivisibles. Préflight de hauteur avant tracé, refus explicite si un groupe et son en-tête ne tiennent pas sur une page. Rendu seulement, aucune duplication des lignes sources ni des notes. DOCX conserve w:tblHeader, Markdown inchangé. Pas de migration, route ou dépendance.

## [0.51.0] — alpha privée livrée le 1er décembre 2026 (PR #224, CI #357)
- BS-033g #223 : tailles 8–36 pt et familles IBM Plex Sans/Noto Sans dans les paragraphes des cellules et en-têtes de tableaux racine ; même garde client/serveur, sélection textuelle unique et retour indépendant au style.
- PDF : calcul de hauteur par ligne à partir des tailles et décalages d'indices/exposants, répartition des hauteurs des cellules fusionnées, rejet explicite des groupes trop hauts. Word et Markdown conservent les marques. Tests domaine, ProseMirror (fusion/scission), exports et HTTP. Aucun changement API, dépendance ou migration.

## [0.50.0] — alpha privée livrée le 1er décembre 2026 (PR #221, CI #352)
- BS-033f #220 : familles IBM Plex Sans et Noto Sans, sélection textuelle root, état Mixte et retour à la police du style, sans retirer taille ni autres marques. Polices locales OFL, marque fermée, Word w:rFonts, Markdown HTML et PDF avec polices embarquées et fallback Unicode vérifié. Pas de police personnalisée, sélection multibloc ou garantie de rendu Word sans police installée. Aucun changement API, migration ou dépendance.

## [0.49.0] — alpha privée livrée le 1er décembre 2026 (PR #217, CI #347)
- #218 : navigation gauche à icônes et listes prioritaires, panneau éditorial compact, onglet Affichage, concentration et panneaux, aperçu PDF A4 de la révision enregistrée avec nombre réel de pages, saut de page root natif Word/PDF et marqueur Markdown. Recette visuelle nécessaire ; édition continue, lecteur PDF natif sur mobile avec téléchargement de secours.
- BS-033e #216 : sélecteur de taille des caractères 8–36 pt (15 valeurs), état mixte, retour au style, sur texte sélectionné dans un seul paragraphe ou titre racine. Contrat de marque numérique fermé, aucune CSS arbitraire.
- Conservation du texte, marques existantes, révisions et snapshots. DOCX tailles natives en demi-points, Markdown HTML échappé, PDF tailles et espace vertical ajustés à chaque ligne. Contrôles domaine/ProseMirror/export/HTTP E2E et ruban.
- Limites : pas de famille de police, pas de taille en cellule/liste/citation/code ou sélection traversant les notes/blocs ; rendu PDF de lecture, pas de promesse de fidélité paginée à Word. Aucune migration ni dépendance.

## [0.48.0] — alpha privée livrée le 1er décembre 2026 (PR #213, CI #340)
- #214 : ruban professionnel Accueil/Insertion en icônes SVG locales ; groupes compacts, alignements directs, sélecteurs utiles, état Undo/Redo, noms FR/EN, focus et cibles tactiles. Recette visuelle obligatoire.
- BS-033d #212 : notes et citations ancrées dans titres principaux, paragraphes de listes, blocs de citation et cellules d'un tableau racine ; garde d'emplacement partagée éditeur/serveur.
- Numérotation inchangée par occurrence et projections Word/PDF/Markdown ; tests de fusion/scission de cellules, validation, exports, historique, ACL et snapshots. Aucun changement de route, migration ou secret.
- Limites : titres imbriqués et blocs de code non éligibles, notes sur une ligne, 200/ch., 2 000 caractères ; rendu des listes imbriquées et pagination des tableaux/notes PDF inchangés. Recette visuelle et CI obligatoires.

## [0.47.0] — alpha privée livrée le 1er décembre 2026 (PR #209, CI #334)
- BS-033c #74 : insertion, consultation, édition et suppression de notes/citations manuelles ancrées dans un paragraphe principal ; numérotation recalculée, aucune suppression du texte lors de l'insertion, refus des transactions non valides.
- Word : notes de bas de page natives, package OOXML et numéros continus ; PDF/Markdown : références et notes de fin de chapitre. Aperçus historiques des notes, persistance JSON sans migration, tests de restauration et d'ACL.
- Limites : note de texte simple (2 000 caractères sur une ligne, 200 notes par chapitre), pas de notes imbriquées, pas de vérification bibliographique ni de style CSL. Les notes ne sont pas comptées dans la prose ni indexées dans la recherche. Recette visuelle Word/PDF/mobile requise.

## [0.46.0] — alpha privée livrée le 1er décembre 2026 (PR #207, CI #326)
- BS-033b #74 : palettes de couleurs de texte et surlignages, exposants/indices exclusifs, insertion de 15 symboles grecs/mathématiques. Ruban FR/EN et contraste clair/sombre.
- Validation stricte, révisions/snapshots immuables, DOCX w:color/w:shd/w:vertAlign, Markdown HTML échappé, PDF fonds et position des glyphes, y compris cellules.
- Tests de domaine, commandes ProseMirror, export et HTTP E2E. Pas de migration ni secret ; palette fixe, notes/citations/équations complexes différées. Recette visuelle nécessaire.

## [0.45.0] — alpha privée livrée le 1er décembre 2026 (PR #205, CI #314)
- BS-033a #74 : alignement gauche/centre/droite/justifié, retrait 0/12/24/36 pt, interligne 1/1,5/2, réinitialisation. Contrôles FR/EN du paragraphe ou titre principal actif, transaction validée, aucun changement de texte.
- Validation serveur par listes fermées ; export DOCX propriétés natives, PDF alignement/retrait et espacement calculés, Markdown HTML échappé ; persistance, historique et restauration testés. Pas de migration ni nouveau secret.
- Limites : un seul bloc racine à la fois, listes et cellules non formatables dans cette tranche, rendu PDF et Word à vérifier visuellement, pas de couleurs/exposants/notes/citations à ce stade. Ne pas éditer avec un ancien client incompatible.

## [0.44.0] — alpha privée livrée le 1er décembre 2026 (PR #204, CI #305)
- BS-032 #73 : insertion de tableaux natifs, commandes lignes/colonnes, fusion/scission, en-têtes et navigation Tab/Maj+Tab ; suppression confirmée. Schéma JSON compatible avec l'autosauvegarde et révisions immuables.
- Validation géométrique stricte, limites par tableau et chapitre, refus de structures imbriquées ou irrégulières. Exports Word natifs avec spans, Markdown HTML échappé et PDF paginé ; refus explicite si un groupe de cellules ne peut tenir sur une page.
- Tests domaine, commandes ProseMirror et E2E HTTP sauvegarde/snapshot/restauration/exports/ACL. Limites : paragraphes et marques dans les cellules, pas de redimensionnement manuel ni import Word de tableaux dans ce lot ; validation visuelle requise. Rollback vers v0.43 incompatible avec les nouvelles tables enregistrées.

## [0.43.0] — alpha privée livrée le 1er décembre 2026 (PR #200, CI #292)
### BS-008f/BS-009c #199 — conservation des parties dans les versions et exports
- Sécurité : filtrage des révisions à l'export par manuscrit historique, contrôle de chapitre, séquence et empreinte, refus de manifeste invalide ; test de non-substitution réussi.
- Ajouté : manifests de snapshot signés **v2**, avec titres de parties, IDs et rattachements figés ; parseur strict v2 et compatibilité de hash/lecture totale v1. Aucune modification de `DocumentRevision`, d'ancienne version ni de source.
- Ajouté : restauration non destructive **comme nouvelle édition** des parties d'un snapshot v2 avec nouveaux UUID et affectations d'origine ; v1 continue sa restauration plate.
- Ajouté : tables des matières des **parties et chapitres** des snapshots structurés dans les exports DOCX (hyperliens internes), PDF (sommaire et intertitres) et Markdown. Exports historiques indépendants des renommages/déplacements ultérieurs.
- Sécurité/QA : contrôle de l'intégrité du manifeste, nombres bornés, titres échappés, ACL, Origin, conflits et E2E HTTP PostgreSQL ; tests d'export PDF/Word et de hash v1/v2. CI SHA final et E2E propriétaire validés, production vérifiée. Pas de migration/variable/activation IA ou ClamAV.
- Limites : pas encore de sections H1–H3 dans la **table des matières exportée** ni de numéros de page PDF inventés. Restauration textuelle dans la même édition inchangée.

## [0.42.0] — alpha privée livrée le 9 novembre 2026 (PR #197, CI #284)
### BS-005g #195 — déplacement des parties sans modification du manuscrit
- Ajouté : commandes **↑ Monter / ↓ Descendre** une partie et tous ses chapitres en bloc (même face à une plage sans partie), sans créer de révision ni détacher de chapitres ; bords et parties vides protégés. Liste/sommaire se rechargent avec l'ordre réel.
- Ajouté : PATCH privée de déplacement, ACL OWNER/EDITOR, Origin, édition actuelle, `expectedOrderToken`, verrou et transaction Serializable ; repositionnement SQL en deux phases évitant les collisions d'unicité, y compris avec chapitres retirés, audit sans contenu, conflits explicites 409. Tests unitaires/HTTP E2E pour invariants, ordre aller-retour et révisions intactes.
### BS-005h #196 — navigation du Studio et scroll bureau/mobile
- Corrigé : Studio fixé au viewport dynamique avec **défilements indépendants** du sommaire, de l'éditeur et de l'intelligence éditoriale ; contexte latéral compact/défilable, onglets accessibles, suppression de l'espace vide au bas du scroll global. Hamburger et tiroirs exclusifs mobile, gestes tactiles, zoom/hauteur et thèmes conservés.
- Ajouté : explication actionnable si aucun vrai titre H1–H3 n'existe dans le chapitre (style « Normal » ≠ titre), lien protégé vers le sommaire global. Tests de contrat UI/scroll et E2E mobile prévus ; pas de sections inventées ou de mutation du contenu.
- **LIVRÉ** : E2E propriétaire BON, CI #284 SUCCESS, snapshot Neon `snap-tiny-forest-bfnyly58` créé avant fusion, `main` `dee257b8`, Vercel READY `dpl_Cwyymd2gHXLeVt8vP1HvV7Tssaep`, santé/version 200 DB ready, verrou production-only restauré. [Journal réel](docs/deployments/2026-11-09-v0.42.0-alpha.md). Aucune migration, aucun fournisseur IA/ClamAV activé.

## [0.41.0] — alpha privée livrée le 9 novembre 2026 (PR #193, CI #280)
### BS-005f #192 — Parties persistantes et sommaire hiérarchique
- Ajouté : métadonnées `ManuscriptPart` par manuscrit et rattachement `Chapter.partId` nullable, migration SQL additive et FK composite anti-rattachement à une autre édition. Les anciens chapitres demeurent sans partie ; ordre et révisions inchangés.
- Ajouté : création, renommage et suppression **uniquement des parties vides** ; affectation/détachement d'un chapitre, refus 409 si la partie ne formerait plus une suite de chapitres consécutifs, y compris lors d'un déplacement. Appels privés, OWNER/EDITOR, Origin, préconditions d'édition, transaction sérialisable et audit sans prose.
- Ajouté : panneau de gestion, sommaire global **Partie → Chapitre → titres H1/H2/H3** et repères de parties dans le volet Manuscrit du Studio ; vues FR/EN, mobile, thèmes, notifications explicites. Les autres chapitres et parties non affectés restent visibles.
- Modifié : copier un ouvrage et créer une édition copient leurs parties avec de **nouveaux UUID**, en conservant les groupes existants. Un chapitre retiré est détaché avant restauration ; la suppression d'une partie ne supprime jamais ses chapitres.
- QA : tests de continuité et de copie immuable, E2E PostgreSQL HTTP multi-tenant, anti-CSRF, préconditions, duplication/édition et non-régression sur la séquence des révisions ; CI `book-parts:check`, gate documentaire et revue mobile propriétaire.
- Non inclus : composition/numérotation automatique dans les exports, déplacement de parties entières, sous-parties, restauration des parties depuis les snapshots historiques (snapshot v1 sans métadonnées de parties), sécurité ClamAV ni analyse IA externe. **E2E propriétaire BON**, CI #280 SUCCESS, snapshot Neon `snap-lively-pond-bf59cpah` avant fusion, `main` `205522a`, Vercel `dpl_CPQGJe6P3FNvit3RiQYpqohEUxvJ` READY et sondes 200 DB ready. **ClamAV OFF**. [Journal](docs/deployments/2026-11-09-v0.41.0-alpha.md).

## [0.40.0] — alpha privée livrée le 9 novembre 2026 (PR #190, CI #274)
### Sommaire global du livre et navigation aux sections sauvegardées
- Ajouté : sur la vue d'ensemble, un **sommaire transversal** liste tous les chapitres actifs de l'édition courante. Déplier une ligne charge uniquement les titres H1–H3 enregistrés, avec indentation, filtre et pagination de 60 titres, sans télécharger les paragraphes entiers dans cette vue.
- Ajouté : lien direct vers une section précise du Studio, ancré par **numéro ordinal de titre + révision sauvegardée**. Si la révision a changé ou si un brouillon local attend restauration, la navigation automatique est suspendue avec un avertissement ; aucune transaction d'édition ni écrasement.
- Sécurité : GET privé `/api/v1/books/{bookId}/chapters/{chapterId}/outline`, ACL membre workspace, livre non archivé, chapitre actif de la dernière édition, dernière révision exacte, `Cache-Control: private,no-store`, pas de texte hors titres. Refus 401/404/400/503 ; pas de mutation ni appel IA.
- UX : FR/EN, clavier, mobile, clair/sombre ; chargement et erreurs explicites, aucun plafond masqué à 60 titres. Tests unitaires d'ordres/filtrage/limites et HTTP E2E PostgreSQL de permissions, confidentialité, pagination, archivage et dernière révision.
- Aucune migration, secret, bucket, activation ClamAV, moteur de diagnostic IA ou parties persistantes. **E2E propriétaire BON**, CI #274 SUCCESS, snapshot Neon `snap-cool-leaf-bfuba2fm` pris avant la fusion dans `main` (`3ecb8c9`), Vercel `dpl_4vK7iFvxaZTqAcijyAwY1LV3HUdL` READY, sondes health/version 200. Voir `docs/deployments/2026-11-09-v0.40.0-alpha.md`.

## [0.39.0] — alpha privée livrée le 9 novembre 2026 (PR #186, CI #270)
### BS-005d #185 — Studio mobile et accès direct à l'intelligence éditoriale
- Corrigé : à ≤760 px, `.studio-sidebar{display:flex}` écrasait le masquage mobile antérieur. La colonne Manuscrit restait visible (248 px) et réduisait le Studio à une bande étroite. Sous 900 px, la barre est désormais cachée par défaut et le hamburger de 44 px l'ouvre en tiroir flottant, en gardant les onglets Chapitres/Sections, les ⋯, le focus, les safe areas et la protection des brouillons.
- Ajouté : accès **direct** au panneau droit « Intelligence éditoriale » par bouton étincelles dans la topbar des téléphones/tablettes ; tiroir non destructif avec fond, fermeture/Escape, focus et exclusivité des tiroirs gauche/droit. Document et ruban gardent la largeur utile.
- Ajouté : premiers **repères éditoriaux locaux** (mots, paragraphes non vides, titres et alerte de paragraphes >180 mots) actualisés sur le document courant ; ces indicateurs ne sont **pas** une analyse générative, aucun appel au fournisseur IA et aucune transmission de prose.
- Tests CSS/mobile et métriques, gate documentaire, QA Android propriétaire obligatoire. Aucune migration/API/secret ni activation ClamAV. Attente CI finale et `E2E v0.39.0-alpha BON` avant fusion et production.

## [0.38.0] — alpha privée livrée le 9 novembre 2026 (PR #184, CI #265)
### BS-005c #183 — sommaire dynamique des sections H1–H3 dans le Studio
- La barre latérale du Studio, y compris via hamburger mobile/tablette, dispose d'onglets **Chapitres** et **Sections**. Le premier conserve toutes les actions contextuelles ⋯ et la navigation existante ; le second construit localement un sommaire hiérarchique depuis les véritables titres ProseMirror H1/H2/H3 du **chapitre courant**, y compris les brouillons locaux, sans appel IA/serveur.
- Recherche/filtrage Unicode par titre, indentation selon niveau, indication du nombre réel de résultats ; affichage borné à 300 titres avec avertissement explicite et filtre pour retrouver les autres, sans découper ou tronquer le document.
- Un clic sur une section vérifie la validité de son ancre et déplace uniquement la sélection/viewport dans l'éditeur (transaction `docChanged=false`) : aucune révision, mutation, autosave ou transmission de prose. Fonctionne en lecture seule, avec le menu mobile jusqu'à 900px, FR/EN et thèmes clair/sombre.
- Tests unitaires (H1–H3, Unicode, marques, positions, navigation immuable, >300 sections et filtres), UI et documentaire prépublication. Pas de migration/API/secret/worker ni activation ClamAV.


## [0.37.0] — alpha privée livrée le 9 novembre 2026 (PR #181, CI #261)
### BS-005b #179 — Recherche plein texte dans un ouvrage, avec pagination
- Depuis la fiche d'ouvrage ou le Studio, **Rechercher dans ce livre** affiche les résultats des seuls chapitres actifs et des dernières révisions **sauvegardées** de ce livre ; pas de brouillons, autres workspaces, éditions historiques, archives ni chapitres retirés. La recherche globale est conservée.
- GET /api/v1/search étendu avec bookId facultatif et offset strict (multiples de 30, ≤30000). Requête ILIKE paramétrée à métacaractères littéraux, ordre déterministe, 30 résultats par page + hasMore/nextOffset et extraits courts, 401/404/400 contextuels, cache privé. UI FR/EN avec recherche ciblée, chargement des pages suivantes sans perdre les précédentes même si le réseau échoue.
### Mobile UX #180 — menu hamburger supérieur gauche du workspace
- Les menus gauche auparavant cachés à ≤760px sont désormais consultables depuis un bouton **☰ de 44 px en haut à gauche** sur Bibliothèque, vue d'ensemble ouvrage, Archives et Recherche. Le même contenu desktop, y compris longue liste des chapitres et actions contextuelles, est présenté en drawer responsive avec croix, backdrop, Escape, focus trap, retour du focus et safe area iOS.
- Hamburger déjà présent dans le Studio renforcé à 44 px, focus, clavier, scroll du sommaire et mode concentration ; accès à la recherche de tous les chapitres depuis la colonne et le menu d'affichage, sans contourner l'alerte de brouillon non sauvegardé.
- Tests de pagination/ACL (35 chapitres), tests de contrat nav mobile et gate documentaire prépublication. Pas de nouvelle migration, secret, fournisseur IA ni activation ClamAV.


## [0.36.0] — alpha privée livrée le 8 novembre 2026 (PR #177, CI #254)
### BS-005a #176 — recherche et remplacement local du chapitre
- Studio : bouton ⌕ visible sur ordinateur/mobile, Ctrl/Cmd+F/H, panneau FR/EN, recherche littérale Unicode dans les segments de texte du chapitre ouvert, option sensible à la casse, compteur, navigation et sélection. Les lecteurs peuvent rechercher, seuls les éditeurs modifient.
- Remplacer une occurrence, ou remplacer toutes les occurrences **après confirmation du nombre exact** ; refus si plus de 500 correspondances, chaîne substitution ≤1000 caractères sur une ligne, aucune regex ni mutation des nœuds de style adjacents. Une transaction candidate intégralement validée contre la taille/complexité du schéma avant dispatch, un seul Undo, retour autosave/versionnement existant avec statut Enregistré.
- Recherche uniquement côté navigateur, aucun endpoint de recherche ou fuite de prose vers un autre service ; vérifications de conflits, offline, brouillon en récupération, limite éditeur 2 MiB sans troncature. Tests unitaires ProseMirror et CI finale. Documentation guide/design/OpenAPI/QA/ops/release/roadmap prépublication ; ClamAV OFF.


## [0.35.0] — alpha privée livrée le 8 novembre 2026 (PR #174, CI #248)
### BS-004i #173 — fusion NON destructive de deux chapitres courants
- Action « Fusionner avec un autre chapitre… » depuis les menus ⋯ du sommaire et Studio, choix/recherche d'un deuxième chapitre actif, titre personnalisable, confirmation sur les originaux conservés, toasts FR/EN, mobile et clavier.
- Un chapitre **nouveau** est ajouté en dernière position, révision 0, contenant les blocs ProseMirror complets des **dernières révisions sauvegardées** du premier chapitre suivi du deuxième. Attributs/marques/lignes pris en charge préservés, contenu non tronqué, empreinte recalculée, statut du livre revient DRAFT.
- Les deux sources, leurs historiques, commentaires, snapshots, imports, objets Supabase et attestations antivirus ne sont jamais supprimés, déplacés ni copiés vers le chapitre fusionné. API sécurisée session/workspace OWNER/EDITOR, Origin anti-CSRF, transaction Serializable et verrou livre, préconditions d'édition et des deux révisions, operationId idempotent et audit IDs + hash seulement.
- Plafonds du validateur réel : 500 chapitres et document combiné ≤2 MiB / 20 000 nœuds, refus 422 sans troncature. Tests unitaires et HTTP E2E PostgreSQL, guide/design/OpenAPI/QA/ops/release/roadmap mis à jour AVANT publication. ClamAV OFF.


## [0.34.0] — alpha privée livrée le 8 novembre 2026 (PR #171, CI #243)
### BS-004h #170 — copier le dernier chapitre sauvegardé dans un autre livre du même espace
- Commande « Copier dans un autre livre… » sur le menu contextuel de chapitre. Sélecteur privé des ouvrages modifiables du **même workspace**, recherche titre bornée, réponse limitée à 50 résultats avec signal hasMore, refus des destinations hors espace ou archivées.
- Nouveau chapitre indépendant en fin de l'édition courante du livre choisi, révision 0 reproduisant exactement le JSON/texte/hash de la dernière version enregistrée du chapitre source. Source, snapshots et commentaires intacts ; destination repasse en DRAFT.
- API privée GET de destinations et POST transactionnelle, membership OWNER/EDITOR sur les deux livres, Origin CSRF, deux verrous livres dans l'ordre UUID et transaction Serializable, contrôles concurrents, idempotence operationId, audit sans prose, plafonds 500 chapitres et 20 MiB sans troncature.
- Modale FR/EN mobile/clavier, avertissements brouillons, sélection par recherche, toasts contextualisés et navigation vers la copie ; **aucune** source Supabase, fichier, commentaire, historique, permission ou attestation antivirus recopiés. Tests unitaires et E2E PostgreSQL multi-tenant, docs prépublication. ClamAV OFF.


## [0.33.0] — alpha privée livrée le 8 novembre 2026 (PR #168, CI #235)
### BS-004g #167 — duplication sûre d'un chapitre courant
- Menu ⋯ des chapitres : **Dupliquer ce chapitre…**, nouveau titre, confirmation des exclusions, FR/EN, mobile et clavier. La copie indépendante est ajoutée à la fin du manuscrit avec un nouveau UUID et révision 0.
- JSON structuré, texte et hash exacts de la dernière révision **sauvegardée** ; original et snapshots inchangés. Aucun héritage de commentaires, ancrages, imports, source Supabase, historiques, droits ou attestations antivirus. Statut du livre réinitialisé à DRAFT.
- API privée POST transactionnelle, session/workspace OWNER-EDITOR, CSRF, expectedEditionId/expectedRevision/expectedChapterUpdatedAt, verrou FOR UPDATE, Serializable, audit sans prose et opération UUID idempotente : replay 200 sans seconde copie. Limite 500 chapitres, 20 MiB, échecs 409/422 sans perte.
- Tests unitaires, E2E HTTP PostgreSQL multi-tenant et documents guide/API/design/QA/ops/release/roadmap actualisés dans la PR avant publication. ClamAV OFF.


## [0.32.0] — alpha privée livrée le 8 novembre 2026 (PR #165, CI #229)
### BS-004f #164 — dupliquer un ouvrage sans transférer les sources
- Nouvelle commande « Dupliquer le livre… » sur la fiche et dans les menus contextuels de la bibliothèque. Titre personnalisable, explications sur les brouillons non enregistrés et le périmètre de la copie, FR/EN mobile et toasts contextualisés.
- Nouveau livre indépendant créé en brouillon avec édition 1 et nouveaux IDs de chapitres à révision 0 ; contenu du dernier enregistrement des chapitres actifs de l'édition courante, type/langue/ordre conservés ; original intact.
- Aucune reprise de fichiers Supabase Storage, sources importées, scans/attestations, anciens snapshots, commentaires, anciennes éditions, accès ou validations éditoriales.
- API POST privée sous RBAC, Origin anti-CSRF, transaction Serializable + verrou livre, préconditions, audit sans prose, opération UUID idempotente (replay 200), limites 500 chapitres/20 MiB sans troncature. Tests unitaires et HTTP E2E multi-tenant, docs requises avant publication. ClamAV OFF.


## [0.31.0] — alpha privée livrée le 8 novembre 2026 (PR #162, CI #221)
### BS-008e #161 — comparaison de deux révisions enregistrées
- Choix libre de deux versions d'un chapitre depuis Historique, comparaison réelle des mots et ponctuations avec segments conservés/ajoutés/supprimés, compteurs et auteurs/dates.
- Algorithme LCS borné, optimisé par préfixe/suffixe communs : aucune troncature ou estimation fallacieuse ; HTTP 422 pour les très grands changements. Aperçu reste possible indépendamment.
- API privée GET, chapitre actif et workspace réautorisés ; pas de hash/HTML/IA, texte conservé exactement y compris espaces/retours à la ligne. Historique et versions jamais mutés.
- Interface responsive FR/EN, mode clair/sombre, clavier, légende accessible, messages contextualisés et tests E2E anti-fuites. Tous les documents utilisateur, technique, API, ops, QA, release et roadmap mis à jour avant publication. ClamAV reste OFF.

## [0.30.0] — alpha privée livrée le 8 novembre 2026 (PR #159, CI #216)
### BS-008d #158 — historique des chapitres et restauration ciblée
- Consultation paginée des révisions successives d'un chapitre et aperçu en texte brut sur demande (auteur/date), sans prose dans la liste.
- Restauration explicite d'une version antérieure dans une nouvelle révision, sans toucher à l'historique, avec statut DRAFT et audit auteur/fromSequence/toSequence.
- Sauvegarde du chapitre et restauration sous protection de concurrence ; ancien onglet/hors édition courante refusé, validations RBAC/CSRF.
- Nouvelle interface Historiques dans le Studio, FR/EN, mobile, clavier, fermeture Escape et toasts précis ; documents user/API/design/QA/exploitation/roadmap actualisés dans la PR avant publication. ClamAV différé.

## [0.29.0] — alpha privée livrée le 8 novembre 2026 (PR #156, CI #210)
### BS-008c #155 — restaurer une version historique dans une nouvelle édition
- Nouvelle commande « Restaurer dans une nouvelle édition » depuis Versions & historique : copie exacte des révisions référencées, y compris des chapitres retirés depuis ; nouvelles IDs, numéro d’édition croissant, ancien historique et snapshots intacts.
- API POST privée transactionnelle, contrôle de manifeste/hash stockés, limitation 500 chapitres/20 Mio, RBAC et CSRF, préconditions 409, audit sans manuscrit ; UI FR/EN mobile et toasts contextuels.
- Garde de concurrence sur l’autosauvegarde : impossible d’écrire sur un chapitre qui a basculé dans une édition historique via un onglet ouvert.
- Guide, architecture, OpenAPI, exploitation, QA et roadmap actualisés **avant tout déploiement**. ClamAV toujours désactivé.

## [0.28.0] — alpha privée livrée le 8 novembre 2026 (PR #153, CI #205)
### BS-008b #152 et UI #151 — comparaison non destructive et menus d'ouvrages
- Comparaison de deux éditions d'un livre sur le titre, la position et l'empreinte de la **dernière révision enregistrée** de chaque chapitre actif : nombre de chapitres inchangés, modifiés, renommés, déplacés, ajoutés et absents ; aucun texte manuscrit ni hash brut exposé par cette API.
- Rapprochement conservateur : même position+titre+contenu, empreinte unique puis titre unique. Ne pas inventer de filiation si titre et contenu ont simultanément changé ou si des chapitres sont ambigus. Limite de 350 chapitres actifs par édition.
- Vue d'ensemble > Éditions : sélection de deux éditions, consultation des différences, réponse contextualisée FR/EN, responsive mobile, support réseau faible, lecture seule.
- **Correction de la vidéo utilisateur du 8 novembre** : fenêtres Renommer/Propriétés/Statut/Archiver désormais portalisées dans `document.body` hors des cartes transformées par `transform:translateY` et `overflow:hidden`. Plus de modale écrasée dans la carte ; overlay mobile plein écran, focus et scroll protégés.
- Contrats structurels UI renforcés, tests unitaires du diff et E2E HTTP réels avec permissions multi-tenant, édition identique, contenu modifié, ajout de chapitre, absence de fuite de prose/hash.
- Documentation utilisateur, technique, API, exploitation, QA, release et backlog actualisée **avant** toute livraison. Aucun nouveau schéma SQL, variable ou serveur ClamAV.


## [0.27.0] — alpha privée livrée le 8 novembre 2026 (PR #149, CI #201/#202)
### BS-004f #148 — Éditions distinctes et manuscrit historique consultable
- Catalogue privé des éditions d'un même ouvrage (numéro, langue, chapitres actifs et édition courante), accessible à tout membre autorisé.
- OWNER/EDITOR : création atomique d'une nouvelle édition depuis les **dernières révisions enregistrées** des chapitres actifs. Nouveaux identifiants/versions initiales ; conservation intacte de l'ancienne édition, révisions, commentaires et snapshots historiques. Statut du livre réinitialisé à DRAFT.
- Historique : consultation en **lecture seule** de la structure et du texte des chapitres d'éditions précédentes ; le routage de l'éditeur reste limité à l'édition courante.
- Protection de concurrence `expectedEditionId` + `expectedUpdatedAt`, transaction Serializable, anti-CSRF, RBAC par workspace, audit sans prose, copie bornée à 500 chapitres et 20 MiB pour l'opération synchrone.
- UI responsive FR/EN avec fenêtre de création explicite, historique défilant et toasts contextuels. Tests E2E vérifiant que le texte historique et les snapshots demeurent accessibles après création.
- Aucun schéma SQL ni variable d'environnement nouvelle. Documentation complète dans la PR **avant** déploiement ; ClamAV réel non installé.


## [0.26.0] — alpha privée livrée le 8 novembre 2026 (PR #146, CI #196/#197)
### BS-004e #145 — Progression réelle du manuscrit dans la vue d'ensemble
- Indicateurs par livre, lecture privée : chapitres actifs et retirés, chapitres avec texte / sans texte, proportion de chapitres contenant du texte, révisions enregistrées et versions nommées.
- Dernier chapitre modifié et dernière révision enregistrée, liens directs vers les chapitres et versions. Badges « Texte enregistré » / « Pas encore de texte » sur chaque chapitre.
- Requêtes Prisma et SQL de statut du **dernier contenu enregistré** par chapitre ; aucune prose, chemin source ou URL privée n'est renvoyé. Permissions de workspace vérifiées avant agrégation et endpoint GET sans cache.
- Pour la confidentialité/performance : le serveur n'envoie jamais le texte des chapitres au tableau de bord. Les indicateurs restent indisponibles sans bloquer l'ouverture ou l'édition d'un livre en cas d'incident statistique.
- UI responsive FR/EN, thèmes, accessibilité ; tests unitaires du calcul de proportion et E2E HTTP multi-tenant / sauvegardes / snapshots ; aucune migration SQL ni variable supplémentaire.
- Toute documentation préparée et testée **avant** publication ; ClamAV réel non installé et P0 sécurité ouverts.


## [0.25.0] — alpha privée livrée le 8 novembre 2026 (PR #143, CI #192/#193)
### BS-004d #141 — Import indépendant et pilotage éditorial
- Sélecteur d'import indépendant des 24 premières cartes : recherche de titre, pagination de 20, rôles OWNER/EDITOR exclusivement.
- Paramètre d'API editable=1 avec filtre de permission dans Prisma, compteurs et curseurs liés aux critères.
- Tableau de bord des six étapes éditoriales et archives, indicateurs de tous les livres accessibles, raccourcis de filtre.
- UI responsive et accessible, messages contextualisés FR/EN, tests de permissions, pagination et statistiques.
- Documentation complète obligatoire avant publication ; aucune migration SQL, variable de production ni activation ClamAV.


## [0.24.0] — alpha privée livrée le 5 novembre 2026 (PR #140, CI #188/#189)
### BS-004c #138 — Bibliothèque paginée et filtrée
- Bibliothèque SSR : première page limitée à 24 ouvrages ; total global et compteurs de rédaction/relecture exacts, indépendants des cartes chargées.
- API `GET /api/v1/books` étendue : recherche serveur sur titre (80 caractères), filtres type/statut, tri récent ou alphabétique, pagination keyset et curseur de portée (limite 1–100, compatibilité archives).
- Contrôles membership multi-tenant dans toutes les requêtes, 400 pour curseur obsolète/filtre invalide, pas de contenu manuscrit dans la liste ; index SQL existants conservés.
- UI mobile/desktop : filtres FR/EN accessibles, états vides, messages contextualisés, compteur de résultats et bouton « Afficher davantage », absence de rechargement complet pour filtrer.
- Tests unitaires de parsing et curseur ; E2E API permissions, doublons, total et filtres ; CI release documentaire obligatoire.
- **Aucune migration Prisma, variable Vercel ou activation ClamAV**.


## [0.23.0] — alpha privée livrée le 5 novembre 2026 (PR #137, CI #183/#184, Vercel READY)
### BS-004b #136 — Propriétés des ouvrages et progression éditoriale
- Dans les menus ⋯ des livres : modifier le type d'ouvrage et la langue de référence FR/EN, sans modifier le manuscrit, les révisions, les sources ni les éditions.
- Étapes éditoriales contrôlées DRAFT → WRITING → REVIEW → APPROVED → PRODUCTION → PUBLISHED (avec retours autorisés par les règles métier), statut déclaré manuellement et non publication publique.
- API `PATCH /api/v1/books/[bookId]` actions `properties` et `status` avec RBAC OWNER/EDITOR, CSRF, transaction Serializable, conflit HTTP 409, transition interdite 422 et audit.
- Cartes de bibliothèque et vue d'ensemble actualisées, formulaire contextuel accessible FR/EN, toasts contextualisés.
- Tests HTTP E2E cross-tenant, mauvais type/langue, origine, conflit, transitions interdites et livre archivé. **Aucune nouvelle migration SQL ni variable Vercel.**
- Documentation utilisateur/API/technique/exploitation/QA/changelog/backlog livrée dans la même PR avant toute publication.


## [0.22.0] — alpha privée livrée le 5 novembre 2026 (PR #134, CI #179/#180, Vercel READY)
### BS-004 #5 — Réorganisation non destructive des chapitres
- Monter/descendre un chapitre dans la vue d'ensemble et la navigation gauche de l'éditeur via les menus ⋯, clavier et mobile.
- API `PATCH /api/v1/books/[bookId]/chapters/reorder` RBAC OWNER/EDITOR, CSRF, token optimiste SHA-256 sur identifiants/positions, transaction Serializable avec audit ; 409 sur structure modifiée ailleurs.
- Restauration de chapitre retiré toujours en fin de manuscrit afin d'éviter une collision de position ; aucune modification de texte, révision ou snapshot.
- Tests unitaires et parcours HTTP E2E avec mauvais tenant, CSRF, conflit, récupération, état intact ; pas de migration Neon.


## [0.21.0] — alpha candidate (NON DÉPLOYÉE)
### #131 — travail ClamAV isolé et attesté (#126)
- M2M et le bail de travaux de scan Neon, téléchargement privé Supabase signé, worker hors Vercel, résultat HMAC.
- Statut SCAN_PENDING_PROMOTION après un résultat sans détection ; aucune source déclarée SCANNED_CLEAN avant sa promotion immuable.
- Fichiers rejetés bloqués même sans mode strict, contrôles conservés OFF tant que la chaîne réelle n'est pas validée.


## [0.20.0] — alpha candidate (NON DÉPLOYÉE)
### BS-010a4a — intents antivirus durables (#129, #126)
- Génération UUID renouvelée à chaque confirmation de source, invalidant les anciens jobs.
- File de scan append-only Neon opt-in sous `BOOKSTUDIO_SOURCE_SCAN_QUEUE_ENABLED` désactivé par défaut, taux limité à 30 requêtes par heure/ouvrage.
- Révocation des jobs précédents lors d'une nouvelle confirmation ou suppression source ; aucun verdict `SCANNED_CLEAN` fabriqué.
- Invariants de concordance job/génération testés ; migration SQL additive sans lecture des manuscrits.
- Le worker M2M réel, l'analyse ClamAV attestée, l'isolement et la quarantaine restent non livrés.


## [0.19.0] — alpha candidate (NON DÉPLOYÉE)
### BS-UX — gestion et navigation des chapitres (#127)
- Suppression **réversible** de chapitre, restauration depuis vue d’ensemble, RBAC OWNER/EDITOR, origine CSRF, audit et jetons de concurrence ; historique des révisions et commentaires intact.
- Exclusion de la liste active et de la recherche, snapshots anciens conservés et restauration de versions refuse les chapitres retirés sans rétablissement préalable.
- Menus ⋯ pour chaque chapitre dans les deux navigations et dans la vue d’ensemble, clic droit et Shift+F10 sur les objets éditoriaux, menu rendu hors zones scrollables avec placement dans le viewport.
- Navigation Manuscrit scrollable et subtile, tiroir mobile des chapitres, accès Vue d’ensemble en une touche, actions tactiles et raccourcis clavier avec aide FR/EN.
- Migration Prisma additive `20261104164000_chapter_soft_delete` ; nouvelles API `DELETE chapter`, `POST restore`, `GET trash` ; tests ACL / CSRF / conflit et conservation.


## [0.18.0] — alpha candidate (NON DÉPLOYÉE)
### BS-010a3 — source backups isolés (#124, #104)
- Versions binaires append-only par UUID avec SHA-256, manifeste HMAC signé et restauration vérifiée vers un nouveau chemin privé exclusivement.
- Tests synthétiques : corruption, mauvais ID/clé, symlink, permission, non-écrasement, inventaire, fichiers volumineux.
- Composant hors Vercel, non raccordé aux sources client et sans preuve de réplication distante ; pas encore un backup de production.


## [0.17.0] — 2026-11-04 (production alpha privée)
### BS-010a2 — Adaptateur ClamAV isolé, première tranche de #104 (#120)
- Nouveau worker Python hors Vercel qui réalise une copie privée exclusive du fichier source, calcule son empreinte SHA-256 sur les octets réellement analysés et contrôle taille, symlinks et mutation pendant la copie.
- Invocation du binaire ClamAV local à chemin absolu, sans shell ni sortie brute dans les logs ; identité du moteur, fraîcheur du fichier de signatures quotidien (48 h), délai maximal et traitement explicite des erreurs. Les archives chiffrées ou dépassant les limites d'inspection déclenchent une alerte plutôt qu'un faux succès.
- Le fichier temporaire est supprimé après verdict. Réponses limitées au statut, code, empreinte, taille, version du scanner et date ; aucun texte ou chemin manuscrit.
- Tests contractuels hors ligne et recette E2E opt-in avec moteur ClamAV **réel** et fichier EICAR dans un bac à sable ; CI simulée ne vaut pas attestation de sécurité réelle.
- Correction du parcours HTTP E2E : la version attendue provient désormais du `release.json` de la branche testée, sans constante obsolète après chaque montée de version.
- **Non livré :** worker déployé, accès Supabase, queue Neon, quarantaine physique, preuve de backup/restauration, signature de verdict et activation du mode strict. La production v0.17.0-alpha conserve `BOOKSTUDIO_REQUIRE_SCANNED_SOURCES=false` ; ce code isolé ne modifie pas la sécurité effective des manuscrits.

### Livraison en production
- Propriétaire : **E2E v0.17.0-alpha BON** avant fusion de la PR #121. Commit de `main` : `1f8829a3b0217f76d48ac22eb047a9e36a6e05e9`. CI `test-and-build` SUCCESS sur le SHA `ca7dc3970e5a3c6d587ee94c6155f7f63e36f5f4` (run #154, ID `41799455869`). La CI simule ClamAV ; la validation propriétaire du banc réel ne produit pas d'attestation machine consultable dans ce dépôt.
- Snapshot Neon préalable : `snap-spring-dust-bf779nwi` ; aucune migration SQL ajoutée.
- Déploiement Vercel production `dpl_3N9Nwwz8qNiJmbow4pPAgovSvCVV` **READY le 2026-11-04T08:32:33.841Z**, alias `bookstudio-ai.dtsc-platform.com`. `/api/health` HTTP 200, base `ready`, `/api/version` HTTP 200, version `0.17.0`, commit `1f8829a3b021`. Aucune erreur runtime détectée dans la fenêtre de contrôle.
- Déclenchement Git auto annulé par l'Ignored Build Step ; déploiement Git ciblé `main` uniquement. Verrou `exit 0` restauré, previews Vercel désactivées, SSO conservé. Journal : `docs/deployments/2026-11-04T08-32-33Z_v0.17.0.md`.
- Aucun tag Git annoté `v0.17.0` n'a été créé ni vérifié ; `release.json.gitTag` reste une étiquette applicative.

## [0.16.0] — 2026-11-04 (production alpha privée)
### Correction P0 PDF — 13 chapitres (#115)
- La version 0.15.1 gérait les lettres françaises, mais pas certains symboles présents dans les manuscrits. Le snapshot de 13 chapitres contient notamment U+2192 (flèche droite), absent du test initial.
- Polices Noto Sans Symbols 2 et Noto Sans Symbols classique (licence OFL) embarquées et figées, fallback FontKit et tests couvrant les codes Unicode observés sans enregistrer le texte privé.
- Si un glyphe demeure absent, réponse contrôlée mentionnant uniquement son code Unicode et son numéro de chapitre. Pas de contenu du manuscrit dans les erreurs, ni de PDF tronqué.
### UI/UX — Toasts globaux (#116)
- ToastProvider global clair/sombre, FR/EN, types succès/échec/avertissement/information, déduplication, limite 3, fermeture clavier, aria-live et réduction des animations.
- Messages contextualisés pour export, versions, recherche, livres, chapitres, transferts Supabase, imports DOCX, commentaires, authentification et alertes d’autosauvegarde.
- Aucune notification répétée à chaque frappe ; les erreurs de formulaire et les avertissements importants restent également visibles dans la page.
### Gouvernance
- Tests PDF 13 chapitres et UI globale, CI complète, recette E2E propriétaire v0.16.0-alpha BON avant fusion.
- Aucun changement SQL. Antivirus/quarantaine et restauration binaire sécurisée restent non livrés (#104).

### Livraison en production
- Propriétaire : **E2E v0.16.0-alpha BON** avant la fusion de la PR #117. Commit de `main` : `96ec229b83ffe9b5dc7d3aefaee1a387d72d6871`. CI `test-and-build` SUCCESS pour le SHA de PR `0235f1178d0d6699446ad42303db7c0ecdaffc43` (run `41792553979`).
- Snapshot Neon préalable : `snap-muddy-brook-bfk11jxs` ; aucune nouvelle migration SQL.
- Vercel production READY le **2026-11-04T08:07:06.965Z** : `dpl_8NQ7xaAr9cqgqvaD3tMBb5BvnZcv` sur `bookstudio-ai.dtsc-platform.com`. `/api/health` HTTP 200, base `ready`, `/api/version` HTTP 200, version `0.16.0`, commit `96ec229b83ff`.
- Le déclenchement automatique a d'abord été annulé par l'Ignored Build Step. Un déploiement Git ciblé sur le même SHA `main` a été réalisé, puis le verrou `exit 0` rétabli et les previews maintenues désactivées. Journal : `docs/deployments/2026-11-04T08-07-06Z_v0.16.0.md`.
- Aucun tag Git annoté `v0.16.0` n'est attesté dans cette livraison ; le champ de version ne prouve pas l'existence d'un tag.


## [0.15.1] — 2026-11-04 (production alpha privée)
### P0 — PDF Unicode et export mobile contrôlé (#111)
- Cause racine `EXPORT_UNSUPPORTED_GLYPHS` : les polices PDFKit intégrées Times/Helvetica/Courier limitaient tous les titres et les chapitres au codage WinAnsi ; **un seul caractère hors liste** entraînait l'échec de tout le PDF. La limite n'était pas liée aux 13 chapitres.
- Remplacement du garde-fou WinAnsi par une sélection des glyphes disponibles dans des polices IBM Plex Sans OFL embarquées localement, épinglées `@fontsource/ibm-plex-sans@5.2.8`. Gestion des espaces typographiques et lettres/ponctuation françaises, ainsi que des alphabets complémentaires couverts ; les glyphes absents continuent à être refusés explicitement au lieu d'une substitution silencieuse.
- Régression PDF sur **13 chapitres**, U+202F, accents/ponctuation française, caractères grecs ; tests DOCX/Markdown conservés. Le PDF est généré depuis le snapshot immuable, sans nouvelle limite arbitraire liée au nombre de chapitres.
- Le menu export ne navigue plus vers une URL d'erreur JSON brute : la réponse est vérifiée puis le fichier est téléchargé via blob, avec messages FR/EN contextualisés et conseil d'utiliser DOCX si le caractère rare reste non couvert.
- Aucune transmission à une IA ; polices embarquées hors réseau, jamais transmises via un appel externe. Titre et contenu préservés ; les styles éditoriaux pris en charge restent limités.
- Ne pas fusionner ni déployer avant recette propriétaire E2E v0.15.1-alpha BON.


### Livraison en production
- Propriétaire : **E2E v0.15.1-alpha BON**, PR #112 fusionnée, `main` SHA `d313cbdec63d08025e8b43c01150d710068fd1e5` et CI GitHub `test-and-build` SUCCESS.
- Snapshot Neon `snap-icy-surf-bfl92n3w` créé avant fusion. Aucune migration SQL nouvelle (5 migrations Prisma existantes).
- Vercel production READY le **2026-11-04T01:45:54.641Z** : `dpl_4dLYMczsyhSNeEYMZkTfxH9NQFzv`, `bookstudio-ai.dtsc-platform.com`. Santé et version HTTP 200 : `0.15.1-alpha`, base `ready`.
- Build `prisma migrate deploy → prisma generate → next build` terminé ; ignored-build-step `exit 0` restauré, previews désactivées. Journal : `docs/deployments/2026-11-04T01-45-54Z_v0.15.1.md`.
- Aucun tag Git annoté `v0.15.1` n'a été créé/vérifié. Le champ `gitTag` est une étiquette de version, pas une preuve de tag publié.

## [0.15.0] — 2026-11-04 (production alpha privée)
### BS-010a1 — Traçabilité du contrôle de sécurité des manuscrits (#109)
- Après confirmation réelle du stockage Supabase, chaque source reçoit un **statut de sécurité UNSCANNED** dans Neon. Ce statut signifie **non analysé par antivirus** ; confirmer le transfert ou reconnaître le type MIME n'est jamais une preuve d'absence de malware.
- La base `source_security_records` conserve le livre, la source, les métadonnées et l'auteur de la confirmation, et prévoit des champs d'empreinte et d'identité du scanner **non renseignés sans preuve**. Migration Prisma additive ; les fichiers historiques sans ligne sont considérés UNSCANNED.
- L'UI des fichiers sources affiche le statut réel en FR/EN pour chaque manuscrit ; confirmation de transfert et messages détaillés sont rectifiés.
- Mode strict **opt-in**, `BOOKSTUDIO_REQUIRE_SCANNED_SOURCES=false` par défaut : s'il est activé, refuser signatures de téléchargement et importation DOCX non certifiées avec HTTP 423 ; exige SCANNED_CLEAN **plus** empreinte SHA-256, version de scanner et horodatage valides. Aucune action utilisateur ne peut déclarer un fichier propre.
- La reconfirmation du stockage remet le statut à UNSCANNED et efface les éventuelles preuves devenues obsolètes. La suppression source supprime aussi le statut.
- Tests unitaires des politiques, workflow E2E et recette sur Neon isolée. Aucun téléchargement binaire dans les fonctions Vercel et aucune nouvelle clé côté navigateur.
- **Non livré :** antivirus opérationnel, isolation physique en quarantaine, worker de scan, sauvegarde/restauration démontrées. Ne PAS activer le mode strict en production avant livraison du scanner isolé (#104).


### Livraison en production
- E2E propriétaire v0.15.0-alpha BON ; PR #110 fusionnée, SHA `018a9dbd78deeaf2120d8e3bf55accc9cb10dd69`, CI SUCCESS, snapshot Neon `snap-fancy-king-bfcnyg35`.
- Vercel `dpl_572uAMaGuwvqVzWNrsvSzF7KE8Rr` READY le 2026-11-04T01:17:25.427Z, santé/version HTTP 200. Le moteur antivirus réel demeure non livré.

## [0.14.0] — 2026-11-04 (production alpha privée)
### P0 — Importation DOCX complète, sans limite artificielle de 200 paragraphes (#105)
- **Cause corrigée** : l'ancienne prévisualisation s'arrêtait silencieusement après 200 paragraphes ou 100 000 caractères, bloquant ensuite l'import. Le texte simple du fichier Supabase existant est désormais lu dans son intégralité **à l'intérieur des plafonds de sécurité ZIP/XML**, sans réupload ni découpe silencieuse.
- Fenêtre de lecture paginée (**24 blocs visibles par page**) pour conserver la fluidité mobile ; le nombre de blocs et caractères indique **tout** le texte analysé, pas seulement la page courante.
- Les paragraphes Word de plus de 9 000 caractères sont conservés en segments consécutifs, sans suppression de caractères ; messages de revue humaine explicites.
- Détection des chapitres sur tout le texte simple, y compris documents > 200 paragraphes, > 100 000 caractères et plus de dix titres ; titres éditables et mode « manuscrit continu ».
- Les chapitres volumineux sont présentés en **parties successives** (suite 2, suite 3…) plutôt que tronqués ; tous les blocs sont conservés dans l'ordre. Bouton de création avec consentement explicite.
- Importation progressive avec les endpoints transactionnels déjà sécurisés, **lots indépendants bornés** (jusqu'à 10 chapitres et 124 blocs/65k caractères par lot). Reprise idempotente tant que le dialogue reste ouvert en cas de connexion faible. La transaction couvre **chaque lot**, pas tout un manuscrit volumineux ; le progrès et les créations partielles sont affichés.
- Les sources Supabase restent privées, l'original inchangé, les droits OWNER/EDITOR appliqués et aucun binaire envoyé aux fonctions Vercel.
- Pas de nouvelle migration SQL ; tests de non-perte >200 blocs/>100k caractères, détection 14+ chapitres, pagination et recette E2E longue.
- Limites **de sécurité** maintenues (20 Mio fichier, 24 Mio XML principal, archive 64 Mio décompressés, ZIP suspect refusé) : un document qui les dépasse est refusé explicitement, jamais considéré comme prévisualisé intégralement.
- Restent non pris en charge fidèlement : tableaux, images, notes et certains objets Word, antivirus et restauration des sources, PDF/OCR. Ne pas assimiler « texte principal entier » à une conversion Word totalement fidèle.


### Livraison de production
- **READY le 2026-11-04T00:13:16.049Z** : Vercel `dpl_Y4GVurcNMiz583se2h5WQ8DgAtiQ`, SHA `90e49efdb5eaeb4286519ab0c7e3ca8974d231c8`, PR #106 fusionnée et CI main SUCCESS, E2E propriétaire « v0.14.0-alpha BON ».
- Snapshot Neon `snap-raspy-moon-bfr60kdq`, aucune migration SQL supplémentaire. Build Vercel `prisma migrate deploy → prisma generate → next build`, quatre migrations déjà appliquées.
- `/api/health` et `/api/version` HTTP 200 ; DB ready, version 0.14.0, commit `90e49efdb5ea`. Ignored-build-step `exit 0` restauré, previews désactivées.
- Journal `docs/deployments/2026-11-04T00-13-16Z_v0.14.0.md`. Tag Git annoté `v0.14.0` non créé.

## [0.13.0] — 2026-11-03 (production alpha privée)
### BS-006c — DOCX multi-chapitres sous contrôle humain (#100)
- Dans la prévisualisation privée DOCX, proposition de deux à dix chapitres selon les titres Word et section introductive éventuelle. Tous les blocs conservés dans leur ordre ; relecture et titres modifiables avant confirmation.
- Action explicite « Créer plusieurs chapitres » et avertissements si segmentation approximative, document tronqué ou trop nombreuses parties. Aucun découpage silencieux ni promesse de fidélité Word.
- Nouveau POST `/api/v1/books/:bookId/import/docx/bulk` : validation des droits OWNER/EDITOR, origine, contenu texte-only, présence du fichier Supabase privé, limites globales et consentement.
- Transaction PostgreSQL unique pour tous les nouveaux chapitres, leurs premières révisions et preuves de provenance ; **tout ou rien**. UUID de lot et clés dérivées stables pour retries sans doublons, audit sans texte brut.
- Réutilisation du schéma v0.12, **aucune migration SQL** ; tests découpage, idempotence et API négatifs, UI FR/EN mobile et thèmes.
- Hors périmètre : tableaux/images/notes/styles Word complets, antivirus, sauvegarde-restauration des binaires, PDF/OCR.


### Déploiement
- **READY le 2026-11-03T20:17:33.826Z** : Vercel `dpl_LahJ2LEMPeE1ocm5iLoNr4gLJ6gE` sur SHA `8b5181e215e1f8bcfeb7a3debf25400d5023b048`, GitHub CI `test-and-build` SUCCESS sur `main`, recette propriétaire « E2E v0.13.0-alpha BON ».
- Snapshot Neon `snap-ancient-cell-bf9w7s06`, sans migration SQL supplémentaire ; pipeline Vercel `prisma migrate deploy → prisma generate → next build`, 4 migrations déjà appliquées.
- `/api/health` et `/api/version` HTTP 200 (base ready, v0.13.0, commit `8b5181e215e1`). Ignored-build-step restauré à `exit 0`, previews désactivées.
- Journal `docs/deployments/2026-11-03T20-17-33Z_v0.13.0.md`. Tag Git annoté `v0.13.0` encore à créer.

## [0.12.0] — 2026-11-03 (production alpha privée)
### BS-006b — Reprise contrôlée d'un aperçu DOCX en nouveau chapitre (#96)
- Dans l'aperçu privé DOCX v0.11, l'auteur OWNER/EDITOR peut relire, saisir le titre du chapitre, confirmer explicitement les omissions, puis créer **un nouveau chapitre** à partir des paragraphes/titres simples reconnus.
- L'import d'un aperçu tronqué est bloqué ; jamais de conversion automatique silencieuse. Les fichiers sources restent privés sur Supabase et les chapitres existants ne sont pas modifiés.
- API POST `/api/v1/books/:bookId/import/docx` : CSRF, membership write, validation source DOCX présente dans le bucket privé, limites 200 blocs/100 000 caractères, nœuds Tiptap sans HTML ni lien exécutif.
- Transaction atomique Chapter + DocumentRevision(0) + ManuscriptSourceImport + audit **sans texte brut**, clé d'idempotence UUID par livre et protection contre les retries sur connexion faible.
- Migration Prisma additive `20261103200000_reviewed_docx_source_imports`; les sources déjà utilisées ne sont plus supprimables via l'API ordinaire (409 SOURCE_IN_USE).
- Tests `pnpm reviewed-docx:check`, HTTP E2E négatifs, recette propriétaire FR/EN et thème. **Aucune promesse de fidélité Word, antivirus ou backup prouvé**.
- La structure multi-chapitre avancée, notes, tableaux, images, styles élaborés et OCR restent dans les travaux à venir.


### Déploiement
- **READY le 2026-11-03T19:56:18.166Z** : Vercel `dpl_8iVxeg4TjeQLQKvPZxdbuEJgbb6F`, SHA `d9388f56c8ae8d38c893bf0fc330f5edee54b612`, GitHub CI `test-and-build` SUCCESS sur `main`.
- E2E propriétaire « v0.12.0-alpha BON » ; snapshot Neon `snap-wispy-surf-bfil8uou`, migration additive `20261103200000_reviewed_docx_source_imports` appliquée.
- **Incident de livraison résolu** : premier déploiement READY sans migration ; second déploiement a appliqué la migration mais son build a échoué faute de Prisma Client généré ; pipeline Vercel corrigé en `prisma migrate deploy → prisma generate → next build`. Troisième déploiement READY et fonctionnel.
- `/api/health` et `/api/version` HTTP 200 (base prête, v0.12.0, SHA `d9388f56c8ae`). Verrou `exit 0` rétabli ; previews Vercel désactivées.
- Journal `docs/deployments/2026-11-03T19-56-18Z_v0.12.0.md` ; tag Git annoté `v0.12.0` encore à créer.

## [0.11.0] — 2026-11-03 (production alpha privée)
### BS-006a — Aperçu de structure DOCX privé avant revue humaine (issue #90)
- Bouton « Prévisualiser DOCX » dans les fichiers sources privés, disponible aux membres lecteurs autorisés ; URL signée temporaire, téléchargement direct navigateur → Supabase sans binaire sur Vercel.
- Inspection locale bornée de l'archive OOXML : taille, nombre d'entrées, budget de décompression, Zip Slip, contenu actif, DTD/entités ; extraction sélective XML seulement.
- Aperçu consultatif des titres/paragraphes et avertissements sur tableaux, notes, images, modifications suivies, champs et liens externes.
- Limite 200 paragraphes/100 000 caractères, statut **fidélité non vérifiée**. Aucun chapitre modifié, aucune transmission à un fournisseur IA.
- Tests ZIP et recette E2E. **Pas de conversion Word fidèle, antivirus ou backup de binaires livré.**


### Déploiement
- **READY le 2026-11-03T19:10:55.816Z** : Vercel `dpl_7iSFt4FVpnUDZd9Ud1dxfTYaehCs`, SHA `91ab14726eb06cb0b5f8233e79ca6dc878ad3eff`, CI main SUCCESS, E2E propriétaire « v0.11.0-alpha BON ».
- Snapshot Neon `snap-wild-king-bfqcfagx`; `/api/health` et `/api/version` HTTP 200 (DB ready, v0.11.0, SHA `91ab14726eb0`). Ignored Build Step remis `exit 0`, previews off.
- Journal `docs/deployments/2026-11-03T19-10-55Z_v0.11.0.md`. **Tag Git annoté v0.11.0 encore à créer**.

## [0.10.0] — 2026-11-03 (production alpha privée)
### UI import de manuscrit visible et iconographie cohérente (issue #86)
- Action « Importer un manuscrit » immédiatement visible dans la bibliothèque, avec dialogue ciblant un ouvrage autorisé et un fichier original ; accès rapide également dans les cartes.
- Espace « Fichiers sources » déplacé en tête de la fiche ouvrage, zone d'envoi avec glisser-déposer, bouton visible et messages d'état ; navigation dédiée vers les sources.
- Tous les transferts utilisent les API sécurisées v0.9 : URL Supabase signée, PUT direct du navigateur, confirmation de taille/MIME côté serveur ; aucune conversion en chapitres n'est promise.
- Système unique d'icônes SVG locales professionnelles (navigation Bibliothèque/Recherche/Archives/Modèles, livre, fichiers, chapitres, versions, commentaires, outils contextuels), contrastes clair/sombre, accessibilité clavier, mobile et FR/EN.
- Tests de contrat UI `pnpm manuscript-ui:check` et recette propriétaire dédiée. **Aucune migration, aucune dépendance iconographique externe.**
- Fonctionnalités NON livrées : import DOCX/PDF converti en chapitres, antivirus/validation binaire, OCR, sauvegarde/restauration des binaires.


### Déploiement
- **READY le 2026-11-03T18:45:20.151Z**, Vercel `dpl_8Rdzs7tfoyyQ4rh3dFFY726AQxEE`, commit `01bad488637244cfe60e4b9a3d32fc9c7d93cd06`, GitHub CI `test-and-build` SUCCESS sur `main`.
- E2E propriétaire « v0.10.0-alpha BON » ; snapshot Neon `snap-little-leaf-bfbnz69h`, aucune migration SQL.
- `/api/health` et `/api/version` HTTP 200 (Neon ready, v0.10.0, SHA `01bad4886372`), verrou Vercel restauré `exit 0`, previews désactivées.
- Journal `docs/deployments/2026-11-03T18-45-20Z_v0.10.0.md` ; tag Git annoté `v0.10.0` encore à créer.

## [0.9.0] — 2026-11-03 (production alpha privée)
### Confirmation serveur des sources (#84)
- Après chaque upload direct vers le bucket privé Supabase, vérification côté serveur de la présence de l'objet, de sa taille effectivement stockée et du type MIME déclaré par Storage ; l'interface ne revendique plus une réussite sur la seule base du PUT.
- Messages d'erreur distincts pour objet manquant, taille et type non conformes ; audit de confirmation sans sauvegarder les secrets ni le binaire.
- Limite Storage de 20 Mio appliquée également au bucket privé ; tests de vérification et E2E v0.9.0-alpha propriétaire validés.
- **Non livré** : analyse du contenu binaire/antivirus, backup/restauration, import DOCX/PDF en chapitres, OCR et accès public.


### Déploiement
- **READY le 2026-11-03T18:21:54.023Z**, Vercel `dpl_BWGkPaaB6EywQvfoagU9Ss4wweGT`, SHA `11a565c0789eb796747b2c3fa9acd1eba80b2e30`, GitHub CI `test-and-build` SUCCESS sur `main`.
- E2E propriétaire « v0.9.0-alpha BON » ; snapshot Neon `snap-flat-surf-bfrln7h5`, aucune migration SQL.
- `/api/health` et `/api/version` : HTTP 200, base prête et version `0.9.0`. Vercel reverrouillé (`exit 0`), previews désactivées.
- Journal : `docs/deployments/2026-11-03T18-21-54Z_v0.9.0.md`. Tag Git annoté `v0.9.0` : **à créer**.

## [0.8.0] — 2026-11-03 (production alpha privée)
### Fichiers sources et Supabase Storage (issue #78)
- Intégration des uploads directs navigateur → Supabase Storage privé \`Uploaded_books\`, sans stockage Vercel ni transit du binaire par fonction Next.
- URLs d'upload éphémères émises après contrôle des droits sur l'ouvrage, lecture/téléchargement/suppression avec contrôle serveur, objets cloisonnés par ouvrage.
- Formats DOCX/PDF/TXT/MD/EPUB/ODT/PNG/JPG/WEBP, limite applicative 20 Mo ; refus de noms dangereux, absence de réécriture silencieuse et messages d'erreur bilingues.
- Aucun \`service_role\` / \`sb_secret_\` côté navigateur : clé uniquement en variable serveur. Bucket Supabase existant conservé privé.
- Nouveau panneau « Fichiers sources » dans la vue de l'ouvrage. Ces sources ne sont PAS encore converties en chapitres, et aucun antivirus/backup de binaires n'est annoncé livré.
- Tests dédiés \`pnpm storage:check\` et recette E2E \`docs/qa/E2E-SUPABASE-STORAGE.md\`.


### Déploiement
- **READY le 2026-11-03T17:45:11.721Z**, Vercel `dpl_wxXxiQY7hShvYNswLF3giPdPrEp7`, commit `ebbcfa600289f56e34de8a9f858dc9347af40c87`, région `pdx1` ; CI `test-and-build` SUCCESS sur `main`.
- E2E propriétaire « v0.8.0-alpha BON » ; snapshot Neon `snap-wild-art-bf10s0al`. Environnement Vercel Production : trois variables Supabase présentes (clé secrète non exposée).
- `/api/health` et `/api/version` HTTP 200 ; base `ready` ; version `0.8.0`, commit `ebbcfa600289`. Ignored Build Step restauré (`exit 0`), previews désactivées.
- Journal : `docs/deployments/2026-11-03T17-45-11Z_v0.8.0.md`. Tag Git annoté `v0.8.0` : **à créer**, non revendiqué comme existant.

## [0.7.0] — 2026-11-03 (production alpha privée)
### Éditeur avancé — première tranche
- Ancienne barre de sept boutons remplacée par un ruban **Accueil / Insertion** regroupant styles Normal/Titres 1–3, gras, italique, souligné, barré, code, listes numérotées/à puces, citation, bloc de code, annulation/rétablissement, nettoyage de format, insertion de lien et séparation — #68.
- États actifs accessibles via `useEditorState`, sans re-render de l'éditeur à chaque transaction ; interface défilable sur petit écran et compatible thème clair/sombre et FR/EN.
- Liens volontaires uniquement : `http(s)`/`mailto` contrôlés, prévention des protocoles dangereux. Les nouvelles marques sont validées au serveur et conservées dans les versions.
- Export DOCX/Markdown : soulignement et relations de liens conservés ; PDF : annotations de liens et soulignements dans l'édition de lecture.
### Tests
- Nouveau `pnpm test:export` (sécurité et rendu des liens DOCX/Markdown/PDF) et `pnpm editor:check`, exécutés avec `pnpm test`.
- **Fonctions non encore disponibles** : tableaux, images, typographie avancée, notes, suivi des modifications, pagination fidèle. Évolutions découpées en lots. Aucun changement de données existantes ni de secret.


### Interface et internationalisation
- Thèmes clair, sombre et système, initialisés côté serveur sans flash de mode, et conservés dans des cookies de préférences non sensibles (#66).
- Traductions FR/EN typées pour les principaux parcours (accueil, connexion, bibliothèque, ouvrage, chapitres, éditeur, versions, commentaires, archives et recherche), avec changement accessible depuis les menus « ⋯ » (#67).
- Séparation entre la langue de l'interface et celle du manuscrit. Un livre créé en anglais commence avec un chapitre « Chapter 1 », sans traduire automatiquement les textes des auteurs.
- Tokens communs de surfaces, texte, papier éditorial, boutons et focus pour harmoniser les futurs modules.
### Qualité
- Contrôle automatisé structurel `pnpm prefs:check`, documentation `docs/design/THEMES-I18N.md` et recette `docs/qa/E2E-PREFERENCES-I18N.md`.
- Publication privée après validation E2E propriétaire ; CI sur le commit déployé et contrôles santé/version réussis.


### Interface
- Menus « ⋯ » sans fond, bordure ni ombre au repos, quel que soit leur composant parent. Surbrillance au survol/à l'ouverture ; contour de focus clavier maintenu, y compris à forte magnification — issue #65.


### Déploiement
- **READY le 2026-11-03T17:16:33.853Z**, Vercel `dpl_8Zu1pTByw8592Z8FdUBEkegtfRSp`, commit `434fb699259f973bcb0b085ea94998e473cde3ae`, région `pdx1` ; GitHub CI `41681419960` success.
- E2E propriétaire « v0.7.0-alpha BON », snapshot Neon `snap-falling-pine-bfpe9r23` ; `/api/health` et `/api/version` : HTTP 200, base ready, SemVer/SHA conformes ; zéro log runtime d'erreur dans la fenêtre inspectée.
- Tag Git annoté `v0.7.0` : **à finaliser** (l'outil GitHub connecté n'expose pas la mutation de création de tag). La version et la production sont vérifiées indépendamment de ce tag ; journal `docs/deployments/2026-11-03T17-16-33Z_v0.7.0.md`.

## [0.6.0] — 2026-11-03 (production alpha privée)
### Performance
- Fonction Node.js Vercel localisée par configuration vers `pdx1` (Oregon), proche de Neon `aws-us-west-2` ; gain à confirmer avec mesures depuis Kinshasa et possibilité de revenir à `iad1` si nécessaire — #61.
- Élimination du second chargement profond d'un livre pour calculer le droit d'édition, récupération de l'appartenance dans la requête initiale ; cache d'authentification limité au contexte de rendu React.
- Réduction des requêtes de commentaires : aucun GET après chaque nouvelle révision, état « À revoir » calculé localement ; le panneau éditorial mobile n'est plus chargé en arrière-plan s'il est fermé.
- Autosauvegarde plus robuste en connexion faible : sérialisation/brouillon local regroupés sur 350 ms, suspension hors ligne, reprise à la reconnexion et backoff borné jusqu'à 30 s ; protection du conflit 409 et statut visible.
- Chargement progressif des pages privées avec squelette non confidentiel ; en-têtes `Server-Timing` sur santé et sauvegarde pour faciliter les mesures.
### Assurance qualité
- Ajout du contrôle CI `pnpm perf:check`, du protocole `docs/qa/E2E-PERFORMANCE.md` et du runbook `docs/ops/PERFORMANCE.md`.
- **Aucun gain p50/p95 annoncé sans mesures** ; le changement de région devra être évalué depuis Kinshasa.
### Déploiement
- **READY le 2026-11-03T15:49:26.220Z**, ID Vercel `dpl_GPDiJ4zW9bDyNWrkxaS4PPudv2Qu`, SHA `a6a9ca1954dfc50e62f473939a69ec1f21f5be8a`, tag Git annoté `v0.6.0`.
- CI `41667404333` success, E2E propriétaire déclaré « bon », région `pdx1` vérifiée, santé/version HTTP 200.
- Snapshot Neon avant release `snap-dark-glade-bftfx31a`, aucune migration ; journal : `docs/deployments/2026-11-03T15-49-26Z_v0.6.0.md`.



## [0.5.0] — 2026-11-03 (production alpha privée)
### Modifié
- Menus contextuels « ⋯ » pour les commandes secondaires de la bibliothèque, des livres, chapitres, archives, versions, commentaires, options de l'éditeur et du compte — PR #57, issue #55.
- Hiérarchie d'actions unifiée : une action primaire visible par section et confirmation des opérations importantes ; clavier, tactile et responsive.
- Le panneau de commentaires et conseils est accessible sur tablette et mobile comme tiroir latéral refermable depuis le menu de l’éditeur.
### Ajouté
- Renommage d'un chapitre depuis son menu, sans modifier ses révisions ni son texte ; détection de conflit et audit — PR #57, issue #56.
### Corrigé
- L'éditeur est maintenant non modifiable pour les rôles sans droit d'écriture.
### Sécurité
- Permissions revérifiées côté serveur, protection CSRF et concurrence optimiste sur les métadonnées de chapitre.
### Déploiement
- **READY à 2026-11-03T15:09:55.930Z** sur Vercel, déploiement `dpl_35aB6LZsC2jXV3dnp5KX1su9T3Rt`, commit `be62cb8f5e161090e855986b89bdf0ff121b1623` et tag annoté `v0.5.0`.
- CI GitHub `41660559176` réussie ; E2E propriétaire déclaré bon avant déploiement ; `/api/health` et `/api/version` HTTP 200.
- Snapshot Neon pré-release `snap-raspy-sound-bfd69sod`, aucune migration nécessaire. Verrou Vercel rétabli après READY.
- Registre : `docs/deployments/2026-11-03T15-09-55Z_v0.5.0.md`.

### Observabilité
- Suspicions de latence réseau entre Vercel `iad1` et Neon `us-west-2` ; diagnostic et optimisation planifiés dans la version suivante, sans métriques inventées.

## [0.4.0] — 2026-11-03 (production alpha privée)
### Ajouté
- Gestion des ouvrages : renommage, archivage non destructif et restauration depuis `Bibliothèque → Archives`, avec conservation des chapitres, révisions, commentaires et snapshots (PR #51).
- Messages de concurrence explicites et accès aux archives fondé sur les rôles.

### Sécurité
- Contrôles d'autorisation et d'origine, audit du renommage/archivage/restauration, absence de suppression définitive.
- Tests E2E HTTP contre PostgreSQL pour les permissions, conflits et restaurations.

### Déploiement
- **READY le 2026-11-03T13:44:30.481Z**, commit `227290fdf29baece2db64f7811363fd9168fb3bf`, tag Git annoté `v0.4.0`.
- CI `41646724124` verte sur ce commit, et **E2E v0.4.0-alpha déclaré BON** par le propriétaire avant déploiement.
- Sauvegarde Neon préalable `snap-shy-darkness-bf3ylyn5`; aucune migration SQL nécessaire ; `/api/health` et `/api/version` HTTP 200 en production.
- Journal : `docs/deployments/2026-11-03T13-44-30Z_v0.4.0.md`.

## [0.3.0] — 2026-11-03 (production alpha privée)
### Ajouté
- Recherche privée dans les seules révisions enregistrées courantes, avec navigation au chapitre et isolation des espaces — PR #43.
- Commentaires éditoriaux par chapitre, résolution/réouverture, protection des ancres révisionnelles et signalement « À revoir » — PR #45.

### Sécurité
- Contrôles d'autorisation et d'origine pour la recherche et les commentaires. Textes privés jamais envoyés à l'IA pour ces fonctions.

### Déploiement
- Production Vercel **READY le 2026-11-03T13:18:20.867Z**, commit exact `cb6f4e39d011306d06172c83e160f6771fcb0daf`, tag annoté `v0.3.0` ; CI verte, API de santé/version vérifiées. Fiche : `docs/deployments/2026-11-03T13-18-20Z_v0.3.0.md`.
- Migration additive `20261103132000_editorial_comments` appliquée sur Neon Production après snapshot préalable et répétition de restauration sur branche isolée.
- E2E utilisateur **déclaré bon** avant publication ; recette d'interactions sur la production connectée non revendiquée.
- Stockage privé et import web DOCX/PDF encore bloqués (#46) : exclus de cette version.

### Ajouté
- Commentaires éditoriaux par chapitre, résolution/réouverture, audit, ancrage strict sur révision et indicateur « À revoir » lorsque le texte évolue — issue #44.
### Sécurité
- Contrôles RBAC, validation de l'origine, prévention d'ancres ambiguës et absence de contenu provenant d'autres espaces.

### Ajouté
- Recherche privée sur les passages des **révisions courantes enregistrées** dans les seuls livres autorisés ; navigation vers les chapitres, résultats bornés et états UX accessibles — issue #42.
### Sécurité
- Requêtes paramétrées, caractères SQL LIKE littéralement échappés, isolation par espace et aucune fuite de contenu historique ni de requête vers un fournisseur IA.
### Exploitation
- Révocation du code de première activation après création du propriétaire ; suppression définitive des deux anciennes entrées Vercel restant à faire dans l'interface du fournisseur, sans modifier les variables de base de données.


## [0.2.0] — 2026-11-03 (production alpha privée)
### Corrigé
- Deux domaines HTTPS vérifiés sont acceptés pour les opérations protégées, exclusivement via la liste d'origines explicites; domaine canonique DTSC — issue #35.

### Déploiement
- Production privée READY sur Vercel le **2026-11-03 à 12:23:04 UTC**, commit `8fe15f5e152eec64abd90770b53335ab5986ff1d`. Recette API et connexion Neon confirmées ; première activation propriétaire et E2E humains restent à effectuer. Voir `docs/deployments/2026-11-03T12-23-04Z_v0.2.0.md`.

### Ajouté
- Export PDF de lecture A4 depuis un snapshot vérifié, contrôles d'accès et intégrité, traitement explicite des caractères non pris en charge — PR à venir (#29).

### Sécurité
- Activation initiale du propriétaire par code à usage unique, expiration courte et création atomique ; choix personnel du mot de passe sur HTTPS — #31.

### Sécurité
- Analyse DOCX hors ligne renforcée : archives ZIP piégées, chemins traversants, macros, XML dangereux, contenus suspects et rapports exigeant une revue humaine — PR #27.

### En cours
- Import DOCX/PDF utilisable sur le web, PDF de lecture, stockage objet et sauvegardes exploitables restent au programme : **ne pas les annoncer comme livrés**.

## [0.1.0] — livraison planifiée, non déployée
### Ajouté
- Première bibliothèque et création d'ouvrages privés, chapitres et éditeur Tiptap — PR #2.
- Historisation des révisions et détection des conflits — PR #2.
- Versions nommées et restauration conservant les anciennes révisions — PR #23.
- Export DOCX/Markdown basé sur un snapshot immuable — PR #24.
- Version applicative, endpoint de version et contrat de changelog — issue #25.

### Sécurité
- Réduction des tentatives abusives de connexion et renforcement des sessions — PR #22.
- Vérifications d'autorisations lors de la lecture, de la restauration et de l'exportation des manuscrits — PR #22–#24.

### Limites
- **Aucun déploiement en production à cette date** ; import Word/PDF complet, export PDF, antivirus, sauvegardes d'exploitation et IA non livrés.
- Nécessite une migration PostgreSQL contrôlée et la recette E2E sur la véritable URL protégée avant ouverture publique.

### Liens
- Fiche de publication prévue : `docs/releases/v0.1.0.md`
- Code source : `Bandsman942/bookstudio-ai`
