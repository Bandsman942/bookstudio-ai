# Recette E2E — mise en page Word v0.63.0-alpha
Candidate : aucune validation propriétaire déclarée.
1. Préparer un document Word avec H1-H3 et paragraphes, quatre alignements, retraits 0/12/24/36 pt et interlignes 1/1,5/2. Ajouter gras et italique. Vérifier l'aperçu.
2. Ajouter retrait 13 pt, RTL, retrait suspendu, interligne exact, espacement avant/après et style hérité. Vérifier avertissements, absence d'arrondi et maintien de la source. La fidélité complète n'est pas certifiée.
3. Import simple puis plusieurs chapitres et lots. Vérifier attributs, marques et texte dans le Studio après recharge. Comparer DOCX et PDF exportés au fichier source, en distinguant les propriétés non supportées.
4. Tester les métadonnées invalides, clés arbitraires, ACL/CSRF et confirmation. Les anciens clients sans layout conservent le comportement précédent.
5. Vérifier FR/EN, mobile, thèmes, limites et longs paragraphes segmentés. CI : tests de mapping exact, validation, conservation par lots, HTTP E2E négatifs, types/build et documentation. Recette réelle propriétaire distincte.
