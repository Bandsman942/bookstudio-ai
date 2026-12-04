# Typographie Word à l'import — v0.67, #265

Nouvelle livraison explicitement autorisée après la v0.66 intégrée, distincte des anciennes versions intermédiaires supprimées. Parents #7/#10/#74, CDC §5.3 et roadmap v1.1. Objectif : réutiliser les marques typographiques déjà prises en charge par le domaine, le Studio et les exports, sans schéma de données nouveau ni CSS arbitraire.

## Contrat de revue

Un span existant `{from,to,marks}` accepte en plus `format` optionnel : `{fontFamily?,fontSize?,color?,highlight?,script?}`. Au moins une marque ou une propriété de format est obligatoire. Format non vide, clés fermées, valeurs exactes et typées ; aucune valeur null, coercition, URL, CSS, police arbitraire ou couleur hexadécimale libre dans la requête. UTF-16, ordre, non-chevauchement et limites existantes conservés : 128 spans/bloc, budgets cumulés 2000 annotations par requête et 120000 par aperçu. Un format compte comme partie du span ; sa taille est bornée à cinq champs de palettes finies.

Mappings vers le modèle existant : fontFamily → editorialFontFamily, fontSize → editorialFontSize, color → editorialColor, highlight → editorialHighlight, script → superscript/subscript. Le serveur reconstruit ces marques et applique la validation documentaire complète, en plus des liens/notes. Les imports simple/bulk et les révisions immuables ne changent pas de route, d'ACL, de CSRF ou de politique de source.

## Résolution OOXML locale

- `rFonts` : IBM Plex Sans → plex, Noto Sans → noto, comparaison de casse sans substitution. ascii et hAnsi explicites doivent tous deux être présents et les familles cs/eastAsia éventuellement déclarées doivent correspondre. Mélange ou thème non résolu : omission et FONT_FAMILY_REVIEW. Les propriétés héritées rFonts fusionnent attribut par attribut ; une valeur explicite retire le thème hérité correspondant et inversement.
- `sz` : demi-points vers tailles exactes du domaine (8,9,10,11,12,14,16,18,20,22,24,26,28,32,36 pt). Pas d'arrondi. szCs contradictoire/isolé : FONT_SIZE_REVIEW, car une seule taille éditoriale ne représente pas cette différence.
- `color` : correspondance exacte des cinq couleurs TEXT_COLORS ; thème/tint/shade ou hex hors palette signalé COLOR_REVIEW. `auto` retire la couleur héritée et revient au défaut du modèle.
- `highlight` : yellow/green/cyan/magenta vers les quatre couleurs de lecture existantes ; normalisation explicitement signalée HIGHLIGHT_NORMALIZED. `shd` clear/fill exact de la palette restitue le format émis par l'exporteur ; motifs/thèmes refusés avec avertissement. highlight prévaut sur shading ; none laisse voir le shading représentable, auto/clear remet le défaut.
- `vertAlign` : superscript/subscript, baseline retire le script hérité. Autres valeurs : SCRIPT_REVIEW.

Ordre conservé : docDefaults → style paragraphe basedOn → style caractère basedOn → run direct. Les chaînes restent bornées à 16 et les styles à 2048. Une propriété directe unsupported remplace l'héritée puis est omise/avertie ; pas de repli silencieux sur un ancien style. Les sémantiques toggle de gras/italique/barré non résolues intégralement restent averties comme en v0.66. Aucune lecture de thème, fontTable, police distante ou URL.

Références : [tailles OOXML en demi-points](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.wordprocessing.fontsize?view=openxml-3.0.1), [rFonts](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.wordprocessing.runfonts?view=openxml-3.0.1), [vertAlign](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.wordprocessing.verticaltextalignment?view=openxml-3.0.1). Le mapping reste volontairement plus étroit que le standard.

## Contexte, découpage et exports

Polices et tailles seulement dans paragraphes/titres racine et paragraphes de cellules, conformément à editorialFontLocation. Dans les listes, l'aperçu omet ces deux propriétés et avertit ; le serveur refuse tout payload qui tente de les y placer. Couleurs, fond et script autorisés selon les emplacements déjà validés par le domaine. Aucune extension implicite du schéma des listes.

Fusion et découpage de spans conservent format et paires Unicode. Pas de fusion entre formats différents ; les formats normalisés ont un ordre de clés stable. Le plan complet compte et découpe avec les budgets existants et préserve les blocs/tableaux indivisibles. Le JSON source n'est jamais modifié par l'export. L'aperçu affiche les propriétés finies avec les fontes locales déjà chargées ; aucune feuille CSS issue du document n'est exécutée.

## Compatibilité et limites

Les anciens spans à quatre marques restent valides. Ancien parseur/serveur v0.66 ne reconnaît pas le nouveau champ format : en rollback, recharger l'interface avant nouvel import et bloquer les reprises de payloads v0.67. Les documents déjà importés utilisent des marques existantes compatibles v0.66, sans migration/réécriture d'historique. Aucune nouvelle dépendance, variable, route ou service. IA/ClamAV et accès aux binaires inchangés.

Pas de résolution complète des styles Word, polices universelles, fidélité générale, rendu visuel Word ou PDF entrant/OCR. Les omissions précédentes restent documentées. Les couleurs et fontes non représentables sont explicitement signalées ; aucun taux d'accomplissement recalculé. CI complète au SHA final et nouvelle validation E2E v0.67 BON avant fusion/publication.
