# Recette E2E — recherche Word-like v0.60.0-alpha
Statut : candidate ; aucune validation propriétaire déclarée dans ce document.

1. Dans un livre de plusieurs chapitres, saisir un mot répété, par exemple « intelligence ». Vérifier le total, les extraits surlignés, l'ordre des chapitres et les occurrences multiples dans le même chapitre.
2. Rechercher C++, (IA), accents, ponctuation et un mot dont une partie est en gras. Vérifier la correspondance exacte ; pas de recherche entre blocs séparés. Aucun HTML exécuté, même si le texte ressemble à une balise.
3. Dans le Studio, ouvrir Recherche via le ruban ou la navigation latérale. Cliquer une occurrence, parcourir précédent/suivant entre deux chapitres et deux pages. Vérifier compteur, cible réelle et surlignage orange actif / jaune autres résultats ; vérifier que la recherche ne crée pas de révision ni d'entrée Undo.
4. Modifier un chapitre après recherche, enregistrer, puis naviguer depuis une liste périmée ; vérifier refus ou demande d'actualisation. Brouillon local non sauvegardé, conflit, ressource occupée : pas de saut dangereux.
5. Tester lecteur/éditeur et utilisateur extérieur, livre archivé et ancienne édition. Vérifier aucun accès hors workspace. Tester mobile 320/390/768px et desktop 1440px, FR/EN, clair/sombre, clavier, drawer, connexion faible.
6. Vérifier pagination 30, total stable et limite explicite 30 030 ; refus 422 au-delà du budget 500 chapitres ou 20 Mio. Les surlignages locaux sont bornés à 500 autour de la cible, le remplacement à 500 dans un segment.
7. CI requise : release:check, pnpm test (tests occurrence/chapitre), HTTP E2E PostgreSQL synthétique, typecheck, build, contrôles UI/perf. Une CI verte ne remplace pas la recette propriétaire visuelle. Aucun déploiement avant E2E BON.
