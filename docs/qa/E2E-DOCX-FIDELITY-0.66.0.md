# E2E final à valider — v0.66.0-alpha, #263

Livraison intégrée des cinq lots validée par le propriétaire : E2E v0.66.0-alpha BON. PR #264 fusionnée après snapshot, CI main #429 SUCCESS, production READY et sondes 200. [Journal réel v0.66](../deployments/2026-12-04-v0.66.0-alpha.md). Les limites et observations de recette de l’agent ci-dessous restent distinctes du BON fourni par le propriétaire.

## Preuves automatisées et provenance

Corpus synthétique déterministe en mémoire : `apps/web/lib/docx-fidelity.test.mjs`. Il produit des archives OOXML, utilise DOMParser via jsdom de test et les vrais moteurs d'import revu/export. Aucune donnée de manuscrit réelle ou récupérée sur Internet. Les 14 tests du corpus ont passé localement le 4 décembre 2026 ; `pnpm test` a également terminé avec code 0. Les contrôles TypeScript ont passé après génération du client Prisma local. Les tests Python d’import ont passé sur Windows, mais la suite Python complète y rencontre les protections POSIX/non-Windows préexistantes (PLATFORM_UNSUPPORTED et permissions) ; son résultat complet doit être vérifié dans la CI Linux, sans affaiblir ces contrôles. Les premiers essais ont identifié puis corrigé une condition de découpage ; le glyphe emoji absent est désormais un refus PDF testé explicitement, pas une sortie supposée fidèle. Le dernier SHA et la CI intégrale de la PR sont les preuves de référence après intégration de toute modification.

La commande `pnpm docx-fidelity:check` est appelée par `pnpm test`, donc par BookStudio CI. La CI couvre aussi release, UI, performance (contrats statiques), tests du domaine, exports, structure, plan, navigation Studio, Python, génération/migrations PostgreSQL jetable, HTTP ACL/CSRF, TypeScript et build. Référencer le run correspondant au **SHA final** depuis la PR ; un run sur un ancien SHA ne certifie pas la candidate actuelle. Aucun taux général de fidélité ou d'accomplissement ne découle de ces tests.

| Lot | Couverture effective du corpus |
|---|---|
| Listes | Mixtes imbriquées 0–2, départs 5/7/9, startOverride, reset par parent, lvlRestart=0, groupes séparés, profondeur orpheline avertie, 1000 blocs avec sous-listes répartis sans perte, longue phrase Unicode en continuations |
| Styles | Paragraphe et caractère personnalisés, basedOn, H1 hérité, direct b=0 prioritaire, alignement direct, cycles, absents, doublons, chaîne 20 éléments arrêtée à 16, propriété couleur non supportée avertie |
| Tableaux | Entête explicite, colspan/rowspan, cellules vides, trois lignes, texte canonique, ordre avec paragraphes, grille irrégulière, continuation de fusion orpheline, largeur hors borne, tableau imbriqué refusés |
| Liens/notes | Ranges UTF-16 exacts après emoji, lien sûr associé au texte gras, JavaScript omis avec avertissement, footnote convertie en note éditoriale, absence totale d'appel fetch pendant l'import, valeurs/ranges malformés rejetés serveur |
| Fidélité/volume | DOCX import → JSON validé → export DOCX réinspecté (listes, table et note), Markdown, PDF de lecture de 15 chapitres × 30 paragraphes avec 450 sentinelles dans les appels réels au moteur et plus de 15 pages PDF ; refus U+1F600 explicite ; budgets notes/cellules/liens sérialisés et unité indivisible trop grosse |

Les tests préexistants complètent la couverture : 830 paragraphes, plus de 100000 caractères, 17 chapitres, listes de 400 items, tables et notes dans les révisions et snapshots. La suite Python conserve le refus `PDF_PARSER_NOT_IMPLEMENTED` ; aucune extraction PDF/OCR n'est revendiquée.

## Vérification HTTP avec PostgreSQL

La CI précharge `tools/ci-source-storage.mjs` uniquement pour son serveur de test. Hôte factice `bookstudio-ci.supabase.co`, clé factice, registre local de livres synthétiques ; seule la liste des métadonnées est simulée. Toute demande de binaire sur cet hôte est refusée. Pas de connexion Supabase réelle, d'activation antivirus ou de verdict SCANNED_CLEAN fabriqué.

La suite HTTP crée un livre jetable, importe blocs liste/table/lien/note par la route simple puis bulk, relit le JSON sauvegardé, vérifie replay sans doublon et conflit 409, modifie puis restaure une révision immuable. Elle vérifie ACL et CSRF, ainsi que les refus de lien dangereux, note hors texte, parent manquant et checksum de table incorrect. L'original n'est jamais écrit par ces routes. Ce double ne prouve pas le transport d'un binaire réel ni sa validation antivirus ; ces limites restent bloquantes pour l'ouverture publique.

## Rapport des omissions et refus

| Élément | Comportement et limite |
|---|---|
| Numérotations complexes | Motifs composites, alphabétique/romaine et styles de numérotation liés : texte conservé, avertissement LIST_STRUCTURE_REVIEW ; pas de fausse numérotation |
| Listes orphelines/continuations arbitraires | Pas de parent synthétique ; revue explicite. Les continuations d'un DOCX tiers ne sont pas déduites de l'indentation seule |
| Styles hors sous-ensemble | Polices, tailles/couleurs et règles Word non représentées averties ; styles toggle répétés avertis et propriété la plus proche retenue |
| Apparence tables | Structure conservée, bordures/couleurs/largeurs non importées ; avertissement systématique. Imbrication/grille impossible/refus budget : analyse ou plan refusé entièrement |
| Notes complexes | Corps texte ; mise en forme complexe omise/avertie. Référence absente/ambiguë/hors borne avertie ; notes de fin omises/averties |
| Liens internes/non sûrs | Texte gardé, cible omise/avertie. Pas d'ouverture automatique |
| Images/dessins/objets/champs | Non restitués ou non évalués ; avertissements. Aucune lecture de média ou ressource externe |
| Suivi de modifications | Insertions lisibles, suppressions ignorées, avertissement ; aucune réconciliation juridique des révisions Word |
| Pagination/glyphes PDF | PDF de lecture seulement ; les glyphes manquants et groupes de lignes trop hauts refusent l'export. Pas de certification de pagination d'impression |
| PDF entrant/OCR | Non implémenté ; rejet explicite conservé. Aucun round-trip éditable PDF |

## Recette propriétaire à effectuer

1. Avec une source DOCX autorisée dans le livre, ouvrir aperçu. Comparer texte, styles supportés, listes mixtes, tableaux fusionnés, liens et notes à l'original ; lire chaque avertissement avant validation. Vérifier que le fichier original est conservé et téléchargeable selon droits/politique existante. Aucun assouplissement du scan pour accéder à un binaire bloqué.
2. Import simple puis manuscrit en plusieurs lots : contrôle des départs aux frontières, pas de sous-liste sans parent ; reprise après perte de réponse avec les mêmes IDs sans doublon. Tester un tableau/item trop gros : refus avant enregistrement, pas de contenu masqué.
3. Studio Word-like : sauvegarder/recharger, éditer listes/cellules/notes/liens, annuler/rétablir, exporter un snapshot, modifier le chapitre puis vérifier que le snapshot et l'historique restent inchangés. Tester le conflit de deux onglets et la restauration append-only.
4. Word et LibreOffice réels : ouvrir le DOCX exporté, insérer un item, vérifier renumérotation, indépendance des groupes, fusions, notes et liens ; comparer avec le PDF et l'original. Les inspections XML et sentinelles PDF ne remplacent pas cette recette visuelle.
5. FR et EN, clair/sombre, 320/390 px et desktop : dialog paginé, défilement horizontal table, texte des notes accessible, focus/clavier/Escape, accès complet aux commandes du Studio. Cette recette visuelle n'a pas été effectuée dans cette livraison technique.
6. OWNER/EDITOR autorisés ; REVIEWER/VIEWER et compte d'un autre espace ne peuvent pas importer/modifier ; pas de fuite dans historique/export, pas de CSRF. Les contrôles automatiques n'attestent pas une revue manuelle des quatre rôles.

Après CI verte au SHA final et recette satisfaisante, le propriétaire pourra valider `E2E v0.66.0-alpha BON`. Ensuite seulement : snapshot Neon, squash merge conditionné au SHA, CI main, production Git main-only, previews OFF, SSO conservée, READY, alias, health/version et journaux. Aucun de ces actes v0.66 n'est autorisé par le BON v0.65.

## Correctifs ciblés autorisés le 4 décembre 2026
Next.js 16.4.3 → 16.4.6 et fflate 0.8.2 → 0.8.3, avec override borné `fflate@<0.8.3` pour la copie transitive pdfkit → png-js. Le propriétaire a explicitement autorisé leur intégration dans la même PR v0.66. La version produit reste 0.66.0-alpha ; aucune publication supplémentaire. Les paquets existants sont corrigés, sans nouveau service ni variable applicative.

Origine : échec local SecurityFatalError du build, confirmé par l’audit du registre et la [publication officielle Next.js](https://nextjs.org/blog/november-2026-security-release). Les sept avis Next remontés par l’audit concernent la plage jusqu’à 16.4.4 ; le correctif est disponible en 16.4.5 et inclus en 16.4.6. Pour fflate, GHSA-px8p-9vwx-vf98 concerne unzipSync/ZIP64 avant 0.8.3 ; le contrôle préalable rejette aussi les tailles sentinelles ZIP64, avec régression ciblée. Le corpus légitime et les refus d’archives doivent être rejoués sur les nouvelles dépendances. Aucun scénario d’exploitation Next n’est revendiqué : vérification par version résolue, build et contrôles HTTP/ACL ; les fonctions use-cache/Edge concernées ne sont pas ajoutées par ce lot.

L’audit initial signale aussi deepmerge-ts 7.1.5 (GHSA-ggr8-5vv4-36mx) et effect 3.21.0 (GHSA-7589-6fvf-x4pw), transitifs de l’outil Prisma via @prisma/config. Ces deux alertes restent hors des correctifs ciblés autorisés ; aucune absence d’exploitabilité ni sécurité globale n’est certifiée. Elles restent à examiner avec les P0 sécurité et ne sont pas masquées par les tests fonctionnels.

## Vérifications locales après correctifs ciblés
Le 4 décembre 2026 : pnpm test complet PASS sur Next.js 16.4.6/fflate 0.8.3 ; pnpm build PASS (compilation et TypeScript). Avertissement préexistant de tracing des fontes PDF conservé, à surveiller pour taille du bundle. Résolution Node contrôlée : fflate direct 0.8.3 et copie pdfkit → png-js 0.8.3 ; Next 16.4.6. Audit du registre : aucune alerte Next/fflate retournée, les deux alertes transitives Prisma décrites ci-dessus restent ouvertes. Ces observations locales ne remplacent pas la CI finale Linux au nouveau SHA, ni la recette visuelle.
