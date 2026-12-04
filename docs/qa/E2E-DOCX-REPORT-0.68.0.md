# E2E rapport de revue DOCX v0.68.0-alpha — #267

Le propriétaire a validé `E2E v0.68.0-alpha BON` le 4 décembre 2026. La [CI #432](https://github.com/Bandsman942/bookstudio-ai/actions/runs/47396462596) a réussi sur le commit de revue `933dd55760e71af9aa5e293104475cab308f13b6`. Après le snapshot Neon, GitHub a fusionné la PR #268 sur `main`, où la [CI #433](https://github.com/Bandsman942/bookstudio-ai/actions/runs/47397555152) a réussi. Les preuves de production figurent au [journal](../deployments/2026-12-04-v0.68.0-alpha.md).

## Automatisation et preuves

`pnpm docx-report:check`, inclus dans `pnpm test`, exécute neuf nouveaux tests avec XML DOCX réel via jsdom, et montage réel React du panneau dans un DOM simulé : émissions/repères bornés et copies, restauration de portée, localisation de cellules, inventaire des fusions et Unicode, empreinte des octets complets dont médias, absence de texte/note/URL/nom privé, fetch interdit, crypto indisponible/en erreur, refus des archives/tableaux invalides, 400 paragraphes et import revu des quatre portions, contextes package/styles paresseux/notes, pagination FR/EN, export JSON et révocation des URL au remplacement/démontage.

Neuf tests passent localement, ainsi que les 14 contrôles de conteneur/preview et TypeScript. La suite applicative complète `pnpm test`, les 18 contrôles supplémentaires de structure/navigation, les portes release/UI/performance, le parse OpenAPI et la compilation de production ont terminé avec code 0. Les changements finaux sont ensuite soumis à la CI complète au SHA de la PR : référence Linux pour HTTP/PostgreSQL, imports simple/batch, révisions, ACL et worker. La compilation conserve l’avertissement préexistant de tracing dynamique des fontes PDF ; il ne provient pas du rapport.

La suite Python locale ne passe pas sous Windows : refus PLATFORM_UNSUPPORTED des protections POSIX, permissions/symlinks et accès temporaires incompatibles. Aucune protection n’a été modifiée pour contourner cette limite ; la CI Linux doit valider les 37 tests du worker (le contrôle réel ClamAV/EICAR restant ignoré sans ses prérequis). Le rapport étant local, aucune nouvelle route n’est simulée. Le double de stockage CI ne lit toujours pas les binaires réels et ne prouve pas le fonctionnement antivirus.

## Scénarios de la recette propriétaire

1. Ouvrir une source DOCX autorisée avec titres H1–H3, listes, tableau fusionné, liens, notes et formatage. Vérifier inventaire des éléments extraits, distinction cellules/emplacements, corps de notes séparés et absence de faux nombre de pages/chapitres source.
2. Introduire des propriétés non représentables dans deux paragraphes, puis deux paragraphes d’une cellule. Ouvrir les repères : enfant body XML puis ligne/cellule/paragraphe physiques de tableau. Comparer au XML source si nécessaire ; les indices ne désignent pas des pages Word ou portions d’aperçu.
3. Répéter une omission sur plus de 16 paragraphes, et créer plus de huit codes distincts : échantillon limité annoncé, pagination des diagnostics, émissions conservées, tous les blocs d’aperçu consultables. Un style en cache ne donne pas une occurrence par paragraphe affecté.
4. Télécharger le JSON ; vérifier schemaVersion 1, version produit, hash du fichier original complet (outil local de contrôle), null pour pages/chapters et marqueurs de revue. Ni texte, corps de note, nom source ou URL de lien dans le JSON. Le rapport n’apparaît pas dans une route serveur et n’est pas conservé après fermeture sans téléchargement explicite.
5. Confirmer import simple puis par lots, reprise, révision et rechargement, restauration append-only et exports Word/PDF inchangés. Comparer avec l’original dans Word/LibreOffice. Le rapport ne constitue aucune approbation de structure/publication.
6. FR/EN, clair/sombre, mobile 320/390 px et desktop : inventaire lisible, hash long replié, details au clavier, pagination, lien de téléchargement et focus de fermeture. La recette visuelle n’a pas été réalisée par l’agent.
7. En cas de crypto indisponible, hash explicitement absent et import existant possible. Archive ou tableau hors limites : erreur globale, sans rapport partiel. Source bloquée : prévisualisation et rapport inaccessibles, contrôles ACL/CSRF inchangés. Ne jamais désactiver la sécurité pour tester.

## Limites et porte

Rapport local, pas le ImportReport persistant complet du CDC. Pas de pages source, certification de fidélité, binaire/antivirus réel, PDF entrant/OCR ou contrôle visuel automatisé. Deux alertes d’outillage Prisma précédemment documentées restent ouvertes. Après BON v0.68 seulement : snapshot Neon préalable, squash au SHA attendu, CI main, production Git main-only avec SSO, previews OFF, verrou rétabli, READY/alias/health/version/logs et journal réel.
