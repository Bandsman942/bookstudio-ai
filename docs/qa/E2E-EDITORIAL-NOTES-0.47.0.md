# Recette propriétaire v0.47.0-alpha — notes et citations manuelles

Candidate non déployée. Sur environnement autorisé, livre de test non sensible :

1. Studio Insertion : ajouter une note après un mot, une citation manuelle, une troisième note avant les deux autres. Vérifier numérotation, texte principal intact, consultation, modification, suppression confirmée, Undo/Redo.
2. Sélection de texte, cellule, liste, titre : insertion indisponible ; tentative de déplacer une note hors paragraphe racine refusée. Note vide ou trop longue invalide ; refus sans écrasement. Tester collage et lecteur seul.
3. Sauvegarder/recharger, consulter historique, créer snapshot, modifier une note, réexporter snapshot initial et restaurer nouvelle édition. Vérifier numéros, textes exacts, ACL et refus de modification concurrente.
4. Export DOCX Word/LibreOffice : vraies notes de bas de page, ordre continu sur 2 chapitres, aucune réparation. PDF : repères et notes de fin de chapitre, pagination et caractères accentués/grecs, absence de chevauchement. Markdown HTML : repères et texte échappé, note de chapitre. Aucun export partiel si glyphe non couvert.
5. Tester Android 320/360/390 px et desktop, FR/EN, clair/sombre, clavier, ancienne révision sans note et tableaux existants. Les notes sont séparées de la recherche de prose et ne sont pas des sources vérifiées.

Gate : release:check, test, notes:check, E2E HTTP PostgreSQL, TypeScript, build au SHA final. Attendre E2E v0.47.0-alpha BON, snapshot Neon avant fusion, production depuis main uniquement, contrôles et journal. Aucun déploiement de branche.
