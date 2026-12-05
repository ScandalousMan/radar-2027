# Research — 011 Programmes publiés, thème Exemplarité et rendu en radar

Phase 0 du plan. Chaque décision suit le format : décision, justification, alternatives écartées.
Décisions du propriétaire reprises de la spec (2026-12-05) et du cadrage du plan (2026-12-06) :

- l'Exemplarité n'entre jamais dans le score (FR-014) ; une suspicion commence à l'enquête annoncée
  officiellement par le parquet ou la juridiction (FR-016) ;
- **confrontation par critère** (2026-12-06) : chaque question d'Exemplarité porte un critère fermé ;
  une exigence exprimée fait apparaître, par candidat, les faits qui relèvent de ce critère ;
- **bloc final facultatif** (2026-12-06) : les questions d'Exemplarité forment un bloc fixe proposé
  à la fin du questionnaire, en mode court comme complet ; le répondant peut l'ouvrir ou aller
  directement à ses résultats.

## R1 — Base de travail et dépendances

**Décision** : 011 se construit sur `main` après la fusion de la PR #42 (010, banque cœur, `data:core`,
règle `CORE`) et de la PR #43 (Villepin, 19 candidats déclarés). La branche
`011-programmes-exemplarite-radar` (spec seule, partie de `47cd9ea`) est rebasée sur `main` avant la
première tâche d'implémentation. Tant que #42 n'est pas fusionnée, les tâches qui lisent
`data/corpus/banque-coeur.yaml` (mission de relevé de programme, SC-002) attendent.

**Justification** : FR-007 et SC-002 visent la banque cœur de 010 ; dupliquer la liste dans 011
créerait deux vérités.

**Alternatives écartées** : partir de `010-banque-coeur` (branche de travail encore modifiée par la
campagne lot 1) ; réécrire la banque cœur dans 011.

## R2 — Périmètre des candidats (FR-001)

**Décision** : FR-001 est déjà tenu par `data:publish` : `main.json.candidates` ne contient que les
statuts `declared` (type `PublishedCandidate.status: 'declared'`), les retirés vont dans `withdrawn`,
lu seulement par la page Méthodologie. 011 ajoute un test de non-régression explicite (publication et
rendu) plutôt qu'un nouveau mécanisme.

**Justification** : le défaut constaté (Villepin) vient du registre non revu, pas du filtrage ; c'est
la revue de périmètre (R3) qui le corrige.

**Alternatives écartées** : un drapeau `visible` par candidat (redondant avec `status`).

## R3 — Revue de périmètre datée (FR-002, FR-003)

**Décision** :

- Fichier `data/corpus/revues-perimetre.yaml`, liste ordonnée de revues : date, auteur, période
  couverte, éléments (déclaration, retrait, incertain) avec personne, source et arbitrage du
  propriétaire, et contrôle des programmes de chaque candidat déclaré (R5).
- La revue est une **campagne de l'agent** (orchestrateur et chercheur 008, journal de mission
  `scope.themes: []`, `mode: GLOBAL_ENRICHMENT`), arbitrée par le propriétaire ; les changements de
  statut retenus passent ensuite par le flux existant (`candidates.yaml`, `personnalites.yaml`,
  `data:source fetch --kind declaration_vote`).
- Commande `pnpm data:perimetre` : `propose` écrit le squelette de la revue suivante (période depuis
  la précédente, liste des déclarés, statuts observés dans `personnalites.yaml` depuis la dernière
  revue, programmes à revérifier) ; `report` affiche l'état (âge de la dernière revue, cas incertains
  ouverts).
- La fraîcheur (≤ 30 jours) est contrôlée **par `data:publish` seulement**, en comparant la date de
  la dernière revue arbitrée à la date de publication. `data:validate` vérifie la forme (règle
  `PERIM`), jamais l'âge : une règle dépendant de l'horloge ferait échouer la CI avec le temps sans
  changement du dépôt.

**Justification** : sans cron ni backend (principe VII) ; la date de publication est la seule horloge
légitime, déjà présente dans `publishedAt`.

**Alternatives écartées** : contrôle d'âge dans `data:validate` (CI non reproductible) ; veille
automatique planifiée (cron, contraire au principe VII).

## R4 — Statut de programme par candidat (FR-004, FR-005)

**Décision** : bloc `programme` dans chaque entrée de `candidates.yaml` :
`status` (`published` | `not_published`), `checkedAt` (date de dernière vérification, obligatoire),
et pour `published` : `source` (identifiant du registre, `kind: programme`), `publishedAt`,
`scope` (`full` | `partial`). Publication dans `main.json.candidates[].programme`
(`{ publishedAt, url, scope } | null`) et `programmeCheckedAt`. La **répartition par niveau de
preuve**, globale et par thème, est **dérivée côté client** des cellules de `positions` (le niveau
est déjà codé `p` / `l` / `d`) : aucune donnée nouvelle publiée.

**Justification** : la répartition se calcule à partir de ce qui est déjà publié ; publier une
seconde copie risquerait une incohérence. Le bloc reste de quelques dizaines d'octets par candidat.

**Alternatives écartées** : déduire « programme publié » de la présence d'une source `programme`
dans le registre (un programme d'une élection antérieure ou un document de parti s'y trouve parfois,
cf. `kind` du registre) ; publier la répartition précalculée.

## R5 — Veille des programmes et priorité du programme (FR-006, FR-007, FR-008)

**Décision** :

- La veille est une rubrique obligatoire de chaque revue de périmètre : pour chaque candidat déclaré,
  la revue enregistre le résultat de la vérification et met à jour `programme.checkedAt`. Règle
  `PROG` : `checkedAt` d'un déclaré ≥ date de la dernière revue arbitrée.
- Un programme détecté ouvre une **mission de relevé** sur la banque cœur et la banque active
  (questions listées par `data:perimetre propose`), consignée dans
  `data/recherche/programmes/<candidat>.yaml` : pour chaque question, `traite` (avec passage cité et
  localisateur) ou `non_traite`. Les positions `programme` sont écrites `draft` par l'agent dans
  `data/corpus/positions/` puis relues par `data:review` (flux 002/009 inchangé).
- Une position relue unique par couple candidat × question est conservée (contrainte existante). Si la
  position tirée du programme diverge d'une position relue de niveau inférieur, la nouvelle position
  porte un champ `divergence` (valeur, niveau et sources de la position précédente, note) et un
  signalement `POSITION_REVIEW` est ouvert ; rien n'est écrasé sans relecture (FR-006). Le champ
  `divergence` est publié dans le fichier détail du candidat et affiché sur la fiche.
- Contrôle `PROG-PRIORITY` dans `data:publish` : toute question marquée `traite` dans la matrice d'un
  programme publié doit avoir une position relue de niveau `programme`, sinon la publication est
  refusée (SC-002). Il n'est pas dans `data:validate` pour ne pas bloquer la CI des PR de données
  pendant la relecture.
- Sans programme : méthode 008 inchangée (FR-008), le niveau de preuve est déjà affiché par
  `EvidenceBadge`.

**Justification** : réutilise le flux de positions relues, la règle « une position par question » et
les signalements 008 ; la matrice de relevé rend la priorité vérifiable mécaniquement.

**Alternatives écartées** : plusieurs positions par question avec choix au moment de la publication
(change le schéma et la règle `ID-UNIQUE`) ; un poids de niveau dans le score (la formule ne change
pas, hypothèse de la spec).

## R6 — Place du thème Exemplarité dans le modèle

**Décision** : `themes.yaml` gagne un champ facultatif `kind` (`politique` par défaut,
`exemplarite`). Le thème `exemplarite` existe dans le corpus (FR-009) mais `data:publish` **ne le
met pas** dans `main.json.themes` : il est publié dans un bloc séparé `main.json.exemplarity`. Ainsi
il ne peut être ni sujet prioritaire (masque de 24 bits du lien), ni compté dans les quotas, ni axe du
radar, ni compté dans `MAX_THEMES`.

**Justification** : FR-014 exige une séparation stricte avec le score ; la séparer dès le format
publié la rend structurelle plutôt que conditionnelle dans chaque calcul.

**Alternatives écartées** : un thème ordinaire marqué `scored: false` (chaque consommateur — quotas,
priorités, radar, score — devrait penser à l'exclure) ; un corpus entièrement séparé sans thème
(contraire à FR-009).

## R7 — Éléments de parcours : catégories, stades et force (FR-010, FR-011, FR-016)

**Décision** : un fichier par candidat `data/corpus/exemplarite/<candidat>.yaml`. Listes fermées :

- `category` : `condamnation_definitive`, `procedure_en_cours`, `soutien_condamne` ;
- `stage` (pour les deux premières) : `enquete_annoncee`, `information_judiciaire`, `mise_en_examen`,
  `renvoi`, `condamnation_premiere_instance`, `condamnation_appel` (pourvoi pendant),
  `condamnation_definitive` ;
- `outcome` (issue qui clôt l'élément) : `relaxe`, `acquittement`, `non_lieu`, `classement`,
  `prescription`, `infirmation` ;
- `domain` (domaine des faits, sert aux critères) : `probite` (corruption, trafic d'influence,
  détournement de fonds publics, prise illégale d'intérêts, favoritisme, emplois fictifs),
  `financement_politique`, `fiscal`, `atteinte_personnes`, `expression` (diffamation, injure,
  provocation à la haine), `autre`.

La **force n'est pas saisie** : elle est dérivée (`condamnation_definitive` → forte ; le reste →
faible). La règle `EXEM-STAGE` vérifie la cohérence catégorie × stade (une `condamnation_definitive`
a le stade `condamnation_definitive` ; une `procedure_en_cours` ne l'a jamais).

**Justification** : une force saisie pourrait contredire la catégorie ; la dérivation l'interdit.
Le domaine est nécessaire à la confrontation par critère (R12) et reste fermé pour éviter les
qualifications libres orientées ; la qualification exacte selon la décision est conservée à côté
(`qualification`, texte de la décision).

**Alternatives écartées** : force saisie et contrôlée ; domaine libre.

## R8 — Sources d'un fait judiciaire (définition « fait judiciaire », FR-011, FR-016)

**Décision** : les sources restent dans le registre commun `data/corpus/sources/` (archivage et hash
existants), avec une nouvelle valeur de `kind` : `fait_judiciaire`, interdite pour les positions
(règle existante sur le niveau d'une position étendue). Chaque élément cite ses sources avec leur
**nature** : `decision` (décision publiée), `communique_officiel` (parquet, juridiction), `presse`.
Règle `EXEM-ACT` :

- au moins une source `decision` ou `communique_officiel`, ou au moins deux sources `presse` de
  domaines enregistrables distincts rapportant l'acte ;
- pour `enquete_annoncee` et `information_judiciaire` : champ `officialAnnouncement`
  (`by: parquet | juridiction`, `at`) obligatoire, appuyé par une source `communique_officiel` ou par
  une source `presse` qui cite expressément la communication officielle (citation obligatoire dans
  `officialAnnouncement.quote`) ;
- pour `soutien_condamne` : citation personnelle datée du candidat (`quote`, `quoteSource`), et
  référence à la condamnation définitive de la personne soutenue (`supported`: nom, qualification,
  juridiction, date, source) ;
- aucun agrégateur (règle `SRC-AGGREGATOR` de 009 appliquée aussi ici).

**Justification** : traduit mot pour mot la définition de la spec ; la citation exigée pour
l'annonce officielle permet de refuser mécaniquement une enquête seulement rapportée par la presse.

**Alternatives écartées** : un registre de sources séparé (perd l'archivage et le hash de 002) ;
admettre une seule source de presse (insuffisant au regard de la définition).

## R9 — Retrait, amnistie et dépôt public (FR-012)

**Décision** :

- Une procédure close (`outcome` renseigné) reste dans le corpus avec son historique, n'est **jamais
  publiée**, et la rubrique ne la mentionne pas.
- Une condamnation **amnistiée, réhabilitée ou effacée n'est jamais enregistrée**. Le dépôt
  `ScandalousMan/radar-2027` est **public** : y écrire un tel élément serait en soi une mention
  publique, ce que le droit interdit pour l'amnistie. Si une condamnation enregistrée est amnistiée
  ou réhabilitée, l'élément est **supprimé** du fichier (seule exception à la règle « aucune
  suppression » des données de recherche), avec une mention neutre dans le journal (« élément retiré
  pour motif légal », sans le contenu). L'historique git est un point à soumettre à la relecture
  juridique (R16).
- Revérification : `verifiedAt` par élément ; `data:publish` refuse un élément publié dont
  `verifiedAt` est antérieur à la dernière revue de périmètre arbitrée (contrôle `EXEM-FRESH`).

**Justification** : le caractère public du dépôt change la portée de « ne pas afficher » ; la règle
la plus prudente est de ne pas écrire.

**Alternatives écartées** : garder l'élément avec un drapeau `amnistie` (mention publique dans le
dépôt) ; dépôt privé pour l'Exemplarité (contraire au principe I, données versionnées et revues).

## R10 — Même règle de collecte pour tous (FR-013, SC-003)

**Décision** : chaque candidat déclaré a, à chaque revue de périmètre, un journal de mission 008 de
périmètre `scope.themes: [exemplarite]`, y compris un constat sans résultat (`gaps` de type
`NOT_FOUND`). Contrôle `EXEM-JOURNAL` dans `data:publish` : un journal `completed` daté au plus tôt de
la période de la dernière revue pour chaque déclaré. La méthodologie de recherche (catégories de
sources à explorer : Légifrance et sites des juridictions, communiqués des parquets, presse nationale)
est ajoutée au skill `french-political-source-research`, rubrique Exemplarité.

**Justification** : la symétrie de traitement est l'exigence de neutralité la plus vérifiable.

**Alternatives écartées** : ne journaliser que les recherches fructueuses (biais de sélection
invisible).

## R11 — Questions d'Exemplarité et sélection (FR-015, décision « bloc final facultatif »)

**Décision** :

- Fichier `data/corpus/questions/exemplarite.yaml`, au moins 6 questions, mêmes règles de neutralité
  et d'équilibre des polarités que les autres thèmes (`governance.neutralityChecklist`,
  `thresholds.polarityMin`), plus un champ `criterion` (R12). Relecture neutralité par le
  propriétaire (≤ 10 éléments : validation interactive).
- **Règles de sélection 4** : la sélection politique est celle des règles 3, inchangée ; le bloc
  d'Exemplarité (toutes les questions publiées dans `exemplarity.questions`, ordre canonique) est
  ajouté **après** elle. `ResultState.answers` couvre l'ensemble dans l'ordre de présentation.
- Le questionnaire, à la fin des questions politiques, propose « Répondre aux questions
  d'Exemplarité » ou « Voir mes résultats ». Le second choix laisse le bloc en `unanswered`.
- **Le format du lien ne change pas** : la charge reste `[version][drapeaux][masque][réponses
  3 bits][CRC]`, sa longueur attendue suit la taille de la sélection (`5 + ⌈3n/8⌉ + 1`) avec
  `n = sélection politique + bloc`. La bijection est préservée car la sélection est une fonction
  déterministe de la version, du mode et des priorités. Les versions 1 à 5 gardent leurs règles et
  leurs liens (fixtures de rejeu).
- Le score ne lit que la partie politique de la sélection (`selection.items`) ; le bloc est dans
  `selection.exemplarity`, que `scoreboard` ne reçoit pas.

**Justification** : aucune nouvelle version du format de lien, aucun nouvel état à encoder, et la
séparation avec le score est assurée par le type de la sélection.

**Alternatives écartées** : bit « bloc ouvert » dans l'octet de drapeaux (inutile : ne pas ouvrir
équivaut à ne pas répondre) ; questions posées après les résultats avec un second fragment (deux
sources de vérité dans le lien) ; bloc en mode complet seulement (écarté par le propriétaire).

## R12 — Confrontation par critère (FR-014, décision du 2026-12-06)

**Décision** : chaque question d'Exemplarité porte un `criterion` fermé :
`{ categories: Category[], domains: Domain[] | 'tous' }`. Une **exigence est exprimée** quand la
réponse va dans le sens de l'exigence : `+1` ou `+2` pour une question de polarité `+`, `−1` ou `−2`
pour une question de polarité `−` (l'énoncé d'une question `−` va contre l'exigence). L'intensité
(1 ou 2) est restituée (« importante » / « très importante »). Fonction pure
`exemplarityReport(bank, answers)` dans `src/core/exemplarity` :

- pour chaque candidat déclaré, la liste de ses éléments publiés ;
- pour chaque exigence exprimée, les éléments du candidat qui relèvent du critère
  (catégorie ∈ `categories` et domaine ∈ `domains`) ;
- aucun total, aucun classement, aucune note.

Présentation : rubrique « Exemplarité » des résultats, candidats en **ordre alphabétique** (jamais
dans l'ordre du classement politique, pour ne pas suggérer un lien), et rubrique de la fiche
candidat. Phrase type : « Vous avez jugé important : [principe]. Faits relevés : … » ; sans fait :
« aucun fait relevé pour ce critère » ; sans aucun fait : « aucun fait judiciaire relevé à la date
du JJ/MM/AAAA ». Bloc non répondu : faits affichés, invitation à répondre aux questions.

**Justification** : correspondance mécanique et vérifiable entre principe et faits, sans jugement
agrégé ; l'ordre alphabétique évite un classement implicite.

**Alternatives écartées** : rappel des réponses sans correspondance ; indicateur par candidat dans
le classement (écartés par le propriétaire).

## R13 — Radar (FR-017 à FR-021)

**Décision** :

- Composant maison `src/ui/RadarChart` en SVG, sans bibliothèque de graphiques (principe VII ;
  aucune dépendance nouvelle). Entrées : axes (`key`, `label`, `priority`), séries (1 à 4 : `slot`,
  `name`, valeurs `number | null` de 0 à 100). Il ne calcule rien : les valeurs viennent de
  `ThemeScore.percent` via le view-model (`FR-021`).
- Axes : mode complet, tous les thèmes politiques en ordre canonique ; mode court, thèmes prioritaires
  puis l'axe « Autres thèmes » (pseudo-thème `others` du score), soit 4 à 6 axes.
- Cercles à 25, 50, 75 et 100 % ; axes prioritaires en gras avec un repère. Valeur `null` : point
  absent, segments adjacents en pointillé, libellé suivi de « données insuffisantes » (jamais tracé à
  zéro, FR-017, US4 2).
- Séries distinctes sans la couleur : motif de trait (plein, tirets, pointillés, tiret-point) et
  forme des points (cercle, triangle, carré, losange), alignés sur `SeriesMark` de
  `ComparisonTable`, qui passe à 4 séries (`MAX_COMPARED` 3 → 4, token `--color-series-4`).
- Moins de 3 axes calculables : le composant n'est pas rendu, la vue montre les barres existantes
  (`ThemeScoreList`, `ComparisonTable`) (FR-020).
- Accessibilité : `<figure>` avec `role="img"` sur le SVG, `aria-labelledby` vers un résumé textuel
  généré (thème le plus proche, le plus éloigné, axes sans données) ; le tableau équivalent est la
  `ThemeScoreList` (un candidat) ou la `ComparisonTable` (plusieurs), déjà accessibles ; un test
  vérifie que les valeurs tracées sont exactement celles du tableau (SC-006).
- 320 px : `viewBox` fixe et mise à l'échelle ; au-delà de 8 axes sous 480 px de large, les libellés
  sont remplacés par des numéros d'axe reliés à une légende numérotée (le tableau reste la
  référence) ; tokens seulement, thèmes clair et sombre.

**Justification** : la donnée existe déjà (003) ; un SVG maison de quelques centaines de lignes est
plus sobre qu'une dépendance et maîtrise totalement l'accessibilité.

**Alternatives écartées** : Recharts, Chart.js, D3 (dépendance lourde, accessibilité à reprendre) ;
canvas (inaccessible sans duplication).

## R14 — Bundle et formats publiés

**Décision** : `main.json` gagne `exemplarity` (questions, éléments résumés par candidat, sources des
éléments) et `candidates[].programme` ; les fichiers détail gagnent `divergence` sur les positions.
Estimation : 6 à 10 questions (~2 Kio), quelques dizaines d'éléments (~10 à 20 Kio). La v5 pèse 48 Kio
pour un budget de 300 Kio : marge large, `PUB-BUDGET` inchangé.

**Justification** : la rubrique des résultats confronte tous les candidats à la fois, elle a besoin
des éléments dans `main.json` ; leur taille est faible.

**Alternatives écartées** : éléments dans les fichiers détail seulement (19 chargements pour la
rubrique des résultats).

## R15 — Découpage en livraisons

**Décision** : trois incréments indépendants, chacun publiable :

1. **Périmètre et programmes** (US1, US2) : revues, statut de programme, fiche, priorité du programme ;
   publication possible dès la première revue arbitrée.
2. **Radar** (US4) : vue seule, sans changement de données ; publiable avec n'importe quelle version.
3. **Exemplarité** (US3) : schéma, règles, questions, campagne, sélection 4, rubrique ; première
   publication soumise à R16.

**Justification** : l'Exemplarité porte le risque juridique ; elle ne doit pas retenir le reste.

## R16 — Relecture juridique (hypothèse de la spec)

**Décision** : la relecture juridique externe est une **porte** : (a) avant la première PR de données
contenant des éléments d'Exemplarité (le dépôt est public, une donnée `draft` y est déjà publique) ;
(b) avant la première publication du thème sur le site. Elle est consignée dans
`data/relectures/<date>-exemplarite-juridique.md`. Sans elle, l'incrément 3 s'arrête au code et aux
fixtures fictives.

**Justification** : diffamation, présomption d'innocence et amnistie s'appliquent dès la mise en
ligne, y compris dans un dépôt.

**Alternatives écartées** : relecture seulement avant la publication du site (le dépôt public est
déjà une mise en ligne).
