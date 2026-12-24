# Feature Specification: Votre place parmi les candidats

**Feature Branch**: `015-place-parmi-candidats`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "Positionner le répondant par rapport à chacun des candidats : chaque sujet est une dimension, chaque candidat y est positionné et la distance à chaque candidat est visible, avec une visualisation en trois dimensions." Quatre maquettes interactives ont précédé cette spec ; la quatrième, validée par le propriétaire le 2026-12-23, fait référence.

Décisions du propriétaire issues des maquettes (2026-12-22 et 2026-12-23) :

- **Une seule expérience** : la colonne par défaut, puis les sujets croisés dès qu'un sujet est choisi, jusqu'à trois. La vue « axes » de la première maquette est abandonnée.
- **100 % = accord complet** : dans la colonne comme dans le radar, un point au bord signifie que le candidat est d'accord avec le répondant sur ce sujet. Une seule ligne par candidat ; le répondant n'a pas de ligne, il est le bord.
- **Vue du dessus = radar actuel**, avec la liste classée des candidats comme filtre, commune à la colonne.
- **Sobriété** : pas de graduation de −1 à +1, pas de terme « position neutre », pas de trait entre le répondant et un candidat, pas de halo ni d'effet lumineux sur le répondant, particules discrètes.

Décisions du propriétaire à la lecture du plan (2026-12-23) :

- **Mode complet seulement** : cette visualisation ne s'applique pas au mode court, qui garde le radar des trois premiers candidats.
- **Couleurs des sujets** : le vert de l'application pour les sujets clés, le blanc pour les autres (une teinte presque noire en thème clair, où le blanc serait invisible).
- **Nouvelle palette** pour le répondant et les candidats, distinguable aussi par les personnes daltoniennes.

Décision du propriétaire à la lecture des tâches (2026-12-23) :

- **Avertissement selon la cause** (FR-019) : l'accord compte aussi les questions où le sujet est secondaire. Un accord bien plus faible que la proximité des positions peut donc venir de réponses opposées qui se compensent, ou de ces seules questions. La fiche dit laquelle des deux causes s'applique.

Décisions du propriétaire à la lecture de l'analyse (2026-12-23) :

- **Ocre doré pour le répondant**, à la place de l'orange de la maquette : la 005 (R9) écarte l'orange comme couleur dominante d'un grand parti.
- **Troisième cause d'avertissement** (FR-019) : la position du répondant compte aussi des questions où celle du candidat est inconnue.
- **À un sujet, chaque candidat classé garde sa ligne**, même quand sa position est inconnue, pour rester sélectionnable.

La maquette contient les réponses d'un répondant réel : elle reste locale et n'entre dans aucun commit (`docs/maquettes/` est ignoré par git ; le dépôt est public).

## Vocabulaire

- **Sujet** : thème de l'ontologie (002). **Sujet clé** : sujet prioritaire choisi par le répondant.
- **Accord** : score par sujet déjà calculé et affiché par le site (003), de 0 à 100 %.
- **Position** : place d'une personne entre les deux pôles d'un sujet, déduite de ses réponses (FR-012). Ce n'est pas un accord : deux personnes peuvent avoir la même position moyenne et répondre différemment.
- **Colonne** : vue en trois dimensions de l'accord, un étage par candidat classé et un rayon par sujet.
- **Vue du dessus** : la colonne vue d'en haut, c'est-à-dire le radar de la spec 011.
- **Vue croisée** : vue des positions sur un, deux ou trois sujets choisis.
- **Candidat affiché** : candidat coché dans la liste, mis en avant dans toutes les vues.
- **Candidat non classé** : candidat aux données insuffisantes au sens de la spec 003.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Voir avec qui je suis d'accord, et sur quoi (Priority: P1)

En tant que répondant, je vois sous mon classement mon accord avec les candidats, sujet par sujet, en relief ou vu du dessus, et je choisis les candidats à afficher.

**Why this priority**: c'est la réponse directe à la question du répondant et la vue par défaut. Elle remplace le radar limité aux trois premiers et suffit, seule, à apporter de la valeur.

**Independent Test**: ouvrir un résultat, comparer les points de la colonne et de la vue du dessus aux scores par sujet des fiches, puis cocher et décocher des candidats dans les deux vues.

**Acceptance Scenarios**:

1. **Given** un résultat en mode complet avec au moins trois candidats classés, **When** la section s'affiche, **Then** la colonne est montrée, avec un étage par candidat classé, le mieux classé en haut, et les trois premiers candidats sont affichés.
2. **Given** la colonne, **When** un candidat a 75 % d'accord sur un sujet, **Then** son point est aux trois quarts de la distance entre le centre et le bord, et sa fiche indique 75 %.
3. **Given** un candidat sans accord calculable sur un sujet, **When** il est affiché, **Then** aucun point n'est placé sur ce sujet et un pointillé fin l'enjambe, comme sur le radar.
4. **Given** la colonne, **When** le répondant regarde un sujet, **Then** le candidat classé avec lequel son accord est le plus élevé y a un point plus gros ; en cas d'égalité, chacun des ex æquo.
5. **Given** la sélection par défaut, **When** le répondant passe en vue du dessus, **Then** il voit le même radar que celui publié par la spec 011 : mêmes candidats, valeurs, axes, tracés, légende, résumé et tableau, aux couleurs de FR-010 près.
6. **Given** la vue du dessus ou la colonne, **When** le répondant coche ou décoche un candidat, **Then** son tracé apparaît ou disparaît, les autres gardent leur couleur, et la sélection est la même dans l'autre vue.
7. **Given** quatre candidats affichés, **When** le répondant veut en ajouter un cinquième, **Then** l'ajout est désactivé et la limite est indiquée ; **Given** un seul candidat affiché, **Then** il ne peut pas être retiré.

---

### User Story 2 - Me situer entre les candidats sur les sujets qui comptent (Priority: P1)

En tant que répondant, je choisis un, deux ou trois sujets et je vois où se place chaque candidat, et où je me place, entre les deux pôles de ces sujets.

**Why this priority**: c'est la demande d'origine (« chaque sujet est une dimension »). Le radar dit si l'on est d'accord ; cette vue dit de quel côté chacun se trouve.

**Independent Test**: sur un résultat, choisir un, deux puis trois sujets, comparer les positions affichées à un calcul fait à la main à partir des réponses et des positions publiées, puis retirer les sujets.

**Acceptance Scenarios**:

1. **Given** la colonne ou la vue du dessus, **When** le répondant choisit un sujet, **Then** la vue montre une ligne par candidat classé entre les deux pôles nommés du sujet, et la position du répondant ; un candidat dont la position est inconnue garde sa ligne et son nom, sans point, avec la mention « position inconnue ».
2. **Given** un sujet choisi, **When** le répondant en ajoute un deuxième, **Then** les candidats se placent sur un plan à deux axes, les pôles étant nommés hors de la zone des points.
3. **Given** deux sujets choisis, **When** le répondant en ajoute un troisième, **Then** la vue passe en trois dimensions et peut être tournée ; les autres sujets sont désactivés tant qu'aucun n'est retiré.
4. **Given** une vue croisée, **When** elle s'affiche, **Then** le candidat dont la position est la plus proche de celle du répondant a un point plus gros et la légende le nomme.
5. **Given** une vue croisée, **When** elle s'affiche, **Then** le répondant est un petit losange plat, d'une couleur que rien d'autre n'utilise, sans halo et sans trait vers un candidat.
6. **Given** un candidat dont la position est inconnue sur un sujet choisi, **When** la vue s'affiche, **Then** aucun point n'est placé pour lui et son nom figure dans la liste des positions inconnues.
7. **Given** des sujets choisis, **When** le répondant les retire tous, **Then** il retrouve la colonne avec les mêmes candidats affichés.

---

### User Story 3 - Comprendre l'écart avec un candidat précis (Priority: P2)

En tant que répondant, je clique sur le point d'un candidat et une fiche me montre, sur les sujets concernés, ma position, la sienne et notre accord.

**Why this priority**: la fiche explique ce que la scène montre et corrige la lecture trompeuse des moyennes ; elle suppose les vues des US1 et US2.

**Independent Test**: ouvrir la fiche depuis chaque vue, comparer ses valeurs au détail par question, puis changer de candidat dans la liste, fiche ouverte et fiche fermée.

**Acceptance Scenarios**:

1. **Given** une vue, **When** le répondant active le point d'un candidat, **Then** une fiche indique son nom, son rang et son score global (ou « non classé »), et pour chaque sujet présenté : les deux pôles, la position du répondant, celle du candidat et l'accord.
2. **Given** aucune fiche ouverte, **When** le répondant coche un nom dans la liste, **Then** aucune fiche ne s'ouvre.
3. **Given** une fiche ouverte, **When** le répondant coche un autre candidat, **Then** la fiche reste ouverte et présente ce candidat ; **When** il décoche un candidat, **Then** la fiche ne change pas.
4. **Given** deux positions proches mais un accord faible, **When** la fiche présente ce sujet, **Then** elle en donne la cause : des réponses opposées se compensent dans la moyenne, l'accord compte aussi des questions liées à d'autres sujets, ou la position du répondant compte des questions où celle du candidat est inconnue.
5. **Given** une fiche ouverte, **When** le répondant active sa fermeture, appuie sur Échap ou clique ailleurs dans la scène, **Then** elle se ferme.

---

### User Story 4 - Avoir la même information sans la scène (Priority: P1)

En tant que répondant qui utilise un lecteur d'écran, un clavier, un petit écran ou un appareil peu puissant, j'obtiens la même information que dans la scène.

**Why this priority**: la section remplace un radar déjà accessible (011, FR-019) ; la livrer sans équivalent serait une régression.

**Independent Test**: parcourir la section au clavier et au lecteur d'écran, puis avec les animations réduites, puis sur un appareil sans affichage en trois dimensions, à 320 px de large et dans les deux thèmes de couleur.

**Acceptance Scenarios**:

1. **Given** la colonne ou la vue du dessus, **When** le répondant ouvre le tableau, **Then** il y lit exactement les valeurs tracées pour les candidats affichés.
2. **Given** une vue croisée, **When** le répondant ouvre le tableau, **Then** il y lit, pour chaque candidat, son côté sur chaque sujet choisi en toutes lettres, son accord avec le répondant et les positions inconnues.
3. **Given** un appareil qui ne peut pas afficher la scène, **When** la section s'affiche, **Then** la vue du dessus, le filtre et les tableaux fonctionnent, sans message d'erreur ni zone vide.
4. **Given** une préférence pour les animations réduites, **When** la section s'affiche, **Then** rien ne bouge sans action du répondant et les changements de vue sont immédiats.
5. **Given** un téléphone, **When** le répondant fait défiler la page en passant sur la scène, **Then** le défilement n'est pas bloqué.

### Edge Cases

- **Aucun candidat classé** : la section n'apparaît pas, comme le radar aujourd'hui.
- **Un ou deux candidats classés** : la sélection par défaut contient ceux qui existent.
- **Moins de trois sujets calculables** : la section n'apparaît pas ; les barres des fiches restent la référence (011, FR-020).
- **Position du répondant inconnue** sur un sujet (moins de deux réponses) : ce sujet ne peut pas être croisé et la raison est indiquée.
- **Mode court** : la section n'apparaît pas et la scène n'est jamais téléchargée ; la page garde le radar des trois premiers candidats, avec son titre et son texte actuels.
- **Quatre ou cinq sujets clés** : tous sont mis en évidence ; trois au plus sont croisés à la fois.
- **Candidats superposés** (mêmes positions) : chacun garde un nom lisible ou reste accessible par la liste et le tableau.
- **Candidat non classé** : absent de la colonne, de la vue du dessus, de la liste et de la vue à un sujet ; visible, atténué et nommé, dans les vues à deux et trois sujets si ses positions y sont connues.
- **Le plus proche change selon la vue** : la colonne compare l'accord, la vue croisée compare les positions ; le texte de chaque vue dit ce qu'elle compare.
- **Lien d'une version antérieure** : la section utilise les sujets, questions et positions de cette version ; un candidat retiré depuis garde sa mention « retiré ».
- **Retour depuis une fiche candidat ou une comparaison** : les candidats affichés, les sujets choisis et la vue sont retrouvés dans le même onglet.

## Requirements *(mandatory)*

### Functional Requirements

#### Place dans la page

- **FR-001**: En mode complet, la page de résultats DOIT présenter, sous le classement, une section « Votre place parmi les candidats » qui remplace le radar des trois premiers candidats. En mode court, ce radar (011, FR-017a) DOIT rester en place et la section NE DOIT PAS apparaître. Les radars de la fiche candidat et de la page de comparaison restent inchangés, aux couleurs de FR-010 près.
- **FR-002**: La section NE DOIT changer ni le calcul du score, ni le classement, ni le lien de partage. Candidats affichés, sujets choisis et vue ne figurent pas dans le lien.
- **FR-003**: La section NE DOIT provoquer aucun envoi : ni sujet, ni candidat, ni vue consultée, y compris vers la mesure d'audience.

#### Colonne et vue du dessus : l'accord

- **FR-004**: La colonne DOIT placer chaque candidat classé à un étage, dans l'ordre du classement, et chaque sujet sur un rayon, dans l'ordre des axes du radar. La distance au centre DOIT représenter l'accord : 0 % au centre, 100 % au bord.
- **FR-005**: Dans la colonne, le bord DOIT être un liseré fin de la couleur du répondant, expliqué par la légende et sans étiquette dans la scène. La vue du dessus garde le tracé du radar, sans liseré (FR-006).
- **FR-006**: La vue du dessus DOIT être le radar de la spec 011, avec les mêmes règles de tracé, pour les candidats affichés. Colonne et vue du dessus DOIVENT montrer les mêmes valeurs.
- **FR-007**: Sur chaque sujet de la colonne, le ou les candidats classés à l'accord le plus élevé DOIVENT avoir un point plus gros. Dans la scène, la taille d'un point n'a pas d'autre signification.
- **FR-008**: Les sujets clés DOIVENT être mis en évidence par une étoile et par le vert de l'application, le même pour tous. Les autres sujets DOIVENT être blancs en thème sombre et de la couleur du texte, presque noire, en thème clair. Les effets animés DOIVENT rester en retrait des points et des tracés.

#### Candidats affichés

- **FR-009**: Une liste des candidats classés, dans l'ordre du classement, DOIT permettre d'en afficher de un à quatre, trois par défaut. Elle est commune à la colonne, à la vue du dessus et aux vues à deux et trois sujets ; dans la vue à un sujet, les noms placés devant chaque ligne jouent ce rôle, y compris pour les candidats classés dont la position est inconnue.
- **FR-010**: Un candidat affiché DOIT garder sa couleur tant qu'il est affiché. Les couleurs sont celles des séries de comparaison (005), dont la palette est renouvelée partout sur le site, car sa première couleur était le vert désormais réservé aux sujets clés. Aucune, pas même celle du répondant, ne reprend celle d'un parti, et la couleur n'est jamais le seul moyen d'identifier un candidat.
- **FR-011**: Les couleurs du répondant, des candidats affichés, des sujets clés et des autres sujets DOIVENT être distinguables deux à deux, dans les deux thèmes, en vision normale et pour les trois formes de daltonisme (protanopie, deutéranopie, tritanopie). Un contrôle automatique DOIT le vérifier.

#### Vues croisées : les positions

- **FR-012**: La position d'une personne sur un sujet DOIT être la moyenne de ses réponses aux questions dont ce sujet est le thème principal, chacune orientée selon sa polarité. Celle d'un candidat DOIT être calculée uniquement sur les questions auxquelles le répondant a répondu et où la position du candidat est connue. Il faut au moins deux questions ; sinon la position est inconnue. L'accord, lui, garde sa règle actuelle (003), qui compte aussi les questions dont le sujet est le thème secondaire : un accord peut donc être connu quand la position ne l'est pas.
- **FR-013**: Les vues croisées DOIVENT présenter les positions sur un, deux ou trois sujets : une ligne par candidat classé, puis un plan, puis un espace que l'on peut tourner. Un quatrième sujet NE DOIT PAS pouvoir être ajouté.
- **FR-014**: Chaque sujet DOIT avoir deux termes courts, un par pôle (annexe A), placés hors de la zone des points dans les vues à un et deux sujets. La vue NE DOIT afficher ni valeur chiffrée de position, ni graduation, ni mention d'une position « neutre » ; un repère discret et sans nom peut marquer le milieu.
- **FR-015**: Le candidat dont la position est la plus proche de celle du répondant, tous sujets choisis confondus et à poids égal, DOIT avoir un point plus gros et être nommé dans la légende, ainsi que ses éventuels ex æquo.
- **FR-016**: Le répondant DOIT être représenté par un petit losange plat, de même couleur dans toutes les vues croisées et dans la fiche ; dans la scène et la fiche, aucun candidat n'a cette forme. Aucun trait ne le relie à un candidat.
- **FR-017**: Chaque vue DOIT dire en une phrase ce qu'elle compare, l'accord ou les positions. Sa légende NE DOIT expliquer que les signes présents dans cette vue.

#### Fiche

- **FR-018**: Activer le point d'un candidat DOIT ouvrir une fiche conforme à l'US3. Elle présente les sujets choisis ou, sans sujet choisi, le sujet du point activé puis les sujets clés. Cocher un nom ne l'ouvre jamais.
- **FR-019**: La fiche DOIT signaler les sujets où la proximité des positions dépasse l'accord de plus de 20 points, la proximité valant 100 % pour deux positions identiques et 0 % pour deux pôles opposés, et se calculant d'abord sur les seules questions où les deux positions sont connues. Elle DOIT en donner la cause : des réponses opposées se compensent si, sur ces questions, les écarts entre le répondant et le candidat vont dans les deux sens ; sinon, l'accord est abaissé par les questions où le sujet est le thème secondaire. Si le seuil n'est pas dépassé sur ces questions mais l'est entre les deux positions affichées, la cause est que celle du répondant compte aussi des questions où celle du candidat est inconnue.

#### Accessibilité, repli et sobriété

- **FR-020**: Chaque vue DOIT avoir un équivalent en texte et en tableau, conforme à l'US4. Le côté d'une position s'y écrit « entre les deux » jusqu'à 20 % de la distance entre le milieu et un pôle, « plutôt » jusqu'à 60 %, « nettement » au-delà, suivi du terme du pôle.
- **FR-021**: Toute action possible à la souris DOIT l'être au clavier et au toucher : choisir une vue, un candidat ou un sujet, ouvrir et fermer une fiche, tourner la scène.
- **FR-022**: La section DOIT rester utilisable à 320 px de large et dans les thèmes clair et sombre, sans défilement horizontal de la page.
- **FR-023**: Sans affichage en trois dimensions possible, ou tant que la scène n'est pas prête, la section DOIT montrer la vue du dessus. Dans le premier cas, les vues croisées sont proposées sous forme de tableau.
- **FR-024**: Ce que la scène exige en plus NE DOIT être chargé que lorsque la section approche de l'écran, et NE DOIT PAS retarder l'affichage du classement.
- **FR-025**: La page Méthodologie DOIT décrire la lecture de la colonne, la formule des positions, la différence entre position et accord, et la règle du candidat le plus proche.

### Key Entities

- **Position par sujet** : dérivée des réponses et des positions publiées ; une personne, un sujet, une place entre deux pôles ou « inconnue », et le nombre de questions utilisées. Jamais enregistrée.
- **Termes de pôle** : deux libellés courts par sujet, contenu éditorial relu, cohérent avec l'axe factuel de l'ontologie.
- **Sélection de la vue** : candidats affichés (un à quatre, avec leur couleur), sujets choisis (zéro à trois) et vue courante ; propre à l'onglet.

## Conformité à la constitution

- **I. Neutralité** : pôles factuels, sans étiquette partisane ni « position neutre » ; mêmes règles pour tous les candidats ; avertissement quand la moyenne trompe.
- **II. Vie privée** : tout est calculé dans le navigateur ; rien n'est envoyé ni ajouté au lien.
- **III. Cœur métier** : positions et candidat le plus proche relèvent du domaine, avec tests de propriétés ; la formule publiée est celle du code.
- **IV. Design system** : composants documentés, clavier, 320 px, thèmes clair et sombre.
- **V. Tests** : parcours de bout en bout pour les US1 à US4.
- **VI. Internationalisation** : textes d'interface et termes de pôle hors du code des composants.
- **VII. Sobriété** : aucun service ajouté ; poids supplémentaire différé (FR-024), à justifier dans le plan.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sur un jeu d'au moins 1 000 résultats simulés, 100 % des accords montrés dans la colonne sont égaux à ceux du radar et des fiches.
- **SC-002**: Avec la sélection par défaut, la vue du dessus ne présente aucune différence avec le radar publié avant cette spec, hormis les couleurs (FR-010).
- **SC-003**: Lors d'un test avec 5 personnes, au moins 4 trouvent en moins de 15 secondes le candidat le plus proche d'elles sur un sujet donné.
- **SC-004**: Lors du même test, au moins 4 personnes sur 5 expliquent correctement ce que signifie un point au bord de la colonne, puis un point proche du losange.
- **SC-005**: 0 violation d'accessibilité automatique, à 320 px et en bureau, dans les deux thèmes ; 100 % des actions de la section réalisables au clavier.
- **SC-006**: Le classement s'affiche aussi vite qu'avant, à 5 % près, et un visiteur qui n'atteint pas la section ne télécharge pas la scène.
- **SC-007**: La scène devient manipulable moins de 3 secondes après l'arrivée sur la section avec une connexion 4G, et reste fluide (au moins 30 images par seconde) sur un téléphone de milieu de gamme.
- **SC-008**: 0 requête réseau contient un sujet choisi, un candidat affiché ou une réponse.

## Assumptions

- Le filtre des candidats affichés est indépendant des cases « Comparer » du classement, qui mènent à la page de comparaison. Les deux acceptent quatre candidats au plus.
- En mode complet, la colonne est la vue par défaut sur tous les écrans, y compris sur téléphone, où la liste devient une rangée défilante.
- Les candidats non classés restent visibles à deux et trois sujets : leur position y est connue, même si leurs données ne suffisent pas pour un classement.
- Les questions d'Exemplarité (011) n'entrent dans aucune vue.
- Les termes de l'annexe A valent pour toutes les versions publiées des données. Ils complètent les axes factuels de l'ontologie, sans les remplacer.
- La maquette n'existe qu'en thème sombre ; les couleurs du thème clair sont définies au plan, sous la contrainte de FR-011.

## Hors périmètre

- Modifier le score, les questions, les positions publiées ou les règles de sélection.
- Changer les radars de la fiche candidat et de la page de comparaison, hormis leurs couleurs.
- Proposer cette visualisation en mode court.
- Partager une vue précise par lien, ou exporter la scène en image.

## Annexe A - Termes des pôles

Le premier pôle est celui de l'axe `negative` de l'ontologie, le second celui de l'axe `positive`. † : terme ajusté depuis la maquette, car il ne couvrait pas tout l'axe publié.

| Sujet | Premier pôle | Second pôle |
|-------|--------------|-------------|
| International † | Souveraineté nationale | Engagements européens et internationaux |
| Société | Règles communes | Libertés individuelles |
| Économie | Marché | Intervention publique |
| Fiscalité | Baisse des prélèvements | Redistribution par l'impôt |
| Immigration | Restriction | Ouverture |
| Santé † | Dépense publique contenue | Service public renforcé |
| Sécurité † | Moyens de police réduits | Moyens de police accrus |
| Justice | Réinsertion | Sévérité des peines |
| Institutions | Pouvoir concentré | Pouvoir réparti |
| Démocratie | Représentative | Directe |
| Numérique | Régulation allégée | Régulation renforcée |
| Agriculture | Normes allégées | Normes renforcées |
| Travail | Flexibilité | Protection |
| Défense | Effort militaire réduit | Effort militaire accru |
| Environnement | Contraintes allégées | Contraintes renforcées |
| Transport | Marché et concurrence | Investissement public |
| Énergie | Nucléaire | Renouvelables |
| Éducation | École différenciée | École commune |
