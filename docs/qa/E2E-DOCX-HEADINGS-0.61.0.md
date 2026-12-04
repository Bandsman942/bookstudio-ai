# Recette E2E — hiérarchie DOCX v0.61.0-alpha
Candidate : aucune validation propriétaire déclarée.
1. Créer un DOCX Word avec deux titres H1, chacun comprenant H2 et H3, paragraphes et un H4. Importer comme source autorisée ; vérifier l'aperçu H1/H2/H3 et le message H4–H9, sans certificat de fidélité.
2. Tester l'import complet en un manuscrit puis le découpage par titres H1, avec un document de plus de dix chapitres pour forcer plusieurs lots. Ouvrir le Studio, contrôler les styles enregistrés, recharger et vérifier le sommaire et la recherche.
3. Comparer export DOCX et PDF de lecture avec la source, contrôler la hiérarchie prise en charge. Examiner les éléments non pris en charge ; ne pas déclarer une conversion fidèle du document entier.
4. Contrôler ACL, CSRF, confirmation et refus de niveaux invalides sur import simple/batch ; anciens clients sans headingLevel restent H2. Tester FR/EN, mobile et thèmes.
5. CI : tests de reconnaissance de styles, validation simple et batch, conservation du plan, HTTP E2E négatif et régression générale, types/build et documentation. Une CI verte ne prouve pas la recette visuelle réelle. ClamAV/IA OFF, aucune fusion avant E2E propriétaire BON.
