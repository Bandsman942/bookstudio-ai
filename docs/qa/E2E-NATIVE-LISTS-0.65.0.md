# Recette E2E — export natif des listes v0.65.0-alpha
Candidate : pas de validation propriétaire déclarée.
1. Créer ou importer des listes simples, puis préparer des sous-listes mixtes dans le Studio, un départ 7 et un groupe distinct. Vérifier sauvegarde et recharge.
2. Exporter DOCX, ouvrir dans Word et LibreOffice : numéros natifs, puces natives, niveaux, indépendance des groupes, texte, gras et autres marques. Insérer un item au milieu et vérifier la renumérotation. Vérifier les paragraphes de continuation.
3. Inspecter numbering.xml, Content_Types et relations, correspondance numId/abstractNum/ilvl ; aucun marqueur textuel dupliqué. Un document sans liste ne contient pas de part numbering.
4. PDF de lecture et Markdown : vérifier ordre et indentation, absence de concaténation, départs indépendants, texte et marques ; comparer au Studio. Markdown complexe à vérifier dans le lecteur choisi.
5. Tester les refus de structures non supportées, limites de profondeur et régressions sur les autres exports. Contrôler FR/EN et mobile. Le test XML n'est pas une recette visuelle Word.
6. CI intégrale, recette propriétaire BON, snapshot puis fusion et livraison main-only. Import des listes imbriquées non inclus. IA/ClamAV OFF.
