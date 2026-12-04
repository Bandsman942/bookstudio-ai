# Guide utilisateur — gestion des ouvrages et des chapitres

**BookStudio AI | Français / English | Guide actualisé pour la candidate v0.41.0-alpha (non publiée).**
Accès privé : les capacités réelles dépendent de votre rôle dans l'espace de travail.

## 1. Bibliothèque et livres

Depuis **Bibliothèque**, vous pouvez ouvrir un livre autorisé. Les rôles **OWNER/EDITOR** peuvent créer, renommer, archiver et restaurer un ouvrage. Archiver masque le livre de la bibliothèque active sans effacer ses chapitres ni son historique. Les rôles **REVIEWER/VIEWER** accèdent à la lecture uniquement suivant leurs autorisations.

## 2. Chapitres

La **vue d'ensemble** énumère les chapitres et permet la création, l'ouverture, le renommage, le retrait réversible et la restauration depuis **Chapitres retirés**. La navigation **Manuscrit** à gauche est défilable indépendamment : même avec plus de 13 chapitres, vous pouvez rejoindre les derniers. Sur mobile, utilisez le bouton de navigation des chapitres puis le lien **Vue d'ensemble**.

### Réorganiser l'ordre (v0.22.0)

1. Ouvrez la vue d'ensemble ou un chapitre, puis le menu **⋯** à côté du chapitre à déplacer.
2. Sélectionnez **Monter d'une position** ou **Descendre d'une position**. La première et la dernière ligne ne peuvent pas dépasser les limites du manuscrit.
3. Après le toast de confirmation, l'ordre est mis à jour. Rafraîchissez l'écran au besoin. Répétez l'opération pour déplacer un chapitre de plusieurs positions.
4. Si vous recevez **Conflit : structure modifiée ailleurs**, actualisez la page avant de recommencer. Aucun chapitre n'est écrasé.
5. Une action de navigation sera bloquée dans l'éditeur tant que des modifications locales non enregistrées risquent d'être perdues. Sauvegardez d'abord.

**Ce qui ne change pas :** texte, commentaires, contenu des révisions et snapshots existants. La restauration d'un chapitre retiré le replace **à la fin** de la structure courante.

### Organiser l'ouvrage en parties (candidate v0.41)

La **vue d'ensemble → Parties de l'ouvrage** permet aux auteurs habilités de créer par exemple « Première partie — Fondements » et « Deuxième partie — Applications ». Les parties sont enregistrées avec l'édition courante : ce ne sont plus des titres décoratifs ni des blocs de texte à insérer dans les chapitres.

1. Créez une partie avec le champ **Nouvelle partie**. Une partie vide ne modifie aucun chapitre.
2. Dans **Rattacher les chapitres**, choisissez une partie pour chaque chapitre. Un chapitre peut aussi rester **Sans partie**. Pour obtenir une partie de trois chapitres, affectez-les en avançant depuis le bord du groupe : les chapitres doivent toujours être **consécutifs** dans le sommaire.
3. Une affectation qui créerait deux groupes séparés d'une même partie est refusée avec un message explicatif (409). Les actions **Monter/Descendre** de chapitre refusent également tout déplacement qui casserait un groupe. Aucune affectation ni aucun texte n'est modifié en cas de refus.
4. **Renommer** change seulement le titre de la partie. **Supprimer** est disponible lorsque la partie est vide, après confirmation. Si elle contient des chapitres, détachez-les d'abord ; la suppression de la partie ne détruit jamais un chapitre.
5. Dans le **Sommaire global**, le titre de partie précède ses chapitres, puis les titres H1–H3 sauvegardés sont accessibles par dépliage. Dans le Studio, le volet Manuscrit accessible par le bouton **☰** mobile affiche les mêmes repères de parties. Le bouton d'intelligence éditoriale et la protection des brouillons restent indépendants.
6. **Créer une édition depuis la sauvegarde** ou **Dupliquer le livre** reprend les parties existantes, avec de nouvelles identités propres à la copie. L'édition historique demeure intacte et en lecture seule. Les parties sont attachées à la nouvelle édition, pas partagées entre livres.

Les utilisateurs REVIEWER/VIEWER voient l'organisation mais ne disposent pas des commandes de modification. Toutes les mutations vérifient aussi les droits côté serveur, la session, l'édition et la concurrence. Les chapitres retirés sont détachés de leur partie et, s'ils sont restaurés, reviennent **Sans partie** en fin de livre. Les snapshots historiques de format v1 ne contiennent pas ces métadonnées et ne reconstituent **pas** les parties lors de leur restauration en édition : l'organisation peut alors être reconstituée à la main. Les exports DOCX/PDF ne contiennent pas encore de table des matières composée à partir des parties.

## 3. Droits et confidentialité

OWNER/EDITOR : actions de modification. REVIEWER/VIEWER : consultation, menus destructifs et de réorganisation indisponibles. Même une requête API directe est revalidée par le serveur. Les manuscrits sont privés ; ne transmettez pas de liens signés de source hors du flux prévu.

## 4. Raccourcis et accessibilité

Sur ordinateur, le menu **⋯** peut être ouvert au clavier, et **Shift+F10** sert de raccourci contextuel. Les focus visibles sont conservés ; sur téléphone, les menus s'adaptent au bord de l'écran. Les toasts FR/EN annoncent les succès, refus, permissions et conflits.

## 5. Limite antivirus (IMPORTANT)

Le worker ClamAV existe dans le code de v0.21 mais **n'est pas raccordé à un serveur dédié opérationnel**. Aucune preuve antivirus sur les documents de production n'est revendiquée. Les scans, la quarantaine et la promotion immuable restent dans les issues #104/#126/#131/#133 ; ne pas prendre un manuscrit simplement téléchargé pour un fichier analysé et approuvé.

---

# English quick guide

**Library:** OWNER/EDITOR can create, rename, archive and restore a book; REVIEWER/VIEWER only see permitted content. **Chapters:** use the chapter **⋯** menu to create, rename, remove and restore. With v0.22, **Move up / Move down** changes one position without touching text, comments, revisions or snapshots. A restored chapter returns at the end of the book. If an order conflict appears, refresh before retrying. On mobile open the manuscript drawer and use **Book overview**; navigation scrolls independently. **Security:** ClamAV is not yet hosted; source manuscripts are not guaranteed scanned.

**Parts (v0.41 candidate):** In **Book overview → Book parts**, editors can create and rename parts, then assign consecutive chapters using the selection next to each chapter. Non-adjacent assignments or moves splitting a part are refused without changing text. Only empty parts can be deleted. The full book outline and the Studio's manuscript drawer show the part labels; viewers have read-only access. New editions and duplicate books copy the grouping with fresh identifiers. Historical v1 snapshots do not restore this new grouping metadata; export table-of-contents formatting is a future milestone.

## 6. Propriétés de l'ouvrage et progression (candidate v0.23)

Sur la carte du livre ou la **vue d'ensemble**, ouvrir le menu `⋯` :

- **Modifier les propriétés…** : choisir le type (Général, Roman, Essai, Sciences, Médecine, Éducation) et la **langue de référence** FR/EN. Cela ne traduit pas votre manuscrit et ne modifie pas la langue de ses éditions existantes. Les contenus, commentaires et versions restent identiques.
- **Faire évoluer le statut éditorial…** : afficher le statut actuel et sélectionner une **étape autorisée** parmi les transitions du workflow. Vous pouvez revenir en rédaction depuis la relecture ou en relecture depuis l'approbation/production ; un saut non autorisé est refusé.
- La progression est **une déclaration éditoriale interne**. Choisir le statut `PUBLISHED` ne publie pas le livre sur Internet, ne crée pas de fichier EPUB et n'envoie rien à un imprimeur.
- Seuls les rôles **OWNER et EDITOR** peuvent modifier ces données. Un ouvrage archivé doit d'abord être restauré. En cas de conflit **409**, rafraîchir la fiche avant de reprendre : aucun texte n'est écrasé.

### English

From a book card or Book overview, open `⋯` → **Edit book properties** to change the reference language (FR/EN) or book genre. Book text and edition languages are never translated or rewritten. Use **Change editorial status** to select only an allowed workflow transition. `PUBLISHED` is a manually declared milestone, **not** automatic public publication. OWNER/EDITOR can edit, readers cannot; archive first requires restoration. A 409 conflict requires refresh.

## 7. Rechercher, filtrer et parcourir une bibliothèque volumineuse (candidate v0.24)

Sur **Bibliothèque**, les compteurs présentent tous les livres accessibles, même si les premières cartes affichées sont limitées à **24 ouvrages**.

1. Dans « Rechercher un titre », saisir jusqu'à 80 caractères ; cette recherche concerne le **titre**, pas le texte des chapitres.
2. Choisir le type (roman, médecine, sciences, etc.) et/ou l'étape éditoriale (brouillon, rédaction, relecture, approbation, production, publication déclarée).
3. Choisir le tri **Modification récente** ou **Titre A–Z**, puis sélectionner **Appliquer** (ou Entrée).
4. Lire le résultat **X / Y ouvrages affichés**. Si plusieurs pages existent, utiliser **Afficher davantage d’ouvrages**. Les pages sont associées aux filtres ; changer les critères repart du début.
5. **Réinitialiser** rétablit la liste complète, les filtres et le tri récent. Un chargement impossible affiche un message et conserve les cartes déjà visibles.
6. Les lecteurs ne voient que leurs ouvrages autorisés ; les actions d'édition restent réservées à OWNER/EDITOR. Les compteurs ne révèlent pas les livres d'autres espaces.

**Limite connue :** le sélecteur de destination de l'import utilise les ouvrages actuellement visibles dans la bibliothèque ; pour importer vers un livre qui n'apparaît pas, filtrez la bibliothèque avant d'ouvrir la fenêtre d'import. Le travail d'un sélecteur d'import indépendant et paginé restera à compléter dans un lot dédié.

### English

On **Library**, search by book title (not chapter content), filter by book type or editorial milestone, choose Recently updated or Title A–Z and press Apply. The first page shows 24 books; **Load more books** displays subsequent results without reloading the whole application. The counters reflect the entire authorized library. Invalid or outdated page requests are rejected without exposing books from other workspaces.

## 8. Destination d'import autonome et pilotage éditorial (candidate v0.25)

Dans **Importer un manuscrit**, le sélecteur de destination recherche désormais parmi
**tous les ouvrages modifiables** par votre compte, et non seulement ceux présents
sur la première page de la bibliothèque. Saisissez un titre, choisissez
**Rechercher**, sélectionnez un livre ou cliquez sur **Afficher d'autres livres**
pour parcourir les résultats suivants. Il faut être OWNER ou EDITOR du workspace.
L'application vérifie encore l'autorisation côté serveur lors du transfert :
une destination archivée ou devenue inaccessible est refusée.

Le tableau **Pilotage éditorial** récapitule les six étapes (Brouillon,
Rédaction, Relecture, Approuvé, Production, Publié déclaré) et les archives pour
**l'ensemble des livres accessibles**, pas seulement les cartes chargées. Chaque
case d'étape permet de filtrer les ouvrages correspondants. Le statut Publié
reste une déclaration interne : aucune publication réelle n'est déclenchée.

### English

The import destination selector independently searches all editable books.
Search the title and load more results, even if the book is absent from the
current library page. Server permissions are checked again when uploading.
The editorial overview counts all authorized books by six stages plus archives;
select a stage to filter. Published is a manual milestone, not public publishing.

## 9. Progression réelle d'un livre (candidate v0.26.0)

Ouvrir **Bibliothèque → un ouvrage → Vue d'ensemble**. La section **Progression du manuscrit** présente les chapitres actifs, ceux qui contiennent du **texte réellement enregistré**, les chapitres encore vides, les chapitres retirés, le nombre d'enregistrements de révisions (y compris les révisions initiales) et les versions nommées.

La barre en pourcentage indique **la proportion de chapitres avec du texte**, pas le pourcentage de travail achevé. Un chapitre contenant une seule phrase n'est pas « terminé » pour autant. Chaque chapitre affiche « Texte enregistré » ou « Pas encore de texte ». Un chapitre vidé puis sauvegardé redevient vide dans les indicateurs, même s'il comportait du texte auparavant.

Le lien vers le **dernier chapitre modifié** permet de reprendre la lecture/rédaction ; un renommage ou un changement de structure peut également être la dernière modification de chapitre. Le dernier enregistrement d'une révision est affiché séparément. Les liens conduisent vers la structure et les versions. Actualiser la page après une sauvegarde, suppression ou restauration pour recalculer les chiffres.

Si la lecture des indicateurs est indisponible, le livre et l'éditeur restent utilisables ; aucun texte n'est supprimé. Les autres espaces de travail ne peuvent pas consulter vos résultats.

### English

Open a book's **Overview → Manuscript progress**. The panel shows active, written and still-empty chapters, removed chapters, revision records (including initial revisions) and named snapshots. The percentage measures **chapters containing saved text**, not editorial completion. Each chapter shows a saved-text or empty label. The most recently changed chapter and most recent revision are separate timestamps. Refresh after saving to update the figures. The editor remains available even if progress analytics cannot load.

## 10. Éditions d'un même ouvrage — v0.27.0-alpha (candidate)

Sur la **Vue d'ensemble d'un livre**, repérez la section **Éditions de l'ouvrage**. Le catalogue présente les éditions numérotées, leur langue et leur nombre de chapitres actifs. Une seule édition est marquée **Courante** : c'est l'édition au numéro le plus élevé, sur laquelle travaille l'éditeur de manuscrit.

- Tout membre ayant accès au livre peut **Consulter** une ancienne édition. Choisissez ensuite un chapitre : son dernier texte enregistré s'ouvre dans une fenêtre **en lecture seule**, sans réécriture ni modification de révision. L'aperçu restitue le texte ; il ne constitue pas un rendu Word fidèle des images/tableaux/formats riches.
- Les rôles **OWNER/EDITOR** disposent de **Créer une nouvelle édition**. Une confirmation explique ce qui sera copié : les derniers contenus **enregistrés** de tous les chapitres actifs, avec leurs titres et leur ordre. Sauvegardez vos modifications en attente avant de confirmer. La copie génère de nouveaux identifiants de chapitres et de nouvelles révisions de départ ; les originaux restent inchangés.
- Les commentaires, références de sources importées, verdicts antivirus et approbations **ne sont pas dupliqués automatiquement** vers la nouvelle édition. Les versions nommées historiques sont conservées au niveau du livre ; leur export reste possible.
- Le statut éditorial du livre revient à **Brouillon** pour la nouvelle édition. La mention « Publié » sur l'ancienne n'est pas transférée.
- Si un autre onglet ou collaborateur a modifié le livre, un conflit **409** demande l'actualisation de la page. Une copie directe supérieure à **500 chapitres actifs ou 20 MiB de données enregistrées** est refusée avec une explication : le livre original reste intact ; une procédure asynchrone pour très grands livres sera nécessaire.
- Les anciennes éditions sont **strictement consultables** ; les opérations de rédaction, import et export courant suivent l'édition la plus récente. Pour un livre archivé, restaurez d'abord le livre avant de consulter ses éditions.

### English

On Book Overview, open **Book editions**. Members can view previous editions and read the saved text of historical chapters without changing them. OWNER/EDITOR can create a new edition from the latest **saved** text; unsaved local edits are not included. New chapter IDs and initial revisions are created; old editions, historical comments and snapshots remain intact. Editorial status returns to Draft. Earlier editions are read-only, with a plain-text preview rather than a faithful layout. Concurrent changes return 409; synchronous copies above 500 active chapters or 20 MiB are refused without touching the original.

## 11. Comparer deux éditions et utiliser les menus des ouvrages (v0.28.0-alpha livrée)

Dans **Vue d'ensemble du livre → Éditions → Comparer les éditions**, sélectionnez l'édition de départ et celle d'arrivée. Cliquez sur **Comparer** pour afficher les chapitres qui ont gardé les mêmes données, ceux dont le **titre, l'ordre ou le contenu enregistré** a changé, les nouveaux et ceux qui ne figurent plus dans la seconde édition.

Cette comparaison est **non destructive** et ne modifie aucune révision. Elle analyse les **empreintes des dernières révisions enregistrées**, sans soumettre les manuscrits à une IA ni les publier. Les différences de rédaction ne sont pas détaillées phrase par phrase dans cette version. Si un chapitre a été **renommé et entièrement réécrit**, le rapprochement n'est pas toujours démontrable : il peut apparaître comme un ancien chapitre absent et un nouveau chapitre ajouté. Dans ce cas, vérifiez les textes en ouvrant chaque édition en lecture seule. La comparaison directe est limitée à **350 chapitres actifs par édition** ; au-delà, un traitement asynchrone sera nécessaire.

### Menus contextuels des livres

Les commandes **Renommer**, **Modifier les propriétés**, **Faire évoluer le statut éditorial** et **Archiver** ouvrent maintenant des fenêtres globales stables au-dessus de la bibliothèque, y compris lors du survol d'une carte et sur mobile. Le menu de la carte demeure accessible par **⋯**, le clic droit et le clavier. L'action ne doit jamais être contrainte par la largeur ou le défilement de la carte.

### English

In Book Overview → Editions → **Compare editions**, choose two different editions and compare their saved chapter title/order/content fingerprints. The result shows unchanged, changed, added and removed chapters. No content is modified, transmitted to AI or exposed through the comparison API. Ambiguous title-and-content rewrites are not automatically assumed to represent the same chapter. Max 350 active chapters per edition. Book ⋯ actions now open viewport-level dialogs outside transformed book cards, on desktop and mobile.

## 12. Restaurer une ancienne version dans une nouvelle édition (candidate v0.29.0-alpha)

1. Dans **Vue d'ensemble → Versions & historique**, repérez la version nommée à réutiliser (l’étiquette d’**édition source** précise si elle est historique).
2. Sur son menu **⋯**, choisissez **Restaurer dans une nouvelle édition**. Cette action diffère de **Restaurer** qui remet des révisions dans l’édition actuelle et ne convient pas aux snapshots d’une ancienne édition.
3. Lisez la confirmation. **Enregistrez d’abord vos éventuelles modifications non sauvegardées**. La création reprend uniquement les textes/titres/ordres **mémorisés lors du snapshot**, et non les dernières révisions du livre. Elle crée une édition avec ses nouveaux identifiants et statut **Brouillon**.
4. Vérifiez la nouvelle édition dans le catalogue. Les anciennes éditions, commentaires, révisions et snapshots restent consultables et exportables. Les commentaires, sources importées et approbations ne sont **pas copiés** vers la nouvelle édition.
5. Si vous recevez un 409, rechargez : un autre onglet a pu modifier le livre ou la version est incohérente. Au-delà de 500 chapitres/20 Mio, aucune copie partielle n’est faite. Cette opération nécessite OWNER/EDITOR.

### English

From **Book overview → Versions & history → ⋯ → Restore into a new edition**, select a named snapshot, including one from an earlier edition. After confirmation, BookStudio creates independent chapter IDs and initial revisions containing **exactly the saved snapshot content**; old editions and history remain untouched. The book returns to Draft. Unsaved edits, comments, imported sources and approvals are not copied. Existing **Restore** is a separate in-place action for the current edition. Stale tabs receive conflicts and must refresh. This direct copy supports at most 500 chapters / 20 MiB. Only OWNER/EDITOR may execute.

## 13. Consulter et restaurer les révisions d'un chapitre (candidate v0.30.0-alpha)

Dans un **chapitre ouvert dans l'éditeur**, cliquez sur **Historique** (en haut de l'écran). La colonne des révisions montre leur numéro, leur date et le nom de l'auteur qui les a enregistrées. La liste charge 20 révisions à la fois ; le bouton **Charger les révisions précédentes** permet de remonter tout l'historique sans limite arbitraire à 100 éléments.

Choisissez une révision pour afficher son **texte enregistré** à cette date, en lecture seule (la mise en page riche n'est pas reproduite dans cet aperçu). Si votre rôle est OWNER/EDITOR, cliquez sur **Restaurer cette révision** puis confirmez. Cette commande **ajoute une nouvelle révision à la suite**, sans effacer la source historique ni les autres versions. Le statut du livre revient à **Brouillon** car le contenu éditorial a changé.

**Précaution essentielle** : attendez **Enregistré** avant toute restauration ; les modifications locales non enregistrées, les conflits d'édition et les coupures réseau bloquent la commande. Si la révision a changé ailleurs depuis l'ouverture, l'API refusera avec HTTP 409. Les anciennes éditions restent consultables via **Éditions**, mais leur contenu ne peut pas être modifié par la route des révisions du chapitre courant.

### English

In the chapter editor choose **History**. The revision timeline shows each saved revision's date, sequence and author, paginated 20 at a time. Select an entry to read its **saved text** without editing it. OWNER/EDITOR may **Restore this revision**, which appends a new revision rather than overwriting any historical record; the book status resets to Draft. Save pending local edits and resolve conflicts before restoring. Stale server versions are rejected with 409; revisions from previous editions are read-only via the Editions viewer.

## 14. Comparer deux révisions d'un même chapitre (candidate v0.31.0-alpha)

1. Ouvrez un chapitre du livre, puis cliquez sur **Historique**. Les versions présentées représentent les textes **enregistrés**, et non vos éventuelles modifications non sauvegardées dans le navigateur.
2. Dans **Révision de départ** et **Révision d'arrivée**, choisissez deux numéros différents puis cliquez sur **Comparer**. Pour rechercher un ancien numéro absent de la première page, sélectionnez **Charger les révisions précédentes**.
3. La comparaison affiche : **vert/souligné = ajout**, **rouge/barré = suppression**, texte ordinaire = inchangé. Les compteurs désignent des unités lexicales **mots ou ponctuation** (pas les espaces). L'outil reconstitue intégralement les deux textes enregistrés sans omission.
4. Les changements de **mise en forme Word** ne sont pas comparés dans cette tranche : si le texte est identique mais que les JSON structurés diffèrent, un avertissement le signale. Vous pouvez comparer dans les deux sens. Il s'agit d'une lecture seule ; l'opération ne crée aucune révision.
5. Si les textes comportent trop de changements pour le calcul interactif (250 000 caractères UTF-16, 12 000 unités lexicales par texte ou plus de 4 millions de cases LCS), le service répond **422**, sans tronquer aucune donnée ni modifier le livre. Vous pouvez toujours ouvrir chaque version séparément et poursuivre l'édition. Le comparateur ne relit que les révisions du chapitre **de l'édition actuelle** et respecte les droits d'espace.
6. L'interface s'adapte au téléphone, au clavier, aux thèmes clair/sombre et au français/anglais. Le texte est rendu sans interprétation HTML.

### English

In the chapter editor open **History**, choose distinct **From revision / To revision** values and select **Compare**. Earlier revisions can be loaded progressively. Green/underlined segments were **added**, red/struck-through segments were **removed**, normal text is **unchanged**. The counts refer to word-like or punctuation units, not whitespace. Comparison is read-only and uses **saved plain text only**: unsaved edits are excluded; rich formatting is not compared. A warning may report structural changes with identical plain text. Very large diffs return 422 without truncating or modifying any saved content. Only revisions from this active chapter are accessible; other workspaces are denied.

## 16. Dupliquer un ouvrage sans toucher à l'original (candidate v0.32.0-alpha)

Depuis **Bibliothèque** ou la **fiche du livre**, ouvrez le menu **⋯**, puis cliquez sur **Dupliquer le livre…**. La commande nécessite un rôle OWNER ou EDITOR dans l'espace de travail. Choisissez le nouveau titre et confirmez **Créer la copie indépendante**. Vous serez dirigé vers un **nouveau livre** marqué **Brouillon**, avec sa propre édition n°1.

**Repris :** le type et la langue du livre, la langue de l'édition courante, les titres et positions des chapitres actifs, leur **dernier texte et document structuré enregistrés sur le serveur**. Les chapitres ont chacun un nouvel identifiant et leur première révision est la n°0. Le livre et son historique d'origine demeurent inchangés.

**Jamais repris :** anciens commentaires/annotations, versions historiques, snapshots nommés, sources physiques Supabase et importations associées, historiques de sécurité, attestations ClamAV, scans antivirus, droits/memberships ou états de publication. Les fichiers sources devront être rattachés séparément si nécessaire, avec contrôles de sécurité réels ; **le scanner ClamAV n'est pas installé**.

Avant de confirmer, vérifiez que vos onglets d'édition indiquent **Enregistré** : les brouillons locaux non sauvegardés ne font pas partie de la copie. Si le livre ou son édition change pendant l'opération, le serveur répond 409 sans créer de livre incohérent ; si plus de 500 chapitres ou 20 MiB de contenus, 422 sans troncature. Si le réseau est interrompu, la même opération peut être répétée sans créer de deuxième livre.

### English

Open the **⋯** menu on a book card or overview, choose **Duplicate book…**, enter a title and confirm (OWNER/EDITOR only). A separate **Draft** book opens in the same workspace, with edition 1 and new chapter IDs/revision 0. Only the current edition's **saved active chapter content**, type/language and order are copied. Old snapshots, comments, sources, imports, scans, permissions and previous editions are **not** inherited. Save pending browser drafts first. Concurrent changes return 409; oversized requests return 422; retrying the same operation does not duplicate it.

**Confidentialité de l'espace :** la copie est créée **dans le même workspace**. Les membres déjà autorisés dans cet espace conservent donc leurs droits habituels de lecture/modification sur le nouvel ouvrage, selon leur rôle : aucun nouveau membre n'est invité ni aucune permission créée. Pour isoler un livre des membres existants, il faudra une gestion d'espaces distincts (non incluse dans cette version).

**Workspace access:** the duplicate stays in the **same workspace**, so its existing members keep their role-based access to the new book. No new membership is created. This feature does not create a private workspace.

## 17. Dupliquer un seul chapitre (candidate v0.33.0-alpha)

Dans un livre, ouvrez le menu **⋯** du chapitre désiré, depuis le **sommaire** ou le **Studio**, puis sélectionnez **Dupliquer ce chapitre…**. Seuls les membres ayant le droit OWNER/EDITOR peuvent effectuer cette action. Indiquez le **titre du nouveau chapitre** (suggestion automatique : Copie de…) et cliquez sur **Créer la copie du chapitre**.

Un nouveau chapitre est **ajouté à la fin du sommaire**, sans supprimer, renommer ou déplacer celui d'origine. Il reprend **exclusivement la dernière version sauvegardée** du contenu structuré et du texte. Il possède son propre identifiant et commence à la **révision 0**. Vous pouvez ensuite le réorganiser manuellement dans le sommaire.

**Ne sont pas copiés :** les anciennes révisions, commentaires, ancres de relecture, sources Supabase, journaux d'importation, anciennes pièces jointes, snapshots nommés et attestations antivirus. Les autres chapitres et snapshots restent inchangés. L'ajout d'un chapitre est une modification éditoriale : le statut du livre revient à **Brouillon**.

⚠️ **Avant l'action, sauvegardez vos brouillons ouverts**. Les modifications locales non enregistrées ne font jamais partie de la copie. Si le chapitre ou l'édition a changé, HTTP 409 et aucun chapitre incohérent n'est créé. Les limites sont 500 chapitres actifs dans l'édition et 20 Mio pour le contenu copié : dépassement 422 **sans troncature**. En cas de connexion coupée, le même identifiant d'opération permet de retrouver la copie sans en créer une deuxième.

### English

On a chapter's **⋯** menu in the book outline or Studio, select **Duplicate this chapter…** (OWNER/EDITOR only), choose a new title and confirm. A fresh chapter is **appended at the end** of the current edition, with a new ID and revision 0 holding only the **latest saved source content**. The original chapter, older revisions, comments, source files, imports, snapshots and security attestations are not copied or changed. The book reverts to Draft. Save unsaved browser drafts before duplicating. Version conflicts return 409, over-limit copies 422 without truncation, network retry with the same operation ID is idempotent.

## 18. Copier un chapitre dans un autre ouvrage du même espace (candidate v0.34.0-alpha)

1. Dans le sommaire ou le Studio, ouvrez **⋯ → Copier dans un autre livre…** sur le chapitre source. La commande apparaît uniquement si vous disposez des droits OWNER/EDITOR.
2. Dans le dialogue, modifiez si nécessaire le **titre du chapitre copié**, puis choisissez un **autre ouvrage modifiable** du **même espace de travail**. Le sélecteur propose au maximum 50 résultats : si plus de livres correspondent, un message vous invite à **rechercher par titre**, sans supprimer ni masquer définitivement aucun ouvrage. Les livres archivés, le livre source lui-même et ceux d'un autre workspace sont exclus.
3. Vérifiez que le chapitre source est **Enregistré** : seule la version actuellement sauvegardée sur le serveur est copiée. Les brouillons locaux non enregistrés ne sont jamais repris. Le bouton **Copier vers cet ouvrage** confirme l'action et ouvre directement le nouveau chapitre dans l'ouvrage de destination.
4. Dans l'ouvrage de destination, le nouveau chapitre apparaît **en dernière position**, avec son propre identifiant et sa **révision 0** ; son contenu est celui de la dernière révision sauvegardée du chapitre d'origine. Les autres chapitres du livre cible restent en place et le livre revient à **Brouillon**, car il a été modifié.
5. Le chapitre source, sa version, les commentaires, les anciennes éditions et les snapshots sont **intacts**. Les commentaires, historiques, objets Supabase, importations, fichiers sources, scans et attestations ClamAV ne sont jamais copiés. Aucune nouvelle permission n'est créée : les membres existants de la destination conservent les droits normaux de son workspace.
6. Un conflit de révision ou d'édition dans l'un des deux livres provoque **409**, sans copie partielle ; un nombre de chapitres trop élevé (>500) ou un contenu >20 MiB provoque **422**, sans troncature. En cas de connexion interrompue, vous pouvez répéter la même opération pour retrouver la copie déjà créée sans doublon.

### English

From a source chapter's **⋯** menu, choose **Copy to another book…** (OWNER/EDITOR). Search for a different editable destination in the **same workspace**, enter a title and confirm. At most 50 books are shown at once; refine the search if more match. A new chapter is appended to the target book with the **latest saved source content**, a new ID and revision 0; destination returns to Draft. The source, its comments, earlier revisions and snapshots remain unchanged. Sources, storage files, import and antivirus records are never transferred. Save local drafts first. Conflicts return 409, oversized copies 422 without truncation; the same operation ID can be safely retried.

## 19. Fusionner deux chapitres en conservant les originaux (candidate v0.35.0-alpha)

La **fusion non destructive** permet de réunir les textes de deux chapitres déjà sauvegardés **dans un troisième chapitre indépendant**. Elle ne supprime jamais les deux sources.

1. Dans le sommaire ou le Studio, ouvrez **⋯ → Fusionner avec un autre chapitre…** sur le chapitre que vous souhaitez voir **en premier** (A). La commande nécessite OWNER/EDITOR.
2. Dans le dialogue, recherchez et sélectionnez le **deuxième chapitre (B)**, distinct et actif dans l'édition courante, puis choisissez le **titre du nouveau chapitre** (C). Lisez la confirmation : aucun titre de section n'est ajouté automatiquement et aucune suppression des originaux n'a lieu.
3. **Enregistrez tous vos brouillons ouverts** avant de fusionner. Seules les **dernières révisions sauvegardées sur le serveur** de A et B sont utilisées. Les blocs riches ProseMirror (titres, paragraphes, listes, marques, liens autorisés) sont réunis **dans l'ordre A puis B**, sans analyse IA ni troncature.
4. Confirmez **Créer un nouveau chapitre fusionné**. Le chapitre **C** s'ouvre, avec un **nouvel identifiant** et une **révision 0**, placé **à la fin du sommaire**, sans déplacer A et B. Le statut de l'ouvrage revient à **Brouillon**. Vous pourrez retoucher et réorganiser C normalement dans le Studio.
5. Vérifiez que **A et B conservent** leurs versions anciennes, commentaires/ancres, snapshots du livre, imports et sources éventuelles. C ne reçoit **aucun** commentaire, ancien historique, fichier Supabase, attestation antivirus ou permission supplémentaire. ClamAV isolé n'est pas installé et aucune preuve de sécurité n'est déduite.
6. Si l'édition ou l'un des deux chapitres a changé, **409** sans aucun résultat partiel ; si le document combiné dépasse **2 Mio** ou la complexité de l'éditeur, ou si le livre compte déjà **500 chapitres actifs**, **422 sans troncature**. Après une coupure réseau, répéter strictement la **même opération** avec son identifiant évite les doublons.

### English

Open a chapter's **⋯ → Merge with another chapter…** (OWNER/EDITOR), search for a second active chapter and choose a new title. A completely **new chapter** is appended at the end of the current edition, joining the first source's **saved** ProseMirror blocks followed by the second's, with its own ID and revision 0. Both originals, their revision histories, comments and snapshots are untouched. No imports, files, scans or permissions are inherited. Save local drafts first. The book returns to Draft; stale source/edition returns 409, >2 MiB combined editor document or >500 active chapters returns 422 without truncation. Retry the identical operation safely.

## 20. Rechercher et remplacer dans un chapitre du Studio (candidate v0.36.0-alpha)

1. Ouvrez un chapitre dans le **Studio**. Dans l'en-tête, cliquez sur le bouton **⌕** ou utilisez **Ctrl/Cmd+F** : le panneau de recherche s'ouvre. Utilisez **Ctrl/Cmd+H** pour ouvrir directement le mode remplacement (si vous disposez des droits d'écriture). Les utilisateurs ayant uniquement un droit de lecture peuvent chercher et naviguer.
2. Tapez le mot ou le passage souhaité : la recherche est **littérale** (un point `.` est un point, pas une expression régulière), insensible à la casse par défaut, et prend en charge les caractères Unicode. Cochez **Respecter la casse** au besoin. Le panneau affiche la position **i/N** et les boutons **Précédent/Suivant** ; Entrée et Shift+Entrée dans le champ permettent de naviguer également. Les occurrences sont sélectionnées dans le manuscrit sans le modifier.
3. Cliquez sur **Remplacer…** pour saisir le nouveau texte (0–1000 caractères, une seule ligne, vide = supprimer seulement le terme trouvé). **Remplacer cette occurrence** ne touche qu'un seul passage. Pour la totalité des résultats, cliquez **Prévisualiser tout remplacer** : vérifiez le **nombre** puis cliquez **Confirmer N remplacements**. Le chapitre peut être modifié entre ces deux actions : dans ce cas, la confirmation expire et aucune substitution n'est faite sans révision.
4. Le remplacement est appliqué **à votre éditeur local**, puis la sauvegarde automatique habituelle s'en charge. Vérifiez que l'indicateur passe finalement à **« Enregistré »** avant de quitter le chapitre. Vous pouvez annuler un remplacement, y compris l'opération globale, par **Ctrl/Cmd+Z** en une étape.
5. Pour protéger la mise en forme, **une correspondance doit être entièrement dans un même nœud texte ProseMirror**. Un mot réparti entre « gras » et « non-gras » n'est pas proposé comme un seul résultat. Les titres/paragraphes/listes et les marques déjà en place **ne sont jamais aplatis automatiquement** ; une recherche globale à travers plusieurs segments stylistiques reste un chantier ultérieur.
6. Au-delà de **500 résultats**, le panneau affiche une limite claire et **désactive Remplacer tout** plutôt que de changer silencieusement 500 passages sur un total supérieur. Affinez votre recherche. Si le document résultant dépasse la taille compatible avec l'éditeur (**2 Mio**) ou les bornes de complexité, l'opération entière est refusée **sans troncature ni écrasement du chapitre**. Les conflits d'autosave et les situations hors connexion bloquent le remplacement ; les autres livres et anciennes éditions sont intacts. Les termes recherchés restent dans le navigateur et ne sont pas envoyés à l'IA.

### English

Open a chapter in **Studio**, click **⌕** or press **Ctrl/Cmd+F** to find, **Ctrl/Cmd+H** to find and replace (editors only). Literal, Unicode-aware search is case-insensitive by default and can be made case-sensitive. Navigate with Previous/Next or Enter/Shift+Enter; replace one occurrence or **review and explicitly confirm** the total. All substitutions are applied in one fully validated ProseMirror transaction, undoable in one step, then saved through the existing autosave; wait for **Saved**. The initial version only searches within **one text node**, never across differently marked segments. More than 500 matches blocks Replace All; replacements cannot exceed 1000 characters or one line; documents over 2 MiB are refused without truncation. Nothing is sent to an AI or third-party search provider.

## 21. Recherche dans tout un ouvrage (candidate v0.37.0-alpha)

Pour rechercher dans **tous les chapitres d'un livre autorisé**, ouvrez sa vue d'ensemble et cliquez **Rechercher dans ce livre** (ou utilisez le lien du menu gauche). Dans le **Studio**, ouvrez le menu **⋯ d'affichage → Rechercher dans tous les chapitres du livre** ou le lien **Rechercher dans ce livre** du sommaire. Lorsque le chapitre comporte un brouillon local non sauvegardé, la navigation depuis Studio est bloquée jusqu'à la confirmation de sauvegarde, pour éviter une perte.

La page précise le **titre de l'ouvrage** et indique qu'elle recherche uniquement **les dernières révisions enregistrées dans l'édition courante**. Elle exclut les brouillons non sauvegardés, commentaires, snapshots, fichiers sources, archives, chapitres supprimés, éditions passées et ouvrages des autres espaces de travail. Un compte sans droit de lecture ne voit même pas le titre du livre, et le serveur renvoie 404.

1. Saisissez un terme **littéral** de 2 à 80 caractères et cliquez **Rechercher**. Les caractères `%`, `_` et `\\` sont du texte normal, jamais des jokers SQL ; aucune requête IA n'est effectuée.
2. Les résultats affichent le chapitre, un **court extrait** du texte sauvegardé et la révision correspondante. Cliquez sur un résultat pour ouvrir son chapitre. Les résultats sont organisés dans un ordre stable pour un manuscrit non modifié.
3. Une page comporte **30 chapitres au maximum**. Si plus de résultats existent, un message l'indique et le bouton **Afficher les 30 résultats suivants** permet de charger une autre page, sans masquer les précédentes. Le total chargé reste visible. Sur une connexion faible, une erreur de chargement de la suite ne fait pas perdre les pages déjà affichées.
4. Pour passer à tous vos livres accessibles, choisissez **Chercher dans tous mes livres**. Si le manuscrit est modifié entre deux pages, relancez la recherche pour obtenir un ordre cohérent. Un offset hors limites est explicitement rejeté.
5. Cette version permet de **rechercher à l'échelle d'un livre**, mais **pas encore de remplacer tous les chapitres simultanément**. Pour remplacer, utilisez la recherche locale du chapitre ouvert (fonction v0.36).

### English — Book-wide search

Choose **Search this book** from the book overview or Studio chapter navigation, and enter a literal 2–80-character term. Only the **latest saved revisions of active chapters in the current edition** of this authorized book are searched. The private API never includes archived, historical or other-workspace content. Each page shows up to **30 results** and a **Load next 30 results** button only if more exist, preserving already-loaded results after a network failure. Results link to their chapters. Unsaved drafts are excluded; use the local Studio find/replace for the currently open document.

## 22. Menu hamburger ☰ sur mobile (candidate v0.37.0-alpha)

Sur téléphone, les options de la **barre latérale gauche** sont désormais rangées dans un **menu hamburger ☰ en haut à gauche** (zone cliquable d'environ 44 px) sur **Bibliothèque, Vue d'ensemble du livre, Recherche et Archives**. Appuyez pour faire apparaître la colonne entière, y compris Retour bibliothèque, Sources, Structure, Versions, Recherche dans ce livre et la **liste complète des chapitres avec leurs menus contextuels ⋯** si ces options existent pour votre rôle. Il s'agit du même menu que sur ordinateur, simplement replié pour laisser plus de place au texte.

Pour le refermer : appuyez sur **×**, sur le **fond sombre**, sur un **lien** du menu ou utilisez **Échap** sur un clavier physique. Le menu peut défiler même avec de très nombreux chapitres ; le contenu derrière reste immobile. Le clavier Tab/Shift+Tab reste dans le panneau lorsqu'il est ouvert, puis revient au hamburger à la fermeture. Les couleurs clair/sombre, la langue FR/EN et l'encoche iPhone sont respectées.

Dans le **Studio d'édition plein écran**, le hamburger déjà disponible est agrandi et reste utilisable **même en mode concentration**. Il révèle le sommaire, les actions ⋯, les liens de navigation et la recherche dans tout le livre. Il **n'ignore jamais la sauvegarde** : si vos modifications ne sont pas encore enregistrées, le Studio bloque la sortie vers une autre page et affiche un avertissement. À partir de 768 px, la disposition classique est conservée.

### English — Mobile navigation

On narrow screens, tap the **☰ button at the upper-left** of Library, Book Overview, Search or Archives to reveal the **complete left navigation**, including the book's long chapter list and ⋯ actions. Close using **×**, the backdrop, Escape or a navigation link. The menu scrolls independently, preserves keyboard focus and respects iPhone safe areas and light/dark themes. Studio's own hamburger is kept visible and enlarged, even in focus mode; pending unsaved drafts still block unsafe navigation.

## 23. Sommaire des sections du chapitre courant (candidate v0.38.0-alpha)

Le Studio dispose d'une nouvelle navigation structurée qui **ne modifie jamais votre manuscrit**. Sur ordinateur, utilisez la barre latérale ; sur téléphone ou tablette (jusqu'à 900px), ouvrez le **hamburger ☰ en haut à gauche**. Deux onglets sont disponibles :

- **Chapitres** : retrouve tous les chapitres de votre livre et leurs menus contextuels ⋯ (renommer, dupliquer, réorganiser, copier, fusionner, etc., selon vos droits). Les actions habituelles ne disparaissent pas.
- **Sections** : présente les titres **H1, H2 et H3 réellement saisis dans le chapitre ouvert**, avec indentation selon le niveau. Les styles de paragraphes en gras ne sont pas pris pour des titres. Un titre vide n'est pas inventé ; les H4 ne sont pas inclus dans cette première tranche.

La liste se met à jour en fonction du **document actuellement ouvert dans l'éditeur**, même si un brouillon n'est pas encore enregistré. Saisissez une partie du titre dans **Filtrer les titres H1–H3** pour retrouver une section (Unicode/accents acceptés). Le compteur indique combien de titres correspondent ; au-delà de **300**, l'application indique clairement qu'il reste des résultats et demande de préciser le filtre. **Aucune partie du manuscrit n'est effacée ni tronquée.**

Sélectionnez une section pour **déplacer le curseur et afficher son emplacement** sans changer le texte. Les titres sont revérifiés au moment de la navigation pour éviter un saut erroné après une modification du document. Aucun appel IA ou service externe n'est effectué. Cette fonction est également disponible en lecture seule et en mode concentration. Pour naviguer vers un **autre chapitre**, retournez dans **Chapitres** ; le garde habituel empêche la sortie lorsque des modifications restent à sauvegarder.

Cette première version est un sommaire **interne au chapitre courant**, pas encore la table des matières complète du livre, ni une hiérarchie persistante des parties, ni une table intégrée aux exports PDF/DOCX.

### English — Live section outline

In Studio's left sidebar (or the **☰** mobile drawer), switch between **Chapters** and **Sections**. Chapters keeps the complete chapter list and ⋯ action menus. Sections lists the current open document's real **H1/H2/H3** headings with hierarchical indentation, title filtering and accurate result counts. The outline includes local unsaved drafts, but clicking a section **only moves the caret and viewport**, without editing or saving the document. More than 300 headings are signaled explicitly; refine the filter to find later matches. Reader roles can navigate. Whole-book tables of contents and publication exports are not part of this release.

## 24. Studio et intelligence éditoriale sur téléphone (candidate v0.39.0-alpha)

Sur **Android Chrome**, la colonne Manuscrit pouvait rester affichée en permanence et ne laisser qu'une bande minuscule pour écrire. Cette anomalie est corrigée dans la **candidate v0.39** : le Studio apparaît désormais **plein écran**, même sur un petit téléphone. La navigation à gauche reste accessible par le **☰** du coin supérieur gauche, qui ouvre un volet **par-dessus** le Studio. Fermez-le avec la croix **×**, le fond sombre ou Échap. Les onglets **Chapitres** et **Sections**, avec les commandes ⋯ et le sommaire H1–H3, restent disponibles.

Pour ouvrir l'**Intelligence éditoriale**, touchez directement le bouton **étincelles ✧** dans la barre supérieure du Studio (téléphone et tablette). Le panneau s'ouvre **à droite** avec ses commentaires éditoriaux habituels ; sa fermeture redonne immédiatement toute la place au manuscrit. On ne peut pas ouvrir simultanément la navigation gauche et le panneau droit. La barre des styles/d'édition se parcourt horizontalement, sans faire glisser la page.

Le panneau présente maintenant des **repères locaux** du chapitre : nombre de mots, de paragraphes non vides, de titres et avertissement lorsque des paragraphes dépassent **180 mots**. Ces repères aident à repérer une structure dense, mais **ne constituent pas une évaluation scientifique, linguistique ou médicale**. Ils se mettent à jour pendant la rédaction dans le navigateur et n'envoient aucun texte à un fournisseur IA. Les fonctions futures de correction et d'analyse IA restent distinctes et ne sont **pas encore activées**.

**Historique :** la v0.39 a été validée E2E et livrée le 9 novembre 2026 ; la correction mobile est conservée dans les versions suivantes.

### English — Mobile Studio and editorial indicators

On small phones, Studio now takes the full viewport instead of being squeezed beside a persistent manuscript sidebar. Use the **☰** button to show Chapters or Sections in an overlay, and the **sparkles ✧** button in the Studio header to open the **Editorial Intelligence** drawer from the right. Close with ×, backdrop or Escape. Only one drawer opens at once. The panel includes local chapter word/paragraph/heading counts and a hint about paragraphs over 180 words; it **does not perform AI-powered editing** or transmit prose to an AI provider. Mobile visual acceptance testing is required before release.

## 25. Sommaire global de l'ouvrage (candidate v0.40.0-alpha)

Sur **Bibliothèque → votre livre → Vue d'ensemble**, repérez le panneau **Sommaire global du livre**. La liste affiche **tous les chapitres actifs de l'édition courante**, dans leur ordre. Vous pouvez aussi le rejoindre depuis le menu gauche (☰ sur téléphone) ou, dans le Studio, depuis le lien **Sommaire global**.

1. Touchez le titre d'un chapitre pour **déplier ses sections**. Les titres H1, H2 et H3 **déjà enregistrés** s'affichent avec un retrait par niveau. Un clic sur **Ouvrir** ouvre seulement le chapitre, sans cibler de section.
2. Touchez une section pour ouvrir le **Studio directement à ce titre**. La navigation est en lecture seule et ne crée pas de nouvelle révision. Elle fonctionne aussi pour les rôles de lecture seule et sur mobile. Le lien vérifie la révision exacte ; si une sauvegarde ultérieure a changé le chapitre, ou si un brouillon local doit être récupéré, le Studio vous avertit et **ne saute pas vers un titre incertain**.
3. Dans un chapitre très long, les **60 premiers titres** sont affichés, avec un compteur qui indique le total réel. Touchez **Charger les titres suivants** pour avancer (60 par page). La zone **Rechercher un titre dans ce chapitre** filtre les titres ; cliquez **Filtrer** pour appliquer. La recherche ne porte pas sur les paragraphes et ne modifie rien.
4. Si le chargement échoue sur réseau lent, utilisez **Réessayer**. Les chapitres restent listés, même si leurs titres ne peuvent pas être chargés. En cas de renommage, nouvelle version ou changement d'édition, actualisez la vue d'ensemble.

**Confidentialité :** seuls les titres des sections demandées sont transférés au navigateur, depuis la dernière révision enregistrée du chapitre autorisé. Les paragraphes, autres éditions, chapitres retirés et brouillons ne sont jamais inclus dans cette réponse. Aucune IA n'analyse le texte. Cette version n'ajoute pas encore de **parties éditoriales persistantes**, de glisser-déposer hiérarchique ou de table des matières automatiquement intégrée aux exports PDF/DOCX.

### English — Whole-book outline

On **Book overview**, find **Book table of contents**, or use the left navigation (☰ on mobile). All active chapters in the current edition appear in order. Expand a chapter to load only its **saved H1–H3 heading titles**, with indentation by heading level. **Open** visits the chapter; choosing a heading scrolls to that exact position in Studio **only if the saved revision still matches**. A local recovery draft or newer revision pauses the jump and displays a warning. Load additional heading pages in groups of 60, filter by heading title and retry failed loads. Chapter content, previous editions and unsaved drafts are not sent by this API. This is not yet a persistent part hierarchy or exported TOC.

## 26. Déplacer une partie et consulter tout le Studio (candidate v0.42.0-alpha)

**Après validation de la v0.42,** ouvrez **Vue d'ensemble → Parties de l'ouvrage**. Pour une partie qui contient déjà des chapitres, cliquez sur **↑ Monter** ou **↓ Descendre** : la partie et tous ses chapitres se déplacent **ensemble** d'un bloc, en conservant leur ordre interne. Vous pouvez aussi échanger une partie avec la plage voisine de chapitres « Sans partie » ; ceux-ci ne sont jamais affectés automatiquement. Pour revenir en arrière, utilisez le mouvement inverse. Les boutons sont désactivés si la partie est vide ou si elle se trouve déjà en bord du manuscrit. Une autre modification depuis un second onglet peut créer un **conflit 409** : actualisez la page et recommencez. Le contenu, les révisions, les commentaires et les snapshots ne sont pas modifiés par cette opération ; seules les positions des chapitres concernés changent.

### Navigation latérale et défilement du Studio

- **Sur ordinateur**, le Studio occupe la hauteur de l'écran et ne laisse plus de zone vide sous lui lorsque vous utilisez la molette. Vous pouvez défiler **séparément** : dans la navigation gauche (Chapitres ou Sections), dans le manuscrit central, et dans **Intelligence éditoriale** à droite. Le ruban et l'état d'enregistrement restent visibles. Si le titre/lien de l'ouvrage est trop long ou l'écran bas, le petit contexte supérieur de gauche peut aussi défiler sans prendre toute la place de la liste.
- **Sur téléphone/tablette** (jusqu'à 900px), ouvrez le hamburger ☰ pour afficher la navigation latérale, y compris tous les chapitres et sections ; utilisez les étincelles ✧ pour l'intelligence éditoriale. Les panneaux s'ouvrent par-dessus l'éditeur et se ferment par ×, Échap ou le fond sombre. Fermez le volet pour retrouver toute la largeur du manuscrit.
- Dans l'onglet **Sections**, les entrées correspondent uniquement aux véritables styles **Titre 1/2/3 (H1–H3)** du **chapitre ouvert**. Un texte en gras ou un paragraphe au style **Normal** n'est pas automatiquement une section. Si la liste est vide, sélectionnez le texte qui représente un titre, appliquez un style **Titre 1, 2 ou 3** dans le ruban, puis regardez le sommaire se mettre à jour. Le message d'aide propose aussi le **Sommaire global du livre** pour traverser les autres chapitres. La sortie d'un brouillon non sauvegardé reste protégée.

Cette tranche ne crée pas de sections par IA et n'ajoute pas encore de table des matières dans les exports imprimables. **La v0.42 reste candidate jusqu'au E2E propriétaire BON et à la livraison contrôlée depuis main.** ClamAV OFF.

### English — Move whole parts and scroll Studio independently

After v0.42 is approved, open **Book overview → Book parts** and use **↑ Move up / ↓ Move down** to swap an entire part with the next adjacent group, preserving all its chapters and saved revisions. Empty parts and boundaries cannot move. A stale order returns a conflict that requires refresh. Studio has independent scrolling for the left Chapters/Sections navigation, the central manuscript and the right Editorial Intelligence panel, with no extra document scroll or blank area below. On mobile, use ☰ and ✧ to open the exclusive drawers. Sections requires genuine Heading 1/2/3 formatting; Normal paragraphs are not automatically indexed. The empty-state guide links to the whole-book outline and preserves unsaved-draft protections. The candidate is not deployed until owner E2E approval.

## 27. Versionner les parties et les retrouver dans les exports (candidate v0.43.0-alpha)

**À partir de la v0.43 validée**, dans la **Vue d'ensemble → Versions**, enregistrez une version nommée après avoir organisé les parties et enregistré vos chapitres. Cette version capture **les titres et affectations des parties et des chapitres** au moment précis de l'enregistrement, en plus des révisions de texte.

1. Ouvrez la version et choisissez **Exporter DOCX, PDF ou Markdown**. Lorsque des chapitres appartiennent à des parties, le document commence par une table des matières listant les parties et chapitres, suivie des chapitres avec leurs intertitres de partie. Dans Word, les noms des chapitres du sommaire renvoient à leur emplacement. Le PDF présente les titres sans inventer de numéros de page.
2. Vous pouvez ensuite renommer ou déplacer des parties dans le livre courant : **réexporter l'ancienne version donnera toujours l'ancien sommaire**, avec les titres, positions et textes originaux. Les révisions de texte enregistrées restent immuables.
3. Pour **retrouver aussi la structure des parties** dans un nouveau manuscrit de travail, utilisez l'action existante **Restaurer comme nouvelle édition** depuis la version. Confirmez après avoir sauvegardé vos brouillons : une édition indépendante est créée, avec de **nouvelles identités** pour les parties et chapitres, tout en préservant les versions et éditions existantes. La commande plus ancienne **Restaurer les textes** ne change pas l'organisation des parties dans l'édition actuelle.
4. Les anciennes versions enregistrées **avant cette évolution** (format v1) n'avaient pas de métadonnées de parties : elles restent lisibles/exportables/restaurables, mais aucune hiérarchie de parties ne peut en être reconstituée automatiquement.

**Limite actuelle :** la table des matières exportée liste **parties et chapitres**, pas encore toutes les sections H1–H3. Ces vrais titres restent dans le corps des documents et dans la navigation du Studio. Les PDF ne contiennent pas de pagination de sommaire factice. Aucun appel d'IA ni de service externe n'est effectué pour générer ces exports.

**Retour arrière technique :** un logiciel antérieur à la v0.43 ne sait pas lire les nouveaux manifests v2 ; ne supprimez pas ces versions. Le support pourra rétablir une version compatible en cas de rollback. Cette fonctionnalité reste **candidate** jusqu'à validation E2E v0.43 et livraison de production.

### English — Frozen part structure and exports

With v0.43, new named snapshots preserve part titles, chapter grouping and order exactly as saved. Export a structured snapshot to DOCX, PDF or Markdown for a visible parts-and-chapters contents list; DOCX includes internal chapter links. Later live edits never change the old export. **Restore as new edition** reconstructs the historical parts using new independent identifiers; **Restore texts** in the same edition does not alter structure. Legacy v1 snapshots remain readable but cannot recover group metadata they never stored. The exported contents list does not yet include every H1–H3 heading or fabricated PDF page numbers. Production awaits owner E2E acceptance.

## Tableaux éditoriaux (v0.44.0-alpha candidate)

Dans Studio → Insertion, placez le curseur dans un paragraphe hors tableau ; renseignez 1 à 10 lignes et colonnes, puis Insérer tableau. La première ligne est un en-tête. Cliquez dans une cellule pour ajouter ou supprimer ligne/colonne ; sélectionnez des cellules contiguës avec la souris pour fusionner, puis Scinder pour dissocier. Tab/Maj+Tab naviguent entre cellules ; la suppression demande confirmation. Attendez l'état Enregistré avant de créer une version. Les exports Word et PDF conservent la structure ; Markdown utilise HTML. Si le PDF refuse une grille trop grande, réduisez la longueur d'une cellule ou scindez le tableau : le manuscrit reste intact. Les notes, images et tableaux imbriqués dans les cellules ne sont pas pris en charge ; les largeurs sont adaptées à la page, sans poignée manuelle dans cette tranche.

## Typographie de paragraphes (v0.45.0-alpha candidate)

Dans Studio → Accueil, placez le curseur dans un paragraphe ou titre principal. Le groupe Typographie permet l'alignement gauche/centré/droite/justifié, retrait de première ligne en points et interligne simple/1,5/double. Réinitialiser revient aux valeurs par défaut, sans supprimer les marques ou le texte. Les commandes ne s'appliquent pas aux listes, citations ou cellules ni à une sélection de plusieurs blocs. Réinitialisez un bloc formaté avant de l'insérer dans un bloc imbriqué. Attendez Enregistré puis créez un snapshot pour exporter. Word possède les propriétés natives, PDF adapte les valeurs à ses polices et Markdown nécessite HTML pour afficher ces styles. Vérifiez visuellement le résultat ; pas encore de typographie de cellules ou de notes.

## Marques scientifiques (v0.46.0-alpha candidate)

Accueil → Marques scientifiques : sélectionner du texte ou activer la marque avant saisie, choisir Couleur/Surlignage, ou cliquer x²/x₂. Les scripts sont mutuellement exclusifs. Choisir Par défaut/Aucun pour retirer la palette ; le bouton de script actif le désactive. Les marques ne s'appliquent pas aux blocs de code. Insertion → Caractères spéciaux propose 15 symboles Unicode ; utiliser la sélection actuelle. Les propriétés sont sauvegardées avec les révisions. Word utilise les marques natives ; PDF rend les couleurs imprimées et Markdown nécessite HTML. Vérifiez visuellement les exports, en particulier les indices/exposants et cellules. Les couleurs écran en thème sombre sont adaptées au contraste ; couleurs personnalisées et équations complexes non disponibles.

## Notes et citations manuelles (v0.47.0-alpha candidate)

Studio → Insertion → Notes et citations. Placez le curseur dans un paragraphe principal sans sélection, puis Ajouter une note. Choisissez Note explicative ou Citation manuelle, renseignez le texte sur une ligne (2000 caractères max), appliquez. Le repère est automatiquement numéroté ; utilisez Consulter pour lire, modifier ou supprimer une note (confirmation). Les numéros sont locaux au chapitre à l'écran et continus dans le livre exporté. Attendez Enregistré pour figer une version. Word crée de vraies notes de bas de page ; PDF et Markdown les placent en fin de chapitre, avec les repères correspondants. Les notes ne sont pas prises en compte dans le compte de mots ni la recherche/remplacement de prose ; l'historique montre leur texte séparément. Les citations sont saisies par l'auteur, sans recherche DOI ni vérification bibliographique. Les cellules/listes/titres ne prennent pas encore en charge les notes. Vérifiez visuellement vos exports.

## v0.48.0-alpha — Notes dans les structures éditoriales (candidate)
Placez le curseur, sans sélectionner du texte, dans un paragraphe normal, un titre principal, un paragraphe de liste ou de bloc de citation, ou une cellule/entête de tableau. Utilisez Insertion → Ajouter une note, choisissez Note explicative ou Citation manuelle, puis Appliquer. Le menu Consulter… permet l'édition/suppression selon les droits existants. Les lecteurs ne modifient rien. Les numéros suivent l'ordre de lecture même après déplacement ou fusion de cellules ; sauvegardez puis vérifiez le rechargement. Les blocs de code et titres imbriqués restent exclus ; max 200 notes/ch., 2 000 caractères sur une ligne. Word : notes natives ; PDF et Markdown : notes de fin de chapitre. Les limites existantes de mise en page, la recherche de prose et les citations non vérifiées restent inchangées. FR/EN et mobile : même ruban et dialogue, pas de nouvelle navigation. Recette : docs/qa/E2E-STRUCTURED-NOTES-0.48.0.md.

### Ruban professionnel à icônes (v0.48, #214)
Les commandes Accueil et Insertion sont désormais représentées par des icônes ; survolez une commande au pointeur pour son nom et, le cas échéant, son raccourci. Sur mobile faites défiler le ruban horizontalement pour atteindre tous les groupes. Les champs de style, de couleur, d'interligne, de retrait et de dimensions du tableau restent des sélecteurs ou valeurs explicites. Le fond/contour indique l'état actif, le gris atténué l'indisponibilité. Les flèches du clavier naviguent entre onglets, Tab atteint les commandes, Entrée/Espace les actionnent. Le ruban est absent en lecture seule ; aucune action ne contourne la sauvegarde ou les droits habituels.

## v0.49.0-alpha — Taille des caractères (candidate #216)
Dans Accueil > Police, sélectionnez du texte dans un seul paragraphe ou titre principal. Choisissez la taille en points : 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32 ou 36. Le sélecteur indique la taille explicite commune ou « Mixte » lorsque la sélection contient plusieurs tailles, et « Style » si aucune taille n'est imposée. Choisir Style retire seulement la taille explicite de la sélection, sans supprimer gras, couleur, lien ni texte. Annuler/rétablir et autosave fonctionnent selon les transactions existantes. La commande est indisponible sans sélection, dans les tableaux/listes/citations/code, sur une note ou plusieurs blocs ; réinitialiser les tailles avant de déplacer le texte dans un bloc non pris en charge. Vérifier après rechargement et dans les exports. Mobile : défilement indépendant du ruban, champ tactile et libellé accessible FR/EN. Le choix de familles de polices et la couche de styles de publication restent hors de cette tranche.

## v0.49 — Affichage et pagination (#218)
Les icônes de la navigation gauche donnent accès à la vue d'ensemble, au sommaire global et à la recherche du livre. Survol/focus : nom accessible. Les listes Chapitres/Sections utilisent la hauteur restante, aide repliable ; panneau droit plus compact, commentaires conservés. Affichage : édition continue, aperçu PDF A4 du chapitre sauvegardé avec nombre de pages réellement générées, mode concentration, panneaux gauche/droit. Enregistrez avant l'aperçu ; revenir à l'édition pour modifier. Sur mobile, télécharger si le navigateur n'affiche pas le PDF. Saut de page : dans un paragraphe principal, curseur à l'endroit souhaité (scission si intérieur), ou après un titre principal sans le couper. Affichage ou Insertion > Saut de page, Ctrl/Cmd+Entrée ; sélectionner la ligne de saut et supprimer, ou annuler/rétablir. Word et PDF respectent le saut, Markdown porte un marqueur HTML. Limite 200/ch., pas de saut en cellule/liste/code, pas de pagination éditable en temps réel ni de correspondance garantie Word/livre complet.

## v0.50 — Famille de police (#220)
Dans Accueil > Police, sélectionnez uniquement du texte dans un paragraphe ou titre principal. Choisissez IBM Plex Sans ou Noto Sans ; « Mixte » signale plusieurs polices, « Police du style » retire uniquement le choix explicite. La taille, le gras, les couleurs et le texte restent intacts. Pas de police arbitraire, de sélection multibloc, cellule/liste/citation/code ou traversant une note. Word référence la famille par son nom (installation locale éventuelle), PDF embarque les glyphes pris en charge et utilise le fallback Unicode existant pour les autres, Markdown conserve le nom en HTML. Les caractères non latins peuvent utiliser une fonte de secours dans le navigateur. Tester clair/sombre, mobile et réouverture.

## v0.51 — Typographie des tableaux (#223)
Sélectionnez du texte dans un paragraphe d'une cellule ou d'un en-tête : les sélecteurs de taille et de famille du ruban Accueil sont maintenant disponibles. Choisissez 8–36 pt, IBM Plex Sans ou Noto Sans. L'état Mixte et la remise au style restent indépendants. Fusionner/scinder des cellules doit conserver les marques et le texte. La sélection de cellules entières, multibloc, code, listes et citations reste hors périmètre de ces commandes. En PDF, les lignes grandissent selon le contenu ; un groupe de lignes fusionnées trop haut ou une largeur insuffisante déclenche une erreur explicite plutôt qu'un export tronqué. Word et Markdown conservent les marques ; les polices doivent éventuellement être installées dans Word.

## v0.52 — Pagination des longs tableaux (#226)
Pour répéter automatiquement un en-tête dans le PDF de lecture et l'aperçu A4, utiliser un premier rang entièrement composé de cellules d'en-tête, sans fusion verticale. Les fusions horizontales sont admises. Au moins un rang de données doit suivre. L'en-tête est répété sur les pages de continuation, sans duplication dans le manuscrit ni renumérotation des notes. Le premier groupe de lignes reste avec l'en-tête. Les groupes de lignes reliées par fusion verticale restent solidaires ; si un groupe et son en-tête ne tiennent pas sur une page, l'export échoue explicitement. Un rang mixte ou un en-tête fusionné verticalement ne bénéficie pas de cette répétition. Word gère son en-tête natif, Markdown n'ajoute pas de données.

## v0.53 — Styles Résumé et Légende (#229)
Dans Accueil > Typographie, placer le curseur dans un paragraphe principal et choisir le style éditorial Résumé ou Légende. Résumé : 10,5 pt, espacement après 12 pt ; Légende : 10 pt, espacement après 8 pt, couleur atténuée (adaptée en mode sombre). Le choix Texte courant retire uniquement le rôle ; les tailles, couleurs, familles, notes et alignements explicites restent inchangés. Les styles sont nommés dans Word (BookStudio Abstract/Caption) et projetés dans le PDF et le Markdown. Le texte reste un paragraphe, non un titre du sommaire. Une légende est pour l'instant saisie manuellement ; ni numérotation ni lien automatique à une illustration. Les titres, cellules, listes, citations et sélections multibloc ne sont pas éligibles. Réinitialiser le rôle avant déplacement dans un bloc incompatible.

## v0.54 — Légendes numérotées de tableaux (#232)
Dans Accueil > Typographie, choisir « Légende de tableau numérotée » pour le paragraphe placé immédiatement après un tableau. Rédiger seulement la description : le préfixe numérique « 1 — », « 2 — » etc. est calculé d'après l'ordre de tous les tableaux du chapitre, y compris ceux sans légende. Le numéro se recalcule lors de l'ajout, du déplacement ou de la suppression d'un tableau ; il recommence à 1 dans chaque chapitre. Si aucun tableau ne précède immédiatement le paragraphe, un avertissement apparaît dans l'éditeur, la description reste intacte et l'export ne reçoit aucun numéro. L'association est positionnelle, pas une référence stable : vérifier après réorganisation, et ne pas saisir soi-même le numéro. Le style Légende ordinaire reste manuel. Word, PDF et Markdown reçoivent le numéro calculé, non un champ Word SEQ dynamique. Les copies de texte source, historiques et snapshots ne stockent pas ce préfixe. Pas encore de liste automatique des tableaux ni de figures associées.

## v0.55 — Répertoire des tableaux (#235)
Dans le panneau Intelligence éditoriale, la carte Tableaux et légendes compte les tableaux, les descriptions numérotées renseignées et les tableaux sans légende numérotée adjacente. Les légendes numérotées vides et orphelines sont signalées séparément. Une légende manuelle n'est pas comptée. Déplier la liste pour consulter les descriptions par numéro. Le calcul suit le chapitre ouvert et reste local. Dans les exports du livre Word, PDF et Markdown, la Liste des tableaux est générée automatiquement si au moins une légende numérotée non vide est associée, groupée par chapitre (ordinal + titre). Le texte est échappé, normalisé et abrégé à 160 caractères Unicode au besoin, avec ellipsis explicite ; le manuscrit conserve le texte intégral et ses marques, notes et liens. Le répertoire ne duplique pas les notes. L'aperçu PDF d'un chapitre n'ajoute pas cette liste. Aucun numéro de page ni lien inventé, pas de liste d'illustrations binaires. La position des légendes reste déterminée par adjacence.

## v0.56 — Équations textuelles numérotées (#238)
Dans Accueil > Typographie > Style éditorial, sélectionner « Équation textuelle numérotée » sur un paragraphe principal. Saisir une expression linéaire, par exemple « α + β = 2 ». Utiliser les symboles, les indices et les exposants disponibles. Le paragraphe est centré par défaut et porte un suffixe (1), (2)… calculé sur les équations non vides du chapitre ; les paragraphes vides ou ne contenant que des notes ne sont pas numérotés. L'alignement choisi explicitement prévaut ; réinitialiser l'alignement pour retrouver le centrage. Modifier, déplacer, supprimer ou revenir au texte courant : les numéros se recalculent, sans changer le texte ni dupliquer les notes. La copie de texte source ne contient pas le numéro dérivé. Les exports Word, PDF et Markdown et l'aperçu A4 produisent le suffixe à partir de la révision sauvegardée/figée. Word utilise un style natif de paragraphe, pas un objet mathématique OMML ; il n'y a pas encore de moteur LaTeX, fractions empilées, matrices, calcul symbolique, vérification scientifique ou référence croisée. Ne pas saisir soi-même le numéro automatique.

## v0.57 — Contrôle éditorial avant publication (#241)
Dans Versions & historique, ouvrir le menu contextuel de la version figée et choisir « Contrôler avant publication ». Le rapport affiche le nombre de chapitres vérifiés, de chapitres concernés et d'avertissements. Déplier chaque chapitre concerné pour voir les compteurs : absence de texte, tableaux sans légende numérotée adjacente (les légendes manuelles ne comptent pas), légendes de tableau vides/orphelines, équations textuelles vides. Fermer le rapport avec le bouton dédié. Aucune modification du livre ni du snapshot. Les diagnostics concernent la version figée, pas le brouillon courant : corriger le manuscrit puis enregistrer un nouveau snapshot et relancer le contrôle. Les exports restent disponibles même en présence d'avertissements. Un rapport sans anomalie signifie uniquement que ces cinq contrôles ont réussi ; il ne valide pas le PDF, les figures, les citations, la qualité scientifique ou l'impression.

## v0.58 — Prévol réel du PDF de lecture (#244)
Dans Versions & historique, choisir « Vérifier la génération PDF » dans le menu du snapshot. Ce contrôle lance le moteur PDF réellement utilisé pour l'export ; il affiche le nombre de pages et la taille en octets générée sans télécharger ni conserver le document. Le contenu, l'ordre, les titres de chapitres et parties sont figés, le titre du livre reste le titre courant comme pour l'export. Une erreur de glyphe précise le code Unicode et le chapitre si connu ; un tableau trop haut nécessite de réduire ou scinder le contenu. Le prévol synchrone est limité à 100 chapitres, 1 Mio de texte, 4 Mio de contenu JSON ; un refus de limite ne signifie pas un échec de rendu. Les limites d'export normal restent inchangées. Le rapport éditorial v0.57 est indépendant. Une génération réussie ne garantit pas la qualité visuelle, PDF/X, la conformité à l'impression ou la scientificité. Après correction, enregistrer un nouveau snapshot. Aucun changement des données.

## v0.59 — Registre éditorial des illustrations (#247)
Depuis la fiche de l'ouvrage, utiliser Fichiers sources pour ajouter une image PNG/JPEG/WebP, puis ouvrir « Illustrations — registre éditorial ». Le registre recense les confirmations enregistrées en base, pas une vérification actuelle de la présence ou du contenu des octets. Actualiser après un dépôt ; parcourir les pages (50 entrées). Les membres autorisés peuvent consulter ; propriétaire/éditeur peuvent modifier le titre, le texte alternatif (description destinée aux lecteurs d'écran) et le crédit. Aucun texte alternatif ne constitue une validation du droit d'auteur. Les limites sont respectivement 180/500/300 caractères UTF-16, texte simple sans contrôles. Enregistrer, ou annuler ; en cas de conflit, actualiser. Une nouvelle confirmation de fichier réinitialise les métadonnées et change la génération. Une source rejetée ne peut pas être modifiée. Le statut de scan ne vaut pas autorisation de rendu. Aucun aperçu, insertion ou export binaire depuis le registre, même si le scan est sans détection. Les parcours de fichiers sources privés existants ne changent pas. Pas d'activation ClamAV/IA. Le contrat de conservation immuable et les exports d'images sont à venir.

## v0.59 — Ruban professionnel Word-like (#249)
Les onglets Fichier, Accueil, Insertion, Mise en page, Références, Révision et Affichage regroupent les commandes existantes. Accueil : styles, familles et tailles, marques, couleurs, alignement, listes, historique annuler/rétablir, recherche et remplacement chapitre, recherche du livre. Insertion : liens, séparateurs, sauts, tableaux, symboles, accès aux sources et au registre des illustrations. Mise en page : alignement, retrait, interligne, réinitialisation, saut de page et aperçu A4. Références : notes/citations manuelles, styles Résumé, Légende, Légende de tableau numérotée et Équation textuelle numérotée, symboles, sommaire global et inventaire des tableaux. Révision : commentaires, historique/comparateur, diagnostics et prévols sur snapshots. Affichage : édition continue/aperçu paginé, concentration, panneaux, recherche, sommaire et raccourcis.
Fichier ou Insertion ouvrent les outils d'ouvrage dans le centre du Studio après sauvegarde confirmée ; le manuscrit reste chargé mais non modifiable. Versions et exports : créer une version du contenu enregistré, consulter et exporter les versions figées ou vérifier la génération PDF. Pour restaurer globalement le livre/une édition, utiliser « Gérer les restaurations » qui conduit à la fiche de l'ouvrage ; la restauration d'une révision du chapitre reste dans Révision. Retour à la rédaction ferme le panneau et retrouve le même chapitre. Les opérations réseau et les modifications de métadonnées en cours bloquent les changements de panneau jusqu'à la fin ou annulation. En lecture seule/A4/outils d'ouvrage, seuls Fichier, Révision et Affichage restent disponibles ; pas de mutation du document. Les deux rails du ruban défilent horizontalement et les touches flèches/Home/End changent d'onglet. Aucun nouvel accès aux octets d'illustration depuis le registre ; les sources gardent leurs règles existantes. Bibliographie structurée, IA, équations structurées et gabarits restent à développer.

## Recherche dans un ouvrage — v0.60
Dans le Studio, cliquez sur Recherche dans le ruban ou l'onglet latéral Recherche. Saisissez un terme (2–80 caractères) et lancez la recherche. Les extraits et le total concernent les révisions enregistrées. Les flèches précédent/suivant permettent de parcourir les occurrences, y compris entre chapitres et pages. Le texte actif est orange, les autres correspondances jaunes dans la fenêtre de surlignage. Une révision modifiée impose une actualisation. La lecture traverse les marques adjacentes, pas les blocs ; le remplacement conserve ses propres garde-fous. Sur téléphone, ouvrez la navigation via le hamburger. Aucune modification du manuscrit par le surlignage. Limites : 500 chapitres / 20 Mio, 30 030 occurrences navigables, 500 décorations locales.

## Import Word — hiérarchie des titres (v0.61)
Dans l'aperçu DOCX, les titres de style explicite Heading/Titre 1–3 portent leur niveau H1–H3. Après revue et import, ces niveaux sont conservés dans les chapitres, même par lots. Les titres H4–H9 ont un repli H2 avec avertissement ; styles personnalisés/hérités et titres très longs ne bénéficient pas d'une restitution exacte. Vérifiez le sommaire, la mise en forme et l'export contre le fichier original. Il s'agit toujours d'un import revu, non d'une fidélité certifiée.

## Import Word — formatage direct (v0.62)
L'aperçu et l'import revu préservent le gras, italique, soulignement simple et barré directement appliqués, y compris leurs combinaisons. Vérifiez les avertissements pour les styles hérités ou propriétés non prises en charge. L'import complet répartit les plages de formatage entre les lots ; il refuse les dépassements non compatibles sans effacer silencieusement les marques. Vérifiez le résultat dans le Studio et les exports contre la source originale.

## Mise en forme collective (v0.62)
Sélectionnez plusieurs paragraphes du chapitre, puis utilisez Accueil ou Mise en page : alignement, retrait, interligne et reset s'appliquent à tous les blocs principaux touchés. Le ruban affiche leur nombre et les valeurs mixtes. La police et sa taille s'appliquent seulement aux caractères sélectionnés. Ctrl/Cmd+Z annule la commande. Les sélections traversant des structures incompatibles sont refusées ; les tableaux conservent leurs outils dédiés.

## Import Word — mise en page directe (v0.63)
L'aperçu et l'import revu préservent les quatre alignements, les retraits de première ligne 0/12/24/36 pt et les interlignes 1/1,5/2 directement appliqués. Les autres valeurs sont signalées sans arrondi. Vérifiez les styles hérités, les fragments de paragraphes longs et les exports contre le fichier original.

## Import Word — listes simples (v0.64)
L'aperçu présente les puces et les numéros décimaux simples directement reconnus. Les items deviennent des listes éditables ; la numérotation initiale et les continuations sont conservées lors du découpage. Vérifiez les avertissements pour niveaux imbriqués, styles hérités et cas complexes. Les symboles de puce sont normalisés. Les exports DOCX gardent des préfixes textuels et non des listes Word natives ; comparez toujours au fichier source.

## Export Word — listes natives (v0.65)
Les listes du Studio sont exportées sous forme de listes Word natives, avec numérotation indépendante, départ et niveaux. Les sous-listes existantes et paragraphes de continuation sont restitués dans les exports de lecture. Ouvrez le DOCX dans Word et contrôlez la renumérotation et les retraits. L'import des sous-listes complexes reste hors périmètre.

## Import Word intégré — candidate v0.66 (#263)
L’aperçu conserve le sous-ensemble pris en charge : listes imbriquées à puces/décimales, départs et reprises, styles hérités et personnalisés (gras/italique/soulignement simple/barré, alignement/retrait/interligne supportés), tableaux rectangulaires et fusions, liens web/mail sûrs et notes de bas de page en notes éditoriales. Le texte des notes est visible dans l’aperçu ; les cibles de lien ne sont jamais ouvertes automatiquement. Les styles complexes, la numérotation composite, les notes de fin, images, dessins et champs requièrent revue ou ne sont pas restitués : lisez les avertissements avant confirmation.

L’original reste conservé séparément. Les importations simple et par lots créent de nouvelles révisions sans modifier le source. Un tableau ou un item avec ses sous-listes reste entier dans une partie ; s’il dépasse les limites, le plan est refusé. Le serveur recompte cellules, notes et annotations. Une réponse réseau perdue se reprend dans le même dialogue avec les mêmes IDs, sans duplication. Les lots précédents restent enregistrés après fermeture/interruption ; ne relancez pas arbitrairement tout l’import avec de nouveaux IDs.

Vérifiez les numéros aux frontières des chapitres, les cellules fusionnées et les notes, puis comparez les exports Word/PDF avec l’original. Le PDF est une sortie de lecture ; l’import PDF/OCR reste indisponible. Une police manquante peut bloquer l’export au lieu de remplacer un glyphe. Les intitulés/avertissements sont disponibles FR/EN et la table d’aperçu peut défiler horizontalement sur mobile. La recette visuelle Word/LibreOffice, FR/EN et mobile reste à effectuer ; aucune fidélité générale n’est certifiée. [Recette et omissions v0.66](../qa/E2E-DOCX-FIDELITY-0.66.0.md).

## Typographie Word à l’import — candidate v0.67 (#265)
Après la v0.66 intégrée, la nouvelle candidate v0.67 conserve les propriétés Word qui correspondent exactement au Studio : IBM Plex Sans ou Noto Sans, tailles proposées par le ruban, couleurs de sa palette, surlignages et exposants/indices. Styles hérités et mises en forme directes sont résolus localement ; la valeur directe est prioritaire. Le surlignage Word est normalisé vers les fonds de lecture du Studio, avec avertissement.

L’aperçu montre ces propriétés dans les titres, paragraphes et cellules. Dans les listes, les couleurs et scripts sont pris en charge, mais les familles/tailles restent omises avec avertissement. Polices inconnues, tailles intermédiaires, thèmes, teintes ou motifs ne sont pas devinés : le texte est conservé et l’omission signalée. Vérifiez les alertes avant l’import puis sauvegardez/rechargez et comparez les exports au document source. Aucun binaire original n’est modifié. [Recette](../qa/E2E-DOCX-TYPOGRAPHY-0.67.0.md).

Une recette visuelle Word/LibreOffice, FR/EN et mobile reste nécessaire. Les tests XML/PDF et les palettes bornées ne prouvent pas une fidélité générale. Le PDF entrant/OCR et l’antivirus réel ne sont pas activés par ce lot.

## Rapport de revue DOCX — candidate v0.68 (#267)
Dans l’aperçu d’une source autorisée, le rapport affiche les éléments effectivement extraits : titres, tableaux, cellules, listes, plages de liens et références de notes. Les compteurs portent sur les blocs après découpage ; les caractères sont des unités UTF-16, et les plages de liens peuvent être des fragments d’un même lien. Ce ne sont pas des nombres de pages ou de chapitres source.

Les diagnostics sont paginés, huit codes par écran. Ouvrez « Repères source » : enfant direct du corps XML (1-based), puis ligne/cellule/paragraphe XML de tableau si disponible. Ce ne sont ni une page Word, ni un numéro de chapitre ou de bloc d’aperçu. Les omissions globales restent repérées « Archive ». Seize repères distincts maximum par code ; le rapport annonce explicitement si l’échantillon est limité. Les occurrences comptent les émissions du contrôle, pas tous les éléments affectés (certains styles sont mis en cache).

« Télécharger le rapport JSON » conserve une copie locale contenant une empreinte SHA-256 du fichier complet et son inventaire, sans texte, corps de notes, adresse de lien ou nom du manuscrit. Si le navigateur ne fournit pas la cryptographie, l’empreinte est indiquée indisponible ; si l’export local est indisponible, un message le précise. Aucun envoi ni enregistrement serveur du rapport. Fermer l’aperçu le retire de la mémoire de l’interface ; le fichier téléchargé reste sous votre contrôle. Il ne certifie ni antivirus, ni fidélité ou autorisation de publication. Comparez toujours avec l’original. [Recette](../qa/E2E-DOCX-REPORT-0.68.0.md).
