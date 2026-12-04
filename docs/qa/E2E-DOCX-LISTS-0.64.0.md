# Recette E2E — listes Word simples v0.64.0-alpha
Candidate : aucune validation propriétaire déclarée.
1. Préparer un DOCX avec listes à puces et décimales simples, deux numId séparés, continuation après paragraphe et départ explicite différent de 1. Vérifier l'aperçu, les marqueurs et le texte formaté.
2. Import simple puis plan complet sur plus de 180 items ; vérifier dans Studio les listes éditables, groupement, départ et continuation de chaque chapitre après sauvegarde/recharge. Comparer les marques directes. Les puces personnalisées sont normalisées et signalées.
3. Vérifier avertissements et texte disponible pour niveaux imbriqués, overrides, numérotation romaine, liste dans un tableau, titre numéroté, paragraphes vides ou incompatibles ; pas de fidélité annoncée.
4. Export DOCX/PDF de lecture et Markdown : comparer marqueurs et départs ; DOCX reste à préfixes textuels, pas de numérotation Word native. La réimportation de cet export ne garantit pas une liste éditable.
5. Rejeter métadonnées invalides, layout incompatible, dépassement de budgets, absence de revue et accès hors périmètre. Vérifier import batch et comptage des items bruts. FR/EN, mobile/desktop et thèmes.
6. CI : tests unitaires de définitions, regroupement, plan et export, HTTP E2E négatifs, contrôles UI, types/build, documentation. La recette navigateur avec un vrai DOCX reste distincte.
