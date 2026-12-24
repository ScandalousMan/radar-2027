# Feature Specification: Programmes publiés, thème Exemplarité et rendu en radar

**Feature Branch**: `011-programmes-exemplarite-radar`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Après cette session, nous ferons une pause car la conception du site actuelle ne fait pas une bonne route rigoureuse et neutre. Je dois avoir un moyen de ne considérer que la liste des candidats déclarés. Pour chaque candidat, identifier si son programme est publié. S'il l'est, noter les positions comme des évidences fortes. Sinon, regarder sur internet si des positions positionnent le candidat. Et rajouter une catégorie particulière dans les thèmes : Exemplarité. […] Le rendu de la proximité au candidat doit se faire de manière visuelle, en complément du contenu textuel. Une approche visuelle comme un radar est parlante […]." (demande recopiée dans [demande.md](demande.md))

Décisions du propriétaire (2026-12-05) : l'Exemplarité n'entre jamais dans le score (rubrique à part) ; une suspicion commence à l'enquête annoncée officiellement par le parquet.

Décisions du propriétaire (2026-12-06, cadrage du plan) : confrontation **par critère** (chaque question d'Exemplarité porte un critère fermé ; une exigence exprimée fait apparaître, par candidat, les faits qui en relèvent, sans total ni classement) ; questions d'Exemplarité en **bloc final facultatif**, proposé en mode court comme complet avant les résultats.

Actualisation du 2026-12-21 (reprise, décisions du propriétaire) :

- **Ordre de livraison** : radar (US4) d'abord et seul, puis le code de l'Exemplarité (US3) avec des données fictives ; périmètre et programmes (US1, US2) ensuite.
- **Exemplarité** : rien n'est visible sur le site, et aucun fait réel n'est écrit dans le dépôt, avant la relecture juridique externe (R16).
- **Radar en mode court** : axes = sujets clés puis « Autres thèmes » (4 à 6 axes) ; en mode complet, les 18 thèmes.
- **Radar dès le classement** : la page de résultats montre aussi, sous le classement, le radar des trois premiers candidats classés (FR-017a), sans qu'il faille ouvrir une fiche. *Amendé le 2026-12-23 : en mode court seulement ; en mode complet, la section « Votre place parmi les candidats » le remplace ([015](../015-place-parmi-candidats/spec.md), FR-001).*
- **Règles de sélection** : la spec 013 a pris le numéro 4 (mode court commun). Le bloc d'Exemplarité relève donc des **règles 5** = règles 4 + bloc ; plan, contrats et tâches sont renumérotés.
- La constitution 1.1.1 et la mesure d'usage (012) s'appliquent : aucune réponse au bloc d'Exemplarité, aucun fait ni aucun candidat consulté n'est envoyé.

Contexte : le propriétaire annonce une **pause** du projet après cette spec ; elle sert de cadre de reprise. Elle ne remet pas en cause les specs 001 à 010, sauf mention explicite.

## Vocabulaire

- **Candidat déclaré** : personne remplissant le critère `declaration-publique-personnelle` (002), statut `declared`.
- **Programme publié** : document programmatique de la candidature 2027, publié par le candidat ou son équipe, couvrant plusieurs thèmes (niveau de preuve `programme` de 002). Un livre ou une plateforme thématique n'est pas un programme (niveau `livre_plateforme`).
- **Évidence forte / faible** : poids d'une preuve dans la présentation et, le cas échéant, dans le calcul. Pour les thèmes politiques, l'ordre de 002 est conservé : programme > livre ou plateforme > déclaration ou vote. Pour l'Exemplarité, les catégories sont définies en FR-010.
- **Exemplarité** : thème particulier qui décrit le **parcours judiciaire** d'un candidat (condamnations, procédures en cours) et ses **soutiens publics** à des personnes condamnées, et non ses positions politiques.
- **Fait judiciaire** : décision ou acte de procédure attesté par une source vérifiable (décision de justice publiée, communiqué du parquet ou de la juridiction, ou au moins deux médias nationaux indépendants qui rapportent l'acte).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ne voir que les candidats déclarés, et savoir sur quoi repose leur profil (Priority: P1)

En tant que répondant, je ne suis comparé qu'aux candidats déclarés, et pour chacun je vois si son programme est publié et sur quel type de preuves reposent ses positions.

**Why this priority**: la rigueur commence par le périmètre ; l'oubli d'un candidat déclaré (cas de Dominique de Villepin, déclaré le 2026-11-20 et ajouté le 2026-12-05) ou le maintien d'un candidat retiré faussent toute comparaison.

**Independent Test**: comparer la liste affichée au registre des candidats ; ouvrir la fiche de chaque candidat et vérifier l'indicateur « programme publié » et la répartition des positions par niveau de preuve.

**Acceptance Scenarios**:

1. **Given** le registre des candidats, **When** une version est publiée, **Then** seuls les candidats au statut déclaré apparaissent dans le questionnaire, les résultats et les fiches ; les retirés n'apparaissent que sur la page Méthodologie.
2. **Given** le registre, **When** une revue de périmètre est lancée, **Then** elle produit la liste des déclarations, retraits et cas incertains depuis la revue précédente, chacun avec sa source, à arbitrer par le propriétaire ; la publication refuse un registre dont la dernière revue date de plus de 30 jours.
3. **Given** un candidat dont le programme est publié, **When** sa fiche s'affiche, **Then** elle indique « programme publié », la date et le lien du programme, et la part de ses positions tirées du programme.
4. **Given** un candidat sans programme publié, **When** sa fiche s'affiche, **Then** elle indique « programme non publié » et que ses positions reposent sur des livres, déclarations ou votes, avec leur répartition.

---

### User Story 2 - Positions tirées du programme en priorité (Priority: P1)

En tant que propriétaire, quand un candidat publie son programme, ses positions sont relevées d'abord dans ce programme et priment sur les autres sources ; sans programme, la recherche documentée de 008 continue.

**Why this priority**: le programme est l'engagement le plus fort et le plus comparable ; l'ignorer au profit de déclarations ponctuelles affaiblit la rigueur.

**Independent Test**: pour un candidat au programme publié, vérifier que chaque question traitée par le programme a une position de niveau `programme`, et qu'un conflit avec une déclaration antérieure est signalé.

**Acceptance Scenarios**:

1. **Given** un programme nouvellement publié, **When** la veille le détecte, **Then** une mission de relevé est créée pour toutes les questions de la banque cœur et de la banque active, avec le programme comme source.
2. **Given** une question pour laquelle le programme et une déclaration antérieure divergent, **When** la position est relue, **Then** la position retenue est celle du programme, la divergence est consignée et visible sur la fiche.
3. **Given** un candidat sans programme, **When** une position est recherchée, **Then** la méthode 008 s'applique (sources primaires, attribution personnelle, agrégateur = piste) et le niveau de preuve est affiché.

---

### User Story 3 - Le thème Exemplarité, sourcé et présenté à part (Priority: P1)

En tant que répondant, je peux voir, pour chaque candidat, les condamnations définitives, les procédures en cours et les soutiens publics à des personnes condamnées, avec leur source et leur statut juridique exact, dans une rubrique « Exemplarité » distincte de la proximité politique ; et je peux indiquer l'importance que j'accorde à ces critères.

**Why this priority**: c'est une demande explicite du propriétaire ; c'est aussi la partie la plus exposée juridiquement et en neutralité, qui exige les garde-fous les plus stricts.

**Independent Test**: ouvrir la rubrique Exemplarité pour un candidat condamné définitivement, un candidat en procédure, un candidat sans fait judiciaire ; vérifier le libellé exact, la source, la date et la mention de la présomption d'innocence.

**Acceptance Scenarios**:

1. **Given** une condamnation définitive d'un candidat, **When** elle est enregistrée, **Then** elle apparaît comme **évidence forte**, avec l'infraction telle que qualifiée par la décision, la juridiction, la date, la peine et la source.
2. **Given** une procédure en cours (enquête annoncée officiellement par le parquet, mise en examen, renvoi devant une juridiction, condamnation frappée d'appel ou de pourvoi), **When** elle est enregistrée, **Then** elle apparaît comme **évidence faible**, avec le stade exact de la procédure et la mention « présumé innocent ».
3. **Given** un soutien public, personnel et daté d'un candidat à une personne condamnée définitivement pour les faits concernés, **When** il est enregistré, **Then** il apparaît comme **évidence faible**, avec la citation, la source et la condamnation de la personne soutenue.
4. **Given** une simple rumeur, un article d'opinion ou une enquête de presse sans acte judiciaire, **When** elle est proposée, **Then** elle est refusée par la validation.
5. **Given** une relaxe, un acquittement, un non-lieu, une prescription constatée ou une réhabilitation, **When** elle intervient, **Then** l'élément est mis à jour en conséquence et n'est plus présenté comme une condamnation ou une procédure en cours.
6. **Given** un candidat sans aucun fait enregistré, **When** sa rubrique s'affiche, **Then** elle indique « aucun fait judiciaire relevé à la date du JJ/MM/AAAA », sans formulation laudative.
7. **Given** les questions du thème Exemplarité, **When** le répondant y répond, **Then** ses réponses expriment ses exigences (par exemple sur l'inéligibilité des personnes condamnées pour atteinte à la probité), et la confrontation avec les faits de chaque candidat est présentée selon la règle FR-014.

---

### User Story 4 - Voir sa proximité en radar (Priority: P2)

En tant que répondant, je vois ma proximité avec un candidat sous la forme d'un radar par thème, et je peux superposer plusieurs candidats pour les comparer, en complément du texte et des scores.

**Why this priority**: un graphique en radar rend lisible d'un coup d'œil où l'on converge et où l'on diverge, ce qu'une liste de pourcentages ne fait pas.

**Independent Test**: sur un résultat, afficher le radar d'un candidat puis de 2 à 4 candidats superposés ; vérifier la cohérence avec les scores par thème, la lisibilité à 320 px, au clavier, au lecteur d'écran et en thème sombre.

**Acceptance Scenarios**:

1. **Given** un résultat, **When** le répondant ouvre un candidat, **Then** un radar affiche, pour chaque thème où une proximité est calculable, la proximité par thème (0 à 100 %), les thèmes prioritaires étant mis en évidence.
2. **Given** un thème sans donnée suffisante pour ce candidat, **When** le radar s'affiche, **Then** l'axe est marqué « données insuffisantes » et n'est pas tracé à zéro.
3. **Given** 2 à 4 candidats choisis, **When** le répondant demande la comparaison, **Then** leurs radars sont superposés avec une légende, des tracés différenciés autrement que par la seule couleur, et un tableau équivalent accessible.
4. **Given** le radar, **When** il est lu par un lecteur d'écran ou au clavier, **Then** un résumé textuel et le tableau des valeurs sont disponibles, équivalents au graphique.
5. **Given** le thème Exemplarité, **When** les radars s'affichent, **Then** il n'est pas un axe du radar de proximité politique : il est présenté à part (FR-014).

### Edge Cases

- Candidat qui publie son programme après la publication d'une version : ses positions de programme entrent à la version suivante ; la fiche indique la date de dernière mise à jour.
- Programme partiel (quelques thèmes) : les thèmes non couverts gardent les positions de niveau inférieur ; la fiche l'indique par thème.
- Programme qui contredit plusieurs positions relues : chaque divergence est un signalement à relire ; aucune position n'est écrasée sans relecture.
- Condamnation en première instance puis appel : évidence faible jusqu'à décision définitive ; une décision d'appel infirmative retire l'élément.
- Peine d'inéligibilité avec exécution provisoire (cas Marine Le Pen, pourvoi pendant) : présentée avec le stade exact ; pas d'anticipation de l'issue.
- Condamnation ancienne amnistiée ou réhabilitée : non affichée, conformément au droit (la mention d'une condamnation amnistiée est interdite).
- Faits concernant une personne morale (parti) et non le candidat : hors périmètre, sauf condamnation personnelle du candidat comme dirigeant.
- Soutien à une personne condamnée ensuite relaxée en appel : élément retiré.
- Homonymie : un fait n'est enregistré que si l'identité est établie par la source.
- Radar avec moins de 3 thèmes calculables : afficher des barres plutôt qu'un radar dégénéré.
- Plus de 4 candidats à comparer : refus explicite, la lisibilité n'étant plus garantie.

## Requirements *(mandatory)*

### Functional Requirements

#### Périmètre des candidats

- **FR-001**: Seuls les candidats déclarés DOIVENT figurer dans le questionnaire, les résultats, les fiches et les radars ; les candidats retirés n'apparaissent que sur la page Méthodologie.
- **FR-002**: Le système DOIT permettre une revue de périmètre datée qui liste, depuis la revue précédente, les nouvelles déclarations, retraits et cas incertains, chacun sourcé, pour arbitrage par le propriétaire.
- **FR-003**: La publication DOIT refuser un registre dont la dernière revue de périmètre date de plus de 30 jours.

#### Programmes et niveaux de preuve

- **FR-004**: Pour chaque candidat déclaré, le corpus DOIT indiquer si son programme est publié, avec la date, le lien et la source enregistrée, et la date de la dernière vérification.
- **FR-005**: La fiche de chaque candidat DOIT afficher l'indicateur « programme publié / non publié » et la répartition de ses positions par niveau de preuve (programme, livre ou plateforme, déclaration ou vote).
- **FR-006**: Lorsqu'un programme est publié, ses positions DOIVENT primer sur celles de niveau inférieur pour les mêmes questions ; toute divergence avec une position relue DOIT être consignée et soumise à relecture, jamais écrasée automatiquement.
- **FR-007**: Une veille DOIT détecter la publication de programmes des candidats déclarés au moins une fois par revue de périmètre, et ouvrir une mission de relevé sur la banque cœur et la banque active.
- **FR-008**: Sans programme publié, les positions DOIVENT suivre la méthode 008 (sources primaires, attribution personnelle, agrégateur comme piste uniquement) et afficher leur niveau de preuve.

#### Thème Exemplarité

- **FR-009**: Le corpus DOIT comporter un thème « Exemplarité » distinct des thèmes politiques, composé : (a) d'**éléments de parcours** par candidat (faits judiciaires et soutiens) ; (b) de **questions** posées au répondant sur ses exigences d'exemplarité.
- **FR-010**: Chaque élément de parcours DOIT avoir une catégorie fermée et la force qui en découle :
  - condamnation pénale définitive du candidat → **évidence forte** ;
  - procédure en cours visant personnellement le candidat (enquête annoncée officiellement, mise en examen, renvoi devant une juridiction de jugement, condamnation non définitive, FR-016) → **évidence faible** ;
  - soutien public, personnel et daté du candidat à une personne condamnée définitivement, sur les faits de la condamnation → **évidence faible**.
- **FR-011**: Chaque élément DOIT porter : la qualification exacte des faits selon la décision ou l'acte, la juridiction, la date, le stade de procédure, la peine éventuelle, au moins une source vérifiable (FR « fait judiciaire »), la date de vérification et l'état de relecture ; la validation DOIT refuser un élément sans acte judiciaire attesté, fondé sur une rumeur, une opinion ou une enquête de presse seule.
- **FR-012**: Les éléments relatifs à des condamnations amnistiées, réhabilitées ou effacées, ou à des procédures closes par relaxe, acquittement, non-lieu ou classement, NE DOIVENT PAS être affichés ; tout changement de stade DOIT être répercuté à la vérification suivante, et chaque élément est revérifié au moins à chaque revue de périmètre.
- **FR-013**: Toute procédure en cours DOIT être affichée avec la mention de la présomption d'innocence ; aucun élément ne DOIT être formulé de façon laudative ou dépréciative ; la même règle de collecte DOIT être appliquée à tous les candidats déclarés, avec une recherche documentée (journal 008) pour chacun, y compris lorsqu'elle ne trouve rien.
- **FR-014**: Le thème Exemplarité DOIT être présenté dans une rubrique spécifique des résultats et des fiches, distincte du radar de proximité politique. Ces éléments NE DOIVENT JAMAIS entrer dans le score de proximité : la rubrique est informative, et elle confronte les faits de chaque candidat aux exigences que le répondant a exprimées dans les questions d'Exemplarité (décision du propriétaire, 2026-12-05).
- **FR-015**: Le système DOIT proposer au moins 6 questions d'Exemplarité, neutres au sens de 002 (aucune personne ni parti nommés, les deux extrémités défendables), portant sur des principes (par exemple : inéligibilité des personnes condamnées pour atteinte à la probité, casier judiciaire vierge exigé des candidats, démission d'un élu mis en examen, prise en compte des soutiens à des personnes condamnées).
- **FR-016**: Le périmètre des « suspicions » (évidence faible) DOIT se limiter aux actes visant personnellement et nommément le candidat : ouverture d'une enquête ou d'une information judiciaire **annoncée officiellement par le parquet ou la juridiction**, mise en examen, renvoi devant une juridiction de jugement, condamnation non définitive. Une enquête seulement rapportée par la presse, sans communication officielle, est refusée (décision du propriétaire, 2026-12-05).

#### Rendu en radar

- **FR-017**: Les résultats DOIVENT afficher, pour chaque candidat consulté, un radar de proximité par thème politique (0 à 100 %), en complément du texte et des scores existants, avec les thèmes prioritaires mis en évidence et les thèmes sans données marqués comme tels.
- **FR-017a** *(amendée le 2026-12-23 par la 015, FR-001)*: En mode court, la page de classement DOIT afficher le radar superposé des trois premiers candidats classés (moins s'il y en a moins), avec le même équivalent textuel ; ce radar n'ajoute aucun choix ni aucun calcul. En mode complet, il est remplacé par la section « Votre place parmi les candidats » ([015](../015-place-parmi-candidats/spec.md), FR-001).
- **FR-018**: Le répondant DOIT pouvoir superposer les radars de 2 à 4 candidats, avec une légende, des tracés distinguables sans la couleur et un tableau équivalent.
- **FR-019**: Chaque radar DOIT avoir un équivalent textuel (résumé et tableau) accessible au clavier et au lecteur d'écran, rester lisible à 320 px et dans les deux thèmes de couleur, et n'utiliser aucune couleur de parti.
- **FR-020**: Avec moins de 3 thèmes calculables pour un candidat, le système DOIT afficher des barres au lieu d'un radar.
- **FR-021**: Le radar NE DOIT PAS changer le calcul du score ni le lien de partage ; il se dérive des scores par thème existants.

#### Transparence

- **FR-022**: La page Méthodologie DOIT décrire : le périmètre des candidats et la date de la dernière revue, le statut des programmes, les niveaux de preuve, les règles du thème Exemplarité (catégories, sources admises, retrait des éléments, présomption d'innocence) et la lecture des radars.

### Key Entities

- **Candidat** : gagne un statut de programme (publié ou non, date, source, dernière vérification).
- **Revue de périmètre** : date, déclarations, retraits, cas incertains avec sources, arbitrage.
- **Élément d'exemplarité** : candidat, catégorie (condamnation définitive, procédure en cours, soutien à une personne condamnée), qualification, juridiction, date, stade, peine, sources, force (forte ou faible), relecture, date de vérification.
- **Question d'exemplarité** : énoncé de principe, neutre, posé au répondant.
- **Radar** : vue dérivée des scores par thème d'un ou plusieurs candidats.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des candidats affichés sont déclarés à la date de la dernière revue de périmètre, et celle-ci date de moins de 30 jours à chaque publication.
- **SC-002**: 100 % des candidats déclarés ont un statut de programme vérifié et daté ; pour chaque programme publié, 100 % des questions de la banque cœur qu'il traite ont une position de niveau programme relue.
- **SC-003**: 100 % des éléments d'exemplarité publiés ont un acte judiciaire attesté, une source vérifiable et une relecture ; 0 élément fondé sur une rumeur ou une opinion ; 100 % des candidats déclarés ont un journal de recherche d'exemplarité, même vide.
- **SC-004**: 100 % des procédures en cours affichées portent la mention de la présomption d'innocence ; 0 élément amnistié, réhabilité ou clos affiché.
- **SC-005**: Un répondant identifie en moins de 10 secondes, sur le radar, son thème le plus proche et le plus éloigné d'un candidat (test utilisateur sur 5 personnes, 4 réussites sur 5).
- **SC-006**: 0 violation d'accessibilité automatique sur les radars à 320 px et en bureau, thèmes clair et sombre ; le tableau équivalent contient exactement les valeurs tracées.

## Assumptions

- Les niveaux de preuve de 002 (programme > livre ou plateforme > déclaration ou vote) restent la base des thèmes politiques ; « évidence forte » désigne le programme, et le score ne change pas de formule sans décision contraire.
- Le thème Exemplarité ne repose que sur des faits judiciaires attestés : c'est la seule manière de concilier la demande avec le principe de neutralité et le droit (présomption d'innocence, interdiction de mentionner une condamnation amnistiée, diffamation). Une relecture juridique externe est recommandée avant la première publication de ce thème.
- La revue de périmètre et la veille des programmes sont des campagnes de l'agent, arbitrées par le propriétaire, comme les campagnes de 008 à 010.
- Le radar reprend les scores par thème déjà calculés (003) ; aucune nouvelle donnée personnelle n'est collectée et le fragment d'URL reste la seule mémoire du résultat (principe II).
- Le projet est en pause après cette spec : plan et tâches seront produits à la reprise.
