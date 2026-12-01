# Recette propriétaire v0.44.0-alpha — tableaux

**Candidate uniquement, non déployée.** CI complète au SHA final avant recette. En environnement autorisé, sur un livre de test sans données sensibles :

1. Studio → Insertion : créer 3 lignes × 3 colonnes, saisir des nombres, accents, grec, textes gras/italiques et lien sûr. Ajouter/supprimer lignes et colonnes, confirmer suppression, Ctrl+Z et Ctrl+Y.
2. Sélectionner deux cellules voisines et fusionner horizontalement puis verticalement. Contrôler tous les textes ; scinder et vérifier l'absence de perte. Tab/Maj+Tab, en-tête et clavier.
3. Sauvegarder, recharger le chapitre, vérifier le tableau, créer snapshot. Modifier ensuite le tableau et réexporter l'ancien snapshot : structure et texte historiques inchangés. Restaurer en nouvelle édition et vérifier contenu et droits.
4. Export DOCX : ouvrir Word/LibreOffice, vérifier grille, en-tête, fusion, texte, liens et absence de réparation. PDF : grille, fusions et longues tables multipages, aucun débordement ; Markdown : HTML et échappement.
5. Tester tableau de 70 lignes et groupe de cellules fusionnées trop haut : message de refus PDF explicite et aucun export partiel ; DOCX et manuscrit restent disponibles.
6. Vérifier desktop et Android 320/360/390px, défilement horizontal du tableau dans le Studio, thèmes et FR/EN, clavier, accès à l'intelligence éditoriale. Tester lecteur seul et accès non autorisé.
7. Confirmer que l'ancien snapshot sans tableau reste lisible et que les mises à jour concurrentes ne s'écrasent pas.

**Gate automatisé** : `pnpm release:check`, `pnpm test`, `pnpm table:check`, tests domaine et export, HTTP E2E PostgreSQL, typecheck/build. Après validation propriétaire E2E v0.44.0-alpha BON uniquement, snapshot Neon production avant fusion main et déploiement Vercel prod-only, vérification et journal.
