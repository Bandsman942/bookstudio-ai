# Recette E2E — Ruban d'édition professionnel FR/EN et thèmes (version candidate après v0.6.0)

**Statut : non publié ; E2E utilisateur obligatoire avant prochaine release.**
La validation automatisée ne remplace pas un vrai essai en session utilisateur.

1. Ouvrir un chapitre en mode éditeur. Vérifier **Accueil** et **Insertion** ; l'ancienne barre « Titre 1 / Titre 2 / G / I / Liste » ne doit plus être visible. Les éléments sont regroupés, pas dispersés.
2. Dans **Accueil** : essayer Normal, Titre 1, 2 et 3 ; gras, italique, souligné, barré, code inline ; désactiver/réactiver et vérifier les états actifs des boutons au déplacement du curseur.
3. Dans les paragraphes : liste à puces et numérotée, citation, bloc de code ; effacer la mise en forme et annuler/rétablir. Le texte ne doit pas être supprimé involontairement.
4. Dans **Insertion** : créer un lien sur une sélection puis un lien sans sélection ; vérifier la présence du texte et l'URL ; retirer le lien. Refuser `javascript:`, `data:`, `file:`, entêtes CR/LF et URL comportant des identifiants HTTP.
5. Insérer un séparateur horizontal et un saut de ligne ; sauvegarder, changer de chapitre, revenir : contenu et formatage doivent persister, sans régression de `revisionSeq`.
6. Créer une **version nommée** ; exporter DOCX et ouvrir dans Microsoft Word ou LibreOffice pour confirmer les titres, les liens cliquables et le soulignement. Vérifier Markdown et PDF pour la lecture et les liens autorisés ; aucune URL dangereuse dans les fichiers.
7. Avec un rôle **VIEWER**, aucun ruban de modification ne doit apparaître ; tentative API de modification toujours refusée.
8. **Clavier** : Tab, flèches de navigation adaptées aux onglets, Entrée/Espace, Échap pour fermer le dialogue de lien. Focus net dans les deux thèmes. Tester lecteurs d'écran si possible.
9. **Mobile** 320/375/768 px, zoom 200 % : ruban défilant horizontalement, aucune action coupée ou chevauchée et frappe du texte possible avec clavier virtuel.
10. **Langues** : français/anglais depuis les menus de préférences ; titres, descriptions et commandes suivent la langue sans changer la langue du contenu du livre.
11. **Thèmes** : clair, sombre, système ; les boutons actifs, le ruban, les champs du dialogue et la page de texte restent lisibles, et les boutons « ⋯ » demeurent transparents au repos mais visibles au focus clavier.
12. **Réseau faible** : Slow 3G, puis hors-ligne/retour réseau ; le ruban ne doit pas relancer un fetch par clic et l'autosauvegarde ne doit pas perdre les nouvelles marques, ni afficher « Enregistré » avant confirmation du serveur.
13. **Non-régression** : commentaires, snapshots, versions, recherche, archives, permissions, logout. Les exports DOCX/PDF/Markdown doivent fonctionner comme avant.

**Livraison** : CI réussie, tests d'intégrité, E2E complet déclaré bon par le propriétaire, snapshot Neon, publication privée sur `main`, tag SemVer et journal de déploiement après READY. Aucune fusion de la release ni déploiement sur simple validation technique d'une PR.

## Recette complémentaire v0.48.0-alpha (#214)
- Vérifier sur desktop que chaque commande de modification du ruban (Accueil et Insertion, typographie, marques, tableaux, notes) possède une icône nette ; aucune flèche/emoji/glyphe improvisé comme substitut de bouton. Comparer la lisibilité et le groupement à l'exemple Word fourni, sans exiger de copie pixel à pixel.
- Survol et clavier : nom FR/EN exact, focus visible, onglets via flèches/Home/End, Tab et Entrée/Espace, distinction actif/désactivé ; Undo/Redo indisponibles si historique vide, lecteur sans ruban. Vérifier états gras/italique/souligné, couleurs/exposants, alignements gauche/centre/droite/justifié et réinitialisation indépendante puis complète.
- Tableaux : vérifier toutes les icônes ajout/suppression lignes/colonnes, fusion/scission, en-tête et suppression du tableau (confirmation). Notes/citations : ajout, liste des notes, modification/suppression et sauvegarde selon recette #212. Tester symboles, lien/suppression du lien, séparateur et saut de ligne.
- Mobile 320/360/390 px, tablette et desktop avec panneaux : défilement horizontal propre au ruban, zones tactiles 44 px, pas de scroll global, pas de rognage ni perte de sélection, menu déroulant natif utilisable ; vérifier zoom 200 %, clair/sombre et FR/EN. Aucun nouveau bouton fictif.
- Tests CI structurels dans tools/check-editor-ribbon.mjs, tests métiers/exécution E2E et build sur SHA final ; la recette visuelle sur navigateur/appareil est à effectuer par le propriétaire. Pas de déploiement de la branche.

## Complément v0.49
Vérifier le sélecteur de taille en points dans Police, les états Style/Mixte/taille commune et la disponibilité sur sélection de texte racine ; tester clavier/mobile 320–390 px et clair/sombre. Recette détaillée : docs/qa/E2E-FONT-SIZE-0.49.0.md.

## Complément v0.50
Vérifier sélecteur de famille à côté de la taille, FR/EN, état Mixte, retour à la police du style, clavier, mobile, clair/sombre et absence de modification de taille. Recette : docs/qa/E2E-FONT-FAMILY-0.50.0.md.

## Complément v0.51
Sélectionner un mot dans un en-tête ou une cellule : taille et famille actives ; sélection de cellules entières inactive. Tester réinitialisations, fusion/scission, thème clair/sombre, mobile et exports. Recette : docs/qa/E2E-TABLE-TYPOGRAPHY-0.51.0.md.

## Complément v0.52
Vérifier un tableau sur plusieurs pages avec premier rang d'en-tête, cellules fusionnées et notes : aperçu et PDF répètent l'en-tête éligible, sans modifier le manuscrit. Recette : docs/qa/E2E-TABLE-PAGINATION-0.52.0.md.

## Complément v0.53
Vérifier le nouveau sélecteur éditorial dans Typographie, style Résumé/Légende, retour Texte courant et conservation de la mise en forme explicite, clavier/mobile et clair/sombre. Recette : docs/qa/E2E-EDITORIAL-STYLES-0.53.0.md.

## Complément v0.54
Vérifier le nouveau choix Légende de tableau numérotée, insertion après un tableau, réordonnancement, suppression et état orphelin, FR/EN, mobile, thèmes, export et snapshot. Recette : docs/qa/E2E-TABLE-CAPTIONS-0.54.0.md.

## Complément v0.55
Vérifier les compteurs de tableaux et légendes, états vide/orphelin, répertoire repliable, FR/EN, mobile, thèmes et liste des tableaux exportée à partir du snapshot. Recette : docs/qa/E2E-TABLE-INDEX-0.55.0.md.

## Complément v0.56
Vérifier style équation textuelle, suffixes automatiques, alignement par défaut et override, suppression/réorganisation, notes et marques, retour texte courant, FR/EN, mobile, thèmes, snapshots et exports. Recette : docs/qa/E2E-TEXT-EQUATIONS-0.56.0.md.

## Complément v0.59 #249
Recette des sept onglets et de tous les parcours réutilisés : [E2E-WORDLIKE-STUDIO-0.59.0.md](E2E-WORDLIKE-STUDIO-0.59.0.md). En lecture seule/A4/outils d'ouvrage, Fichier/Révision/Affichage uniquement. Tester les deux rails défilants, clavier, retour au chapitre, protections sauvegarde et opération active. Tests statiques et purs ne remplacent pas les essais navigateur.
