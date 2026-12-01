# Recette propriétaire v0.46.0-alpha — marques scientifiques

Candidate non déployée. Sur environnement autorisé et livre de test non sensible :

1. Accueil → Marques scientifiques : sélectionner du texte, appliquer chaque couleur/surlignage, les retirer ; CO2 avec 2 en indice, x3 avec 3 en exposant ; basculer entre scripts. Tester gras/italique/lien et Undo/Redo. Code non éligible.
2. Insertion → Caractères spéciaux : insérer tous les symboles disponibles. Tester sélection et saisie clavier, texte long et tableaux avec cellules formatées. FR/EN, desktop/mobile 320/360/390 px, contraste clair/sombre.
3. Sauvegarder/recharger, créer snapshot, modifier puis vérifier export historique, restauration comme nouvelle édition. Invalidité de palette et scripts incompatibles : HTTP 400 sans écrasement ; ACL lecture seule.
4. DOCX Word/LibreOffice : couleurs, fonds, indices/exposants réels, texte grec, tableaux, aucune réparation. PDF : vérifier visuellement fond et position des scripts, texte multiligne, alignement et pagination ; vérifier glyphes et absence de chevauchement. Markdown HTML : styles et contenu échappé.
5. Vérifier anciens chapitres, tableaux, typographie v0.45, limites PDF et notifications ; aucun export partiel.

Gate : release:check, test, science:check, E2E HTTP PostgreSQL, typecheck et build au SHA final. Attendre E2E v0.46.0-alpha BON avant snapshot Neon, fusion et production main-only. Aucun déploiement de branche.
