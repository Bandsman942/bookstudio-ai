# Roadmap BookStudio AI v1.1 — 1er décembre 2026

Feuille de route validée par le propriétaire le 1er décembre 2026. Référence : `docs/CAHIER_DES_CHARGES_v1.md` §19. Le cahier des charges v1 reste la référence métier.

## Baseline estimative (production v0.42.0-alpha)
| Lot | Poids | Accompli | Restant |
|---|---:|---:|---:|
| 0 Fondations | 15% | 85% | 15% |
| 1 MVP | 35% | 75% | 25% |
| 2 IA/bibliographie | 22% | 5% | 95% |
| 3 Collaboration | 12% | 25% | 75% |
| 4 Publication | 10% | 10% | 90% |
| 5 Commercialisation | 6% | 5% | 95% |
| Total pondéré | 100% | 44,4% | 55,6% |
P0 pondéré : 78%. Estimations, non certification ni effort horaire. Une candidate non déployée ne compte pas comme livrée.

## Ordre de réalisation
- [x] 1. P0 — v0.43 #199 / #200 livrée le 01/12/2026, CI #292 et E2E BON.
- [ ] 2. P0 — éditeur professionnel #6 #73 #74 : tableaux avancés, images/légendes, notes, styles/équations, fidélité aux exports.
- [ ] 3. P0 — import DOCX/PDF et OCR #7 #8, exports #10, corpus de longs manuscrits.
- [ ] 4. P0 — sécurité, charge et résilience #4 #11 #61 #104 #126 #131 #133 ; ClamAV en parallèle dès serveur disponible, ouverture publique bloquée jusque validation réelle.
- [ ] 5. P1 — passerelle IA, consentement, suggestions ancrées #12 #16, analyse profonde et RAG #13. Aucune mutation automatique.
- [ ] 6. P1 — sources, CSL, DOI et collisions #14 #15 ; en parallèle après socle de données/permissions.
- [ ] 7. P1 — plan, notes, inspirations, bible narrative/scientifique, glossaire (CDC §8).
- [ ] 8. P1 — collaboration, suivi des modifications #17 #75 ; Yjs seulement après ADR et preuve de sûreté.
- [ ] 9. P2 — gabarits, couverture, EPUB 3, PDF impression, prévol #18.
- [ ] 10. P2 — SSO, facturation, quotas, support et API DTSC #19 #20 #21.

## Jalons cibles (non calendaires, indicatifs)
v0.43–0.49 consolidation ~50% ; v0.50 MVP ~58% ; v0.60 IA/bibliographie ~75% ; v0.70 collaboration/création ~85% ; v0.80 publication ~95% ; v0.90-beta recette/commercialisation ~98% ; v1.0 stable 100%. Recalculer à chaque livraison sur les preuves, pas sur le numéro de version.

## Porte de livraison
Issue → branche → PR et documentation complète → CI verte au SHA final → E2E propriétaire BON → snapshot Neon avant fusion → main → Vercel production uniquement, Preview OFF → sondes et journal. Ne jamais activer l'IA externe ou ClamAV sans prérequis et validation. Aucun déploiement public prématuré.

Baseline historique : v0.42.0-alpha. Production vérifiée : v0.58.0-alpha le 03/12/2026 (PR #245, CI #395, E2E BON, snapshot Neon, Vercel READY, health/version 200). #247 v0.59 candidate : registre éditorial privé des illustrations, parents #6/#73/#74/#10 ouverts. Estimations historiques conservées jusqu'à revue des critères de lots.

## Méthode de suivi
Avancement global = somme des poids de lots multipliés par leurs taux d'accomplissement. Réviser les taux sur critères de recette, preuves d'intégration et limites documentées ; ne pas confondre progrès de code et disponibilité en production. Les jalons sont des objectifs d'ensemble et peuvent inclure des travaux transversaux anticipés. Une nouvelle estimation justifiée est requise à chaque version significative.

### Complément v0.59 — BS-005i #249
Le propriétaire demande un Studio Word-like intégrant toutes les commandes éditoriales existantes ; la candidate #248 inclut désormais le registre #247 et ce complément #249. Sept onglets et outils d'ouvrage à la demande dans le viewport du Studio ; mêmes moteurs et ACL ; restaurations globales via fiche. La sécurité des binaires demeure P0. La CI #400 du registre seul ne certifie pas le nouveau SHA ; refaire CI et E2E. Aucun recalcul du taux d'accomplissement global.

### v0.60 — recherche Word-like (#250)
Le lot de recherche demandé par le propriétaire ajoute les occurrences et la navigation Studio dans les révisions sauvegardées. Production v0.59 Vercel READY, contrôles health/version non confirmés ; v0.60 candidate non fusionnée. Import fidèle et sécurité des médias restent prioritaires, aucune activation IA ni hausse chiffrée automatique.

### v0.61 — import Word : hiérarchie des titres (#252)
La v0.60 est READY (PR #251, CI #405, E2E BON), voir journal. Le lot P0 conserve les titres explicitement reconnus H1–H3 à l'import revu ; aucune certification générale de fidélité. Pas de recalcul d'avancement global.

### v0.62 — import Word : formatage direct (#254)
La v0.61 est READY (PR #253, CI #407, E2E BON), voir journal. Le lot P0 conserve quatre marques directes après revue ; styles hérités et structures complexes restent à traiter. Aucun recalcul d'avancement global ni certification générale de fidélité.

Complément #256 à v0.62 : commandes typographiques multi-paragraphes dans le Studio, valeurs mixtes et transactions atomiques ; CI renouvelée sur le SHA final.

### v0.63 — import Word : mise en page directe (#257)
La v0.62 est READY (PR #255, CI #419, E2E BON), voir journal. P0 : alignement, retrait et interligne directs représentables après revue. Les propriétés complexes restent à traiter. Aucun recalcul d'avancement global ni attestation de fidélité générale.

### v0.64 — import Word : listes simples (#259)
La v0.63 est READY (PR #258, CI #421, E2E BON), voir journal. P0 : listes directes de niveau 0 à puces/décimales, continuité et limites documentées. Les cas complexes et le DOCX natif des listes restent à traiter. Aucun recalcul global ni attestation générale de fidélité.

### v0.65 — export natif des listes (#261)
La v0.64 est READY (PR #260, CI #423, E2E BON), voir journal. P0 : export natif et hiérarchique ; l'import imbriqué reste distinct pour garantir la continuité au découpage. Aucun recalcul global ni certification visuelle Word.

### v0.66 — livraison intégrée des cinq chantiers (#263)
Décision propriétaire du 4 décembre 2026 : après E2E v0.65 BON et publication vérifiée, regrouper les cinq lots dans une seule v0.66 et une seule PR, sans v0.67–v0.70 intermédiaires. Import listes imbriquées, styles inherited/custom bornés, tableaux/fusions, liens sûrs et notes éditoriales, corpus synthétique DOCX/PDF de lecture, round-trip DOCX et longs manuscrits. Production v0.65 READY main 346497da, sondes 200, journal réel disponible.

La candidate v0.66 ne compte pas comme livrée. CI complète au SHA final, recette visuelle et validation propriétaire nouvelle requises. Parents #7 #8 #10 #6 #73 #74 partiels et ouverts ; PDF/OCR, formats avancés, binaires/antivirus, illustrations et corpus réel restent à traiter. Aucun recalcul chiffré d’avancement, les estimations historiques ne sont pas une certification.

### Nouvelle v0.67 — typographie Word à l’import (#265)
Le 4 décembre 2026, après E2E v0.66 BON et fusion #264, le propriétaire autorise explicitement une nouvelle v0.67, distincte des anciennes versions intermédiaires supprimées. Production v0.66 READY main 8284cba8, CI #429 SUCCESS et health/version 200 (journal).

P0 #7 #10 #74 : propriétés typographiques déjà représentables dans le Studio à l’import Word, styles hérités/directs, palettes bornées, avertissements, listes/cellules, révisions et round-trip. Candidate non fusionnée/non déployée jusqu’à CI finale et BON v0.67. Parents partiels maintenus ; pas de recalcul d’avancement ou de certification visuelle/PDF entrant/antivirus.

### v0.68 — rapport de revue DOCX (#267)
Après E2E v0.67 BON, PR #266 fusionnée et publiée (CI #430/#431 SUCCESS, main c86535b8, READY, sondes 200 ; journal). #265 clôturée, parents ouverts. Prochaine tranche P0 CDC §5.3 : inventaire extrait, diagnostics et repères XML bornés, empreinte source, export local privé FR/EN. Ce rapport ne mesure pas les pages/chapitres source et ne constitue pas encore le ImportReport persistant complet. Nouvelle candidate v0.68, non fusionnée/non déployée, CI finale puis BON v0.68 requis. Import PDF/OCR, médias sûrs, corpus réel et autres P0 inchangés. Aucun pourcentage d’accomplissement déduit.
