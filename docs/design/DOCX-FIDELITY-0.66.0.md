# Fidélité DOCX intégrée v0.66 — #263

Parents #7 #8 #10 #6 #73 #74. Une seule candidate et une seule PR pour les cinq lots. Pas de v0.67–v0.70 intermédiaires. CDC v1 §2, §5.3 et roadmap v1.1 restent les références ; aucune estimation de progression globale recalculée.

## Chaîne de traitement

`docx-preview` inspecte le répertoire ZIP avant décompression sélective, refuse macros/chemins dangereux/DTD/entités/XML invalide et ne lit que document, styles, numbering, relations, footnotes et Content Types. Bornes conservées : ZIP 20 Mio, total décompressé annoncé 64 Mio, 1500 entrées, ratio 400, document XML 24 Mio ; relations 1 Mio ; numbering/styles/footnotes 2 Mio chacun. Les médias ne sont pas décompressés. Les noms des parties sont fixes : aucune résolution réseau ou chemin externe à partir des relations.

`docx-word-reader` construit des blocs à revoir. `docx-reviewed-structure` est la frontière partagée navigateur/serveur : aucun HTML, CSS arbitraire ou nœud éditorial fourni directement par le client n'est accepté. Texte, marques/ranges UTF-16, géométrie et positions de notes sont reconstruits puis validés par `assertValidDocument`. Le contenu sauvegardé est le JSON du modèle existant, sans nouveau type de révision. Les anciens imports restent valides. Les routes simple/bulk conservent ACL OWNER/EDITOR, CSRF, source privée du livre, contrôle de scan existant, idempotence, transactions et révisions immuables. Aucune écriture du binaire original.

## Listes imbriquées

Blocs paragraphes avec `list={kind: bullet|decimal, group: numId, ordinal, depth?:0..8, continuation?:true}`. Niveaux décimaux `%N.` et puces sont supportés. Compteurs par instance/niveau, starts et startOverride, remplacement lvl, restart par défaut et `lvlRestart=0` sont traités. Les groupes séparés et les trous créent des listes distinctes avec le bon départ ; une sous-liste ne change pas le compteur parent. La pile de reconstruction exige un parent réel et interdit les sauts de profondeur. Les parties longues d'un paragraphe deviennent des paragraphes de continuation dans le même item ; les caractères Unicode ne sont pas coupés au milieu d'une paire UTF-16.

Les listes personnalisées romaines/alphabétiques, motifs composites, liens de styles de numérotation et listes de cellules non représentables sont signalés. Un niveau orphelin garde son texte avec avertissement, sans faux parent. Les puces et retraits sont normalisés. Les paragraphes de continuation arbitraires d'un DOCX tiers ne sont pas déduits par leur seule indentation ; ils restent paragraphes. Les listes exportées par v0.65 sont réimportées structurellement dans le sous-ensemble couvert.

## Styles

Index local de 2048 styles maximum, chaînes basedOn de 16 styles maximum, détection cycle/absent/dupliqué et cache borné par l'index. Ordre : docDefaults, style paragraphe hérité, style caractère hérité, propriétés directes du run ; paragraphe direct prioritaire sur style. Les propriétés composites de retrait, interligne et numPr fusionnent leurs attributs/sous-propriétés. H1–H3 hérités d'un style reconnu deviennent titres. Gras, italique, soulignement simple, barré et les alignements/retraits/interlignes exacts du modèle sont conservés. Une propriété directe off/false/0 retire la marque correspondante.

Pas de reproduction complète des styles Word. Polices/tailles/couleurs complexes, propriétés de publication non mappées et styles liés requièrent revue. Les booléens répétés dans plusieurs styles sont signalés `STYLE_TOGGLE_REVIEW` : propriété du style le plus proche retenue, sans prétendre reproduire toutes les sémantiques toggle OOXML. H4–H9 conservent l'avertissement et le fallback H2. Aucun template externe n'est chargé.

## Tableaux

Un bloc table contient `rows` de cellules `{header?, colspan, rowspan, paragraphs}` ; les paragraphes réutilisent les spans/liens/notes. Le texte canonique du tableau est vérifié contre ses cellules pour empêcher un aperçu différent du contenu enregistré. Mapping gridSpan et vMerge restart/continue vers le modèle existant ; entêtes de lignes explicites ; cellules vides et lignes complètement couvertes conservées. Grilles irrégulières, merges ambigus, cellules de continuation non vides, hMerge ancien et tableaux imbriqués : refus explicite de tout l'aperçu. Limites du modèle : 100 lignes, 20 colonnes, 1000 slots par tableau, 4000 par chapitre ; bornes de transaction plus conservatrices ci-dessous.

Largeurs, bordures, couleurs et apparence ne sont pas importées : avertissement systématique de revue d'apparence. Les titres de cellule deviennent paragraphes ; listes de cellule signalées et conservées en texte. Le tableau reste indivisible au découpage.

## Liens et notes

Relations hyperlink externes http/https/mailto seulement, politique `safeExternalHref` commune (pas de credentials, contrôles, schémas exécutables). Ranges bornés/non chevauchants et alignés Unicode. Aucun lien n'est ouvert pendant l'analyse ; l'aperçu montre le texte et l'adresse au survol, sans navigation automatique. Les liens internes/ancres/ambigus/non sûrs perdent leur cible avec avertissement, texte conservé.

Footnotes locales référencées deviennent `editorialNote` kind note et body texte, numérotation dérivée par les moteurs existants. Corps jusqu'à 2000 caractères sans contrôles, 200 notes par chapitre ; plusieurs références créent des occurrences distinctes. Formatage complexe omis avec avertissement, notes absentes/ambiguës/hors limites signalées. Notes de fin non importées et averties. Les citations ne sont pas inventées depuis une note Word. La sérialisation/export natif Word des notes reste existante.

## Budgets et découpage

Serveur : 200 blocs récursifs et 100000 caractères (texte des cellules et corps des notes compris), 2000 spans/liens/notes cumulés par requête ; 2 Mio JSON et 20000 nœuds/profondeur 25 du domaine inchangés. Chaque cellule et paragraphe compte, pas seulement la table racine. Bornes de transport simple/bulk inchangées 850000/900000 octets.

Plan navigateur : 180 blocs récursifs, 65000 caractères, 2000 annotations, 200 notes par partie ; jusqu'à 10 parties par lot sous budgets cumulés. Cibles conservatrices de 750000 octets sérialisés par unité/partie et 780000 par lot. Un item racine et ses descendants/continuations forment une unité indivisible ; on peut reprendre une longue liste entre deux items racine en conservant ordinal et hiérarchie. Si une unité ou un tableau ne rentre pas : `DOCX_STRUCTURE_TOO_LARGE`, aucun enregistrement partiel proposé. Pas de séparation de cellule ou de faux parent ajouté.

## Omissions et compatibilité

Images, dessins, objets, conteneurs non reconnus, révisions suivies, champs, styles complexes, notes de fin et pagination de publication restent signalés. Un avertissement est consultable FR/EN ; aucun document n'est marqué verifiedFidelity ou readyForPublication. PDF import/OCR reste non implémenté dans le worker ; la suite Python doit continuer de le refuser explicitement. Le corpus PDF couvre l'export de lecture et ses refus, pas un aller-retour éditable PDF.

Sans migration, route ou dépendance applicative nouvelle. jsdom 26.1.0 est une dépendance de développement verrouillée, utilisée pour exécuter le vrai parsing XML dans les tests ; pas importée par l'application. Le double de stockage HTTP vit uniquement dans `tools/ci-source-storage.mjs` préchargé par la CI sur un hôte factice, métadonnées de sources synthétiques enregistrées, aucune URL de binaire ni preuve antivirus. Le rollback applicatif conserve toutes les révisions, mais ne pas réimporter les mêmes sources avec l'ancien parseur : celui-ci perd les nouvelles structures. Les JSON éditoriaux restent compatibles avec le Studio v0.65.

## Correctifs ciblés autorisés le 4 décembre 2026
Next.js 16.4.3 → 16.4.6 et fflate 0.8.2 → 0.8.3, avec override borné `fflate@<0.8.3` pour la copie transitive pdfkit → png-js. Le propriétaire a explicitement autorisé leur intégration dans la même PR v0.66. La version produit reste 0.66.0-alpha ; aucune publication supplémentaire. Les paquets existants sont corrigés, sans nouveau service ni variable applicative.

Origine : échec local SecurityFatalError du build, confirmé par l’audit du registre et la [publication officielle Next.js](https://nextjs.org/blog/november-2026-security-release). Les sept avis Next remontés par l’audit concernent la plage jusqu’à 16.4.4 ; le correctif est disponible en 16.4.5 et inclus en 16.4.6. Pour fflate, GHSA-px8p-9vwx-vf98 concerne unzipSync/ZIP64 avant 0.8.3 ; le contrôle préalable rejette aussi les tailles sentinelles ZIP64, avec régression ciblée. Le corpus légitime et les refus d’archives doivent être rejoués sur les nouvelles dépendances. Aucun scénario d’exploitation Next n’est revendiqué : vérification par version résolue, build et contrôles HTTP/ACL ; les fonctions use-cache/Edge concernées ne sont pas ajoutées par ce lot.

L’audit initial signale aussi deepmerge-ts 7.1.5 (GHSA-ggr8-5vv4-36mx) et effect 3.21.0 (GHSA-7589-6fvf-x4pw), transitifs de l’outil Prisma via @prisma/config. Ces deux alertes restent hors des correctifs ciblés autorisés ; aucune absence d’exploitabilité ni sécurité globale n’est certifiée. Elles restent à examiner avec les P0 sécurité et ne sont pas masquées par les tests fonctionnels.
