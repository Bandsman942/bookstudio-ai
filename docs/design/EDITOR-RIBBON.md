# Ruban d'édition — BookStudio AI, étape 1 (#68)

## But
Remplacer la barre minimaliste visible sur la capture de l'utilisateur (Titre 1 / Titre 2 / G / I / Liste / Undo / Redo) par un ruban compact, inspiré des logiciels bureautiques, sans surcharger l'éditeur ni interrompre l'écriture.

## Fonctionnalités réalisées dans cette première tranche
- **Accueil** : styles Normal / Titre 1 / Titre 2 / Titre 3, gras, italique, souligné, barré, code inline, listes à puces/numérotées, citation, bloc de code, effacer le formatage, annuler/rétablir.
- **Insertion** : liens externes HTTP(S) et mailto validés, suppression de lien, séparateur horizontal, saut de ligne.
- Les boutons mettent leur état actif à jour via `useEditorState`, sans forcer le rerender de tout le document à chaque frappe.
- Ruban horizontal défilant au toucher sur petit écran ; **aucun** bouton flottant superposé au manuscrit.
- ARIA tablist/tab/tabpanel, nom explicite de chaque commande, boutons actifs avec `aria-pressed`, contour clavier `:focus-visible`, compatibilité thème clair/sombre/système et dictionnaires FR/EN.
- Les commandes restent absentes pour les utilisateurs en lecture seule.

## Intégrité et sécurité
- L'éditeur utilise le `StarterKit` Tiptap 3, qui inclut liens et soulignement. Les liens automatiques au collage/à la frappe sont désactivés et seuls `https://`, `http://`, `mailto:` explicitement autorisés peuvent être créés.
- `assertValidDocument` accepte les marques `underline` et `link`, rejette protocoles dangereux et attributs inattendus. Une requête API reste soumise au contrôle de session, d'origine, aux droits et aux révisions.
- Exports DOCX : marques soulignées et liens extérieurs conservés via relations OpenXML. Markdown : liens et style simple conservés ; PDF lecture : mise en forme inline et annotations de lien via PDFKit. Ces exports sont testés, mais la fidélité d'un document complet n'équivaut pas encore à Microsoft Word.
- Aucun chargement de fichier utilisateur, aucune donnée envoyée à l'IA, et aucune nouvelle variable d'environnement.

## À suivre, par étapes indépendantes du cahier des charges
- Tableaux avec cellules, insertion et redimensionnement ; conserver la structure et les propriétés à l'export.
- Images : stockage original **privé**, antivirus, légendes, droits/alt, optimisation adaptative ; dépend du blocage #46.
- Polices, couleurs, surlignage, alignements, retraits, espacements, sous/superscripts ; normalisation du modèle et de l'export.
- Pagination imprimable fidèle, styles de titres/numérotation, en-têtes/pieds, table des matières automatique, notes de bas de page.
- Commentaires inline sur sélection, suivi des modifications et approbation versionnée.
- Bibliographie CSL/DOI et modèles éditoriaux selon ouvrage.

**Ne pas afficher des outils non opérationnels** avant que modèle, validation, export et E2E les prennent en charge. Éviter de promettre l'équivalence complète Word tant que les parcours ne la prouvent pas.

## v0.48.0-alpha — refonte professionnelle (#214)
Le ruban reprend le principe visuel de Word fourni par le propriétaire : onglets textuels Accueil/Insertion, groupes séparés et identifiés, icônes SVG de 18–23 px à traits homogènes, sans emoji ni police externe. AppIcon est enrichi sans dépendance et reste décoratif (aria-hidden, focusable=false). Les commandes utilisent leurs noms FR/EN via aria-label et title. Les groupes de boutons sont disposés en deux rangées lorsque pertinent ; styles et valeurs de retrait/interligne/couleurs/symboles restent des sélecteurs natifs accessibles. Alignements directs avec quatre boutons et réinitialisation distincte, historique Undo/Redo désactivé si impossible, actions de tableaux avec icônes spécialisées et confirmation destructive, notes et consultation accessibles. Les couleurs actives sont identifiées par la valeur du sélecteur et un trait de couleur indicatif, sans modifier la palette persistée.
Clavier : Tab/Shift+Tab, Entrée/Espace, flèches/Home/End pour les onglets, contour focus-visible. Desktop 32 px, mobile/pointeur tactile 44 px et défilement horizontal interne indépendant du manuscrit ; thème clair/sombre via tokens existants. Pas de nouvelle fonction simulée (police, taille, presse-papiers, images, dictée, etc. restent hors de ce lot). Les commandes, ACL, validation, autosave et exports gardent leur contrat ; pas de changement de modèle, migration ou API. La recette visuelle reste indispensable, en particulier écrans 320/360/390 px, zoom et largeur réduite par les panneaux latéraux.

## v0.49 — Sélecteur de taille (#216)
Le groupe Police contient un sélecteur natif en points et ses cinq commandes SVG ; les états Style/Mixte/taille commune sont calculés sur la sélection. Le changement de taille utilise une transaction ProseMirror unique, validée par le domaine avant dispatch. Le contrôle est désactivé hors sélection de texte dans un seul paragraphe ou titre racine ; note atomique, code et blocs imbriqués exclus. Cibles tactiles 44 px, thèmes, FR/EN ; aucune dépendance ou fonte réseau supplémentaire. Les tailles appartiennent aux marques explicites du manuscrit, non à un gabarit de publication.

## #218 — Affichage
Onglet Affichage avec icônes SVG pour modes continu/paginé, concentration, panneaux et saut de page. Le mode paginé est un aperçu PDF A4 en lecture seule de la révision sauvegardée, non une grille de pages éditables. Compteur réel transmis par le renderer PDF via en-tête, cache privé no-store. Le navigateur gère le zoom et la navigation PDF ; téléchargement de secours sur mobile. Les vues ne modifient pas le JSON ni les révisions. Le saut de page est un nœud atomique root validé, indépendant d'un simple saut de ligne. Navigation et panneau droit compacts, détail d'aide repliable, accès FR/EN.

## v0.50 — Familles de polices
Sélecteur natif FR/EN à côté de la taille, deux familles OFL existantes, polices web latines locales, marque éditorialFontFamily validée et transaction unique, état Mixte et retour au style. Le navigateur peut substituer des glyphes non couverts. La taille reste indépendante ; pas de police personnalisée ou de changement global des styles.

## v0.51 — Typographie des tableaux
Les sélecteurs existants partagent désormais editorialFontLocation avec le serveur : paragraphes/titres racine et paragraphes de cellules/en-têtes de tableaux racine. Une sélection textuelle dans un seul paragraphe, hors code et note atomique, est nécessaire. La commande valide la transaction avant dispatch. Le garde tableau conserve ses limites et sa validation à chaque changement de grille.

## v0.52 — Pagination des tableaux
Le bouton Tableau et les commandes d'en-tête existants sont inchangés. La répétition PDF est dérivée de la grille du manuscrit ; aucun nouveau bouton, attribut ni permission. Voir docs/design/TABLE-PAGINATION-0.52.0.md.

## v0.53 — Styles académiques
Sélecteur Style éditorial dans Accueil/Typographie : Texte courant, Résumé, Légende. FR/EN, contrôle natif accessible, disponibilité uniquement sur un paragraphe racine ; transaction validée avant dispatch. Attribut editorialStyle distinct des marques et du layout explicite. Les presets sont finis et ne sont pas des gabarits personnalisables ; réinitialisation indépendante. Les titres restent dans le sélecteur de styles structurels existant.

## v0.54 — Légende de tableau numérotée
Nouveau choix FR/EN dans le sélecteur Style éditorial existant. Seul un paragraphe racine peut porter ce rôle. Les décorations dérivées des nœuds racine affichent un préfixe numérique neutre ou un avertissement d'absence de tableau adjacent, sans transaction de persistance. Recalcul uniquement en cas de changement de document. La projection des exports utilise le même calcul. Aucun nouveau bouton ou identifiant de tableau.

## v0.55 — Inventaire des tableaux
Carte locale dans le panneau Intelligence éditoriale existant, calcul via tableInventory réutilisant tableCaptionNumbers, mise à jour pendant le checkpoint de sérialisation déjà coalescé. FR/EN, repli natif details/summary, lecture seule, aucun nouvel appel réseau ni permission. Les compteurs distinguent les légendes vides des tableaux sans légende numérotée. La liste imprimée est une projection du snapshot, pas un nouveau nœud éditorial.

## v0.56 — Équation textuelle numérotée
Choix FR/EN dans le sélecteur Style éditorial existant, limité au paragraphe racine. Centrage CSS par défaut, priorité aux attributs explicites. Suffixe (n) dérivé par décoration ProseMirror, calcul linéaire sur les blocs racine et le texte des seules équations. Réutilise les caractères spéciaux et les marques scientifiques. Numéro non copié dans le JSON, aucun nouveau bouton ni éditeur de syntaxe.

## v0.59 — Ruban Word-like intégré (#249)
Sept onglets fixes dans le mode édition ; trois en lecture seule, aperçu A4 ou panneau d'ouvrage. La navigation est déterminée par availableRibbonTabs/visibleRibbonTab/nextRibbonTab, roving tabIndex, ARIA tab/tabpanel, focus clavier et débordement horizontal indépendant. Accueil conserve toutes les commandes existantes de base et la typographie ; Mise en page réutilise ParagraphLayoutTools mode layout ; Références réutilise le style éditorial et EditorialNoteTools. Insertion conserve TableTools et ScientificSymbolTools et ouvre le registre au lieu d'une insertion factice. Révision ouvre les panneaux existants via signaux de demande monotones et ancres des commentaires/repères. Fichier monte sur demande StudioResourcePanel et les composants BookSourceFiles, BookMediaRegistry et SnapshotsPanel ; pas de requête supplémentaire initiale ni de nouvel éditeur. Le viewport central défile indépendamment ; editor.setEditable(false) et le contenu DOM est masqué sans remonter EditorContent. Entrée conditionnée à l'état sauvegardé et à l'absence de conflit ou récupération ; navigation/sortie bloquées pendant transfert, aperçu source, tâche snapshot ou édition de métadonnées. Les snapshots utilisent le garde canCreateNow et allowRestore=false en Studio, lien vers fiche pour restaurations globales. Droits serveur inchangés, aucun nouveau service/route/migration du ruban. FR/EN, thèmes, touches et petite largeur. Tests purs de navigation et contrats structurels ; recette navigateur physique distincte.

## v0.62 — sélection multi-paragraphes (#256)
Les commandes de layout parcourent les blocs racine compatibles touchés ; une fin au début du prochain bloc l'exclut. Les attributs sont modifiés dans une transaction validée, sans remplacement de texte, avec sélection restaurée et séparation d'historique. Les valeurs mixtes sont affichées par propriété. Les familles et tailles s'appliquent aux plages de texte dans plusieurs blocs racine compatibles ; une cellule conserve sa restriction à un paragraphe, et les structures non prises en charge sont refusées.
