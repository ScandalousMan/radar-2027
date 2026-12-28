# Research: 018 « En savoir plus » sur une question

## R1. Où vivent les explications

**Decision** : un fichier YAML par question dans `data/corpus/explications/`, publié hors versions dans `public/data/explanations.json` par `pnpm data:explanations`. La clé est l'identifiant de la question.

**Rationale** : la spec demande le chemin du glossaire. Un fichier par question permet à plusieurs agents de rédiger sans conflit. La clé est sûre : sur les 9 versions publiées, 312 identifiants, aucun n'a changé d'énoncé (contrôle du 2026-12-28). Un ancien lien affiche donc l'explication du même énoncé.

**Alternatives considered** : dans `main.json` (toute correction demanderait une version) ; un seul YAML (conflits entre agents).

## R2. Savoir quelles questions ont une explication

**Decision** : les pages lisent le fichier publié au build et transmettent la liste des identifiants au client. Le layout du questionnaire, aujourd'hui entièrement client, est coupé en deux : une partie serveur qui lit la liste, une partie client inchangée.

**Rationale** : le lien est affiché en même temps que la question, sans requête et sans décaler les réponses après coup.

**Alternatives considered** : un second fichier d'index (une requête de plus, lien affiché en retard) ; un champ dans la banque (nouvelle version).

## R3. Charger le contenu sans révéler la question

**Decision** : un seul fichier pour toutes les explications, demandé à la première ouverture puis gardé en mémoire. Le code des infographies est chargé au même moment.

**Rationale** : un fichier par question écrirait dans les journaux de l'hébergeur quelle question chaque personne regarde. Avec un seul fichier, la requête est la même pour tout le monde. Elle montre seulement qu'une explication a été ouverte pendant la visite. Ce n'est pas une mesure : rien n'est compté ni relevé.

**Alternatives considered** : charger d'avance pour tous, ce qui effacerait aussi cette trace, mais alourdirait le questionnaire de ceux qui n'ouvrent rien, contre le choix de la spec (principe VII).

## R4. Contrôler une explication

**Decision** : une règle `EXPL` dans `data:validate`, avec les refus de FR-017 et ceux qu'un script peut établir : énoncé différent de celui de la question, fait sans source institutionnelle, moins de deux documents par avis, aucun document écrit par des défenseurs, agrégateur cité, nom de candidat ou de parti, liste de pays incomplète, période sans justification. Détail dans le [contrat](contracts/donnees-et-controle.md).

- **Mots** : suites séparées par une espace et contenant une lettre ou un chiffre. « L'eau » compte pour un mot.
- **80 mots** : situation, deux avis et points ouverts, rappel de passer la question compris.
- **Équilibre** : le plus long des deux avis fait au plus 1,4 fois le plus court. L'autre borne de FR-006 (0,7) est alors toujours respectée.
- **Douze mois** : un avertissement nomme la question à revérifier. Un blocage ferait échouer un jour, sans raison visible, une pull request sans rapport.

**Rationale** : une règle dit si la forme est juste. Elle ne voit pas un avis affaibli ni un chiffre exact mais trompeur : c'est le rôle des relectures (R6).

## R5. Vérifier les chiffres

**Decision** : chaque fait et chaque valeur porte un extrait du document et sa page. Le texte du document est enregistré par `data:source`, dans le cache local déjà employé pour les citations. La règle retrouve l'extrait dans le document, puis la valeur dans l'extrait. Une valeur calculée donne ses termes et l'opération, refaite par la règle.

**Rationale** : mécanisme existant (`openCache`, `findQuote`). En CI, le cache est absent : les extraits y sont signalés non vérifiés, comme les citations aujourd'hui. Le contrôle complet se fait en local, et son résultat est consigné dans le dossier de relecture.

**À adapter** : `data:source fetch` exige aujourd'hui un candidat. Une option `--explication <question>` enregistre un document sans l'ajouter aux sources des candidats.

**Domaines acceptés pour un fait** : la liste `institutionalDomains` de `governance.yaml`, à compléter dans le lot E avec les organismes que nomme la spec et qui y manquent, comme RTE et l'OCDE. Cette liste n'est pas copiée dans les versions publiées : la modifier n'en demande pas une nouvelle.

## R6. Relectures

**Decision** : trois relectures obligatoires (neutralité, partisan, opposant), plus une relecture extérieure pour le pilote. Chacune est écrite dans le fichier, avec le relecteur et la date, et détaillée dans `data/relectures/`.

- Les relectures partisan et opposant sont faites par deux agents séparés, qui n'ont que le texte et les sources.
- La relecture de neutralité est validée au nom d'adrien après vérification indépendante, comme pour tout lot de plus de dix éléments.
- `contributors.yaml` reçoit trois identifiants : `relecture-partisan` et `relecture-opposant` pour les agents, `relecture-exterieure` pour la personne extérieure, sans nom car le dépôt est public.
- Avant de relire le pilote, les agents relisent trois explications volontairement orientées. S'ils en acceptent une, leur consigne est corrigée (test d'US3).

**Prévisualisation** : la personne extérieure doit lire l'explication avant sa validation. `pnpm data:explanations --preview` accepte une explication à qui il ne manque que cette relecture. La CI reste rouge jusqu'à ce qu'elle soit consignée, donc rien ne peut être fusionné avant.

## R7. Modale

**Decision** : extraire de `ConfirmDialog` une boîte `Dialog` en `<dialog>` natif : ouverture, fermeture par Échap ou appui à l'extérieur, retour du focus. `ConfirmDialog` et l'explication l'emploient. S'ajoutent un en-tête et un pied fixes, un contenu qui défile, et une page bloquée derrière.

- À l'ouverture, le focus va sur le titre, qui est l'énoncé.
- L'énoncé y est écrit sans terme surligné : une bulle dans une modale compliquerait Échap et le focus. Les définitions restent sur la question.
- Aucune entrée d'historique n'est ajoutée. Les navigateurs Android ferment d'eux-mêmes une boîte native avec le geste retour. Ailleurs, le retour change de question, ce qui ferme aussi la modale.

**Rationale** : FR-002 demande l'apparence et le comportement de la boîte existante.

**Alternatives considered** : copier `ConfirmDialog` (deux comportements à maintenir) ; `popover` (pas de piège de focus).

## R8. Infographies

**Decision** : l'infographie est une donnée, avec une ou deux scènes choisies parmi six formes. Un composant par forme la dessine. Les textes sont du HTML et les objets des SVG internes, sur le modèle de la maquette validée le 2026-12-27. Les largeurs de ruban et les nombres d'objets sont calculés à partir des valeurs, jamais saisis.

**Rationale** : du vrai texte reste lisible à 320 px et traduisible. Une proportion calculée ne peut pas contredire le chiffre affiché.

**Couleurs** : quatre teintes de la maquette (indigo, sarcelle, brun, ocre) et leurs fonds clairs deviennent des tokens `illus`. Le contraste du texte et des objets est testé dans les deux thèmes.

**Alternatives considered** : un SVG complet par question (texte réduit à 320 px, 74 dessins à maintenir) ; une bibliothèque de graphiques (écartée par FR-013).

## R9. Question sur le référendum

**Decision** : le pilote explique `democratie-referendum-tous-sujets`. Le fichier est rédigé et relu avec les autres, et publié avec eux. Son lien apparaît quand la question entre dans un jeu publié, donc avec la v10. L'ancienne question n'a pas d'explication.

**Rationale** : le sens est inversé. « D'accord » voulait dire garder la limite, et veut maintenant dire élargir. Une explication de l'ancien énoncé placée sur le nouveau échangerait les deux avis.

**Conséquences** :

- le [tri](tri-questions.md) porte le nouvel énoncé, avec les deux avis échangés, et la question passe de « reformuler » à « contexte » : l'énoncé est clair, mais il faut savoir quels sujets sont exclus aujourd'hui ;
- le [prompt ChatGPT](../../docs/chatgpt-reperes-questions.md) est corrigé ; une réponse obtenue avec l'ancien texte a ses parties B et C à échanger ;
- la définition de « référendum sur un texte de loi » est déjà dans le glossaire, avec une forme qui correspond au nouvel énoncé ;
- l'infographie « avant et après » compare les sujets ouverts aujourd'hui et ceux qui le seraient, sans choisir des exemples qui rassurent ou qui inquiètent ;
- les tests avec cinq personnes portent sur les 12 questions de la v9. La treizième est lue dans Storybook, ou testée à la v10.

## R10. Glossaire

**Decision** : relever la limite de `glossary.json` de 30 à 40 Kio.

**Rationale** : il pèse 30 400 octets pour 30 720 permis (9 Ko une fois compressé). Le pilote demande de définir plusieurs termes absents : pesticides de synthèse, dépense publique, primauté du droit européen, logiciel libre, hébergement de données, zone bien dotée, durée légale du travail, accord d'entreprise. La spec place les définitions dans le glossaire, pas dans l'explication.

## R11. Grille publiée

**Decision** : la grille vit dans `data/corpus/explications-grille.yaml`, est copiée dans `explanations.json` et lue au build par la page Méthodologie.

**Rationale** : la grille des énoncés est dans `governance.yaml`, copié dans chaque version. L'y ajouter obligerait à publier la v10.

## R12. Signaler une erreur

**Decision** : même mécanisme que pour une position (GitHub ou e-mail prérempli), avec un formulaire `signalement-explication.yml`. Le lien contient l'identifiant, l'énoncé et la date de vérification.

**Rationale** : aucune réponse ni aucun résultat n'est transmis, comme en 012.
