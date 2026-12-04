# Rapport local de revue DOCX v0.68 — #267

CDC §5.3, parents #7 #10. `reviewDocx` copie les octets dans la limite de 20 MiB, exécute le parseur existant sur cette copie et calcule l’inventaire des blocs réellement extraits et SHA-256 des mêmes octets complets, via Web Crypto. Il ne recharge aucune partie externe. Le dialogue garde son téléchargement privé autorisé et la validation stricte du lien Supabase. L’empreinte client identifie la source de cet aperçu, sans constituer une preuve serveur/antivirus. Une indisponibilité cryptographique explicite ne bloque pas le parcours d’import établi. Les erreurs d’archive/XML/table interrompent toujours l’analyse sans rapport partiel.

## Contrat local JSON v1

`schemaVersion=1`, `engine=bookstudio-docx-preview`, `appVersion` issue de release.json ; `status=PREVIEW_REVIEW_REQUIRED`. `source` contient seulement byteLength, sha256 hex ou null, sha256Status COMPUTED/UNAVAILABLE. `scope=LOCAL_PREVIEW_ONLY`, `securityValidation=NOT_ASSESSED`, `pages=null`, `chapters=null`, `verifiedFidelity=false`, `readyForPublication=false`. Aucun titre de livre, nom source, texte, corps de notes, identifiant de style ou URL privée. Aucun endpoint, champ d’import ou schéma Prisma ajouté ; le rapport est perdu à la fermeture sauf copie explicitement téléchargée.

`inventory` compte les blocs après découpage : rootBlocks, paragraphBlocks et headingBlocks racine ; headings h1/h2/h3 racine ; tables, rows, cellules ancrées cells et emplacements couverts tableSlots (somme colspan×rowspan), cellParagraphBlocks ; listItems et listContinuations ; linkRanges, noteReferences, formatSpans ; textCharacters et noteBodyCharacters en unités UTF-16. Le texte canonique du tableau n’est pas recompté en plus de ses paragraphes. Les plages de liens/formats peuvent être segmentées et ne sont pas des objets source uniques. Les corps de notes sont comptés par référence extraite. Cet inventaire ne mesure pas tous les éléments du DOCX original ; aucune page source ne peut en être déduite.

`diagnostics` est une liste triée de codes constants avec emissions, locations, locationSamplesLimited. Au maximum 64 codes, 16 repères distincts chacun ; aucun extrait de contenu ou attribut Word injecté. Les occurrences sont les appels du parseur à un avertissement, pas un décompte exact des éléments affectés : résolution des styles en cache et contrôles globaux notamment. La liste warnings existante reste disponible pour les consommateurs précédents.

## Repères et interface

Un repère porte `part` (package/document/styles/numbering/relationships/footnotes). `block` est l’index à partir de 1 d’un enfant direct du body XML, y compris un conteneur omis. row/cell/paragraph désignent les éléments XML physiques d’un tableau ; cell n’est pas une colonne logique après fusion. La résolution paresseuse d’un style émet dans le contexte du paragraphe utilisateur. Les contrôles globaux (images/notes de fin) restent au contexte package. Ces repères n’offrent pas de navigation approximative vers un chapitre/page/portion d’aperçu.

La collecte utilise un Set compatible avec le code existant, une portée restaurée par finally et des copies bornées. Les diagnostics n’altèrent ni extraction, ni validation, ni blocs importés. Le composant rend huit codes à la fois, les repères dans details/summary, avec mentions FR/EN et styles adaptatifs utilisant les variables de thème existantes. Le JSON est un Blob local ; URL révoquée au remplacement/à la fermeture. Aucun nouvel accès externe. Le dialogue efface le précédent aperçu/rapport et ignore les résultats après annulation.

## Compatibilité et limites

Sources/révisions immuables, imports simple/batch et reprise idempotente inchangés. Aucun rapport accepté comme preuve par le serveur. Un rollback v0.67 retire uniquement l’interface de rapport. Le rapport persistant et lié à une opération d’import, les pages source, la réconciliation côte à côte et le corpus réel restent à développer. Aucune activation PDF entrant/OCR/IA/ClamAV. Les suites DOM/React/HTTP et round-trip ne remplacent pas une recette visuelle Word/mobile.
