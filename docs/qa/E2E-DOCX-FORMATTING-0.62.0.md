# Recette E2E — formatage direct Word v0.62.0-alpha
Candidate : aucune recette propriétaire déclarée.
1. Créer un DOCX avec paragraphes et H1–H3 comprenant gras, italique, soulignement simple, barré, combinaisons, mots partiellement formatés, accents et emoji. Inclure un formatage désactivé et un style hérité. Vérifier aperçu, avertissements et texte intégral.
2. Import simple puis découpage complet et plusieurs lots : recharger le Studio et vérifier les marques et le sommaire. Comparer le texte extrait, la mise en forme et les exports de lecture au document source. Les styles hérités ou objets non couverts ne doivent pas être présentés comme convertis fidèlement.
3. Vérifier limites de 128 plages par bloc, 2 000 par lot et 120 000 dans l'aperçu ; segmentation automatique par lot, refus explicite du dépassement incompatible. Aucune perte silencieuse de plages.
4. Rejeter liens/attributs arbitraires, plages chevauchantes, hors bornes ou coupant une paire UTF-16 ; ACL/CSRF et revue obligatoires. Les anciens clients sans plages conservent le comportement textuel.
5. Contrôler FR/EN, mobile/desktop, thème et PDF/DOCX. CI : tests de reconnaissance des marques directes, validation simple/batch, budget du plan, HTTP E2E négatifs et régressions, types/build et documentation. L'aperçu navigateur et la comparaison Word réelle sont à valider séparément. ClamAV/IA OFF.
