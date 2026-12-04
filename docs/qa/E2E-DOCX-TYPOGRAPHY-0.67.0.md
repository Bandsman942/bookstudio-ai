# E2E typographie Word v0.67.0-alpha — #265

Statut actuel : le propriétaire a fourni `E2E v0.67.0-alpha BON`. PR #266 fusionnée au SHA vérifié, publication privée READY et sondes 200. [Journal réel](../deployments/2026-12-04-v0.67.0-alpha.md). Les étapes et limites de recette ci-dessous restent applicables ; aucune vérification visuelle supplémentaire par l’agent.

## Automatisation

`pnpm docx-fidelity:check`, inclus dans `pnpm test`, exécute le corpus v0.66 et les sept nouveaux tests `docx-typography.test.mjs` : XML réel DOMParser, polices/tailles/couleurs/scripts, héritage et réinitialisations directes, thèmes/valeurs mixtes non approximés, restrictions de listes/cellules, refus CSS/coercions/ranges malformés, Unicode et 400 blocs répartis en lots, round-trip DOCX et rendu PDF sans mutation de la source. Les 21 tests de corpus passent localement ; TypeScript passe. La suite locale pnpm test et la compilation de production pnpm build ont terminé avec code 0 ; l’avertissement préexistant de tracing des fontes PDF reste à surveiller pour la taille du bundle. La CI finale reste la preuve de référence après tous les changements de la PR.

La suite HTTP PostgreSQL utilise le double de stockage de métadonnées existant et vérifie désormais les marques typographiques du titre et de la cellule lors de l'import simple, bulk, replay, conflit, historique et restauration, plus les refus de tailles chaînes/couleurs injectées/polices dans les listes. Ce double ne lit pas un binaire, ne certifie pas Supabase réel et ne produit pas de verdict antivirus. Le test ClamAV/EICAR réel reste ignoré tant que ses prérequis ne sont pas disponibles ; aucune activation IA/ClamAV.

## Recette propriétaire

1. Dans une source autorisée, préparer IBM Plex Sans/Noto Sans, tailles représentables, bleu/vert/rouge de palette, surlignage et exposant/indice. Ajouter style hérité, caractère personnalisé, valeur directe prioritaire, reset auto/none/baseline. Comparer l'aperçu avec Word avant approbation.
2. Préparer Arial/Times, 11.5 ou 13 pt, thème et teinte, familles mixtes, fond à motif ; vérifier avertissement ciblé, texte conservé et absence de faux remplacement/arrondi. Les surlignages Word sont normalisés vers la palette de lecture, avec avertissement.
3. Cellules/titres/racine : sauvegarder/recharger les marques, vérifier liens/notes en parallèle. Listes : couleurs/scripts conservés ; polices/tailles omises avec avertissement. Aucun nouvel attribut documentaire non pris en charge.
4. Long paragraphe Unicode et import complet en plusieurs lots : caractères et formats de chaque portion conservés ; reprise des mêmes IDs sans duplication, conflit si contenu modifié. Contrôler révisions immuables et restauration append-only.
5. Exporter snapshot Word/PDF/Markdown ; rouvrir Word/LibreOffice, comparer polices, tailles, couleurs, exposants, notes, cellules et pagination. Le contrôle XML/PDF automatisé ne remplace pas cette comparaison visuelle.
6. FR/EN, clair/sombre, mobile 320/390 px et desktop : polices de l'aperçu lisibles, erreurs contextualisées, table défilable, focus/clavier et Studio existants. Recette visuelle non effectuée par l'agent ; aucune affirmation de fidélité générale.
7. OWNER/EDITOR autorisés ; REVIEWER/VIEWER et autre espace ne peuvent importer/modifier. Vérifier CSRF et refus des payloads hors palette. Le binaire original reste conservé séparément, aucune URL externe suivie.

## Limites et publication

Pas de police universelle, chargement de thème/ressource externe, polices/tailles dans listes, résolution de tous les toggles Word, PDF entrant/OCR ou antivirus réel. Palettes finies et glyphes PDF existants ; un glyphe absent continue de bloquer explicitement l'export. Les deux alertes transitives d'outillage Prisma documentées en v0.66 ne sont pas traitées par ce lot.

Production v0.66 : [journal et preuves](../deployments/2026-12-04-v0.66.0-alpha.md). Après BON v0.67 seulement : snapshot Neon préalable, squash conditionné au SHA, CI main, déploiement Git main-only avec SSO, previews OFF, verrou rétabli, READY/alias/sondes/logs et journal réel. Ne pas déduire une publication depuis release.json.
