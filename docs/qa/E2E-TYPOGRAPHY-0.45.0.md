# Recette propriétaire v0.45.0-alpha — typographie

Candidate non déployée. Sur environnement de recette autorisé, livre non sensible :

1. Créer plusieurs paragraphes et un titre H2 avec texte accentué, grec, gras, italique, lien et saut de ligne. Studio Accueil → Typographie ; tester chaque alignement, retrait, interligne et reset. Contrôler que seul le bloc actif change, Undo/Redo et conservation des marques.
2. Sélectionner plusieurs blocs, liste et cellule : commandes indisponibles. Déplacer un paragraphe formaté dans une liste : refus ou réinitialisation explicite, jamais de perte de texte. Coller HTML styles invalides : aucun CSS arbitraire.
3. Sauvegarder/recharger, vérifier propriétés. Créer un snapshot, modifier la mise en forme, réexporter l'ancien snapshot et restaurer en nouvelle édition. ACL, conflit et erreur de validation ne doivent pas modifier la révision.
4. DOCX dans Word/LibreOffice : alignement, retrait, interligne, styles et liens. PDF : paragraphe mixte, texte long multiligne, retour à la ligne et absence de chevauchement ; comparer visuellement. Markdown HTML : styles et échappement. Vérifier anciens chapitres et tableaux v0.44.
5. Android 320/360/390 px et desktop, FR/EN, clair/sombre, ruban accessible, focus et clavier. Vérifier rôle VIEWER.

Gate : release:check, test, typography:check, exports, E2E HTTP PostgreSQL, TypeScript, build au SHA final. Attendre E2E v0.45.0-alpha BON avant sauvegarde Neon, fusion et déploiement. Aucun déploiement de branche.
