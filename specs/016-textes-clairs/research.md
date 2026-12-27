# Research: 016 Textes clairs

## R1. Appliquer les textes retenus

**Decision** : un script à usage unique, non versionné, lit [textes.md](textes.md), vérifie que « Actuel » est égal au texte de `fr.json`, écrit « Retenu », puis compare les variables ICU. Une relecture du diff suit.

**Rationale** : 117 remplacements à la main laisseraient passer une erreur. Le 2026-12-27, les 153 textes d'interface de la liste correspondent exactement à `fr.json`, donc le contrôle peut être strict.

**Alternatives considered** : édition manuelle (risque d'oubli) ; script versionné (il ne servirait qu'une fois).

## R2. Textes hors liste

**Decision** : l'agent aligne aussi les 14 textes repérés qui emploient « thème », « plafond » ou un autre mot écarté, puis ajoute chaque changement à `textes.md`. Ce sont surtout des étiquettes (« Autres thèmes », « Thèmes du radar ») et les exemples de calcul.

**Rationale** : sans eux, « thème » et « sujet » cohabiteraient sur le même écran. Le propriétaire a confié ces choix à l'agent.

**Exceptions** : `methodology.exemplarity.*` n'est modifié que pour le vocabulaire, avant l'envoi du dossier à l'avocat (FR-016). Les textes que le propriétaire a écrits lui-même restent mot pour mot, même s'ils emploient « accord ».

## R3. Neutre et sans avis

**Decision** : changer seulement `ui.likert.neutral`, `ui.likert.skip` et `questionnaire.questions.hint`. Les valeurs `0` et `'skipped'`, le codec et le stockage local ne changent pas.

**Rationale** : « Passer » a déjà l'effet voulu. Un questionnaire commencé avant le changement garde ses réponses (cas limite de la spec).

## R4. Rendu surligné

**Decision** : dans `DefinedTerm`, fond `accent-soft`, trait plein de couleur `accent`, `box-decoration-break: clone` pour un terme coupé en fin de ligne. Les tokens d'épaisseur et de décalage du trait sont conservés avec de nouvelles valeurs (2 px, 0,2 em).

**Rationale** : aucune couleur nouvelle. Le texte sur `accent-soft` est déjà contrôlé à 4,5:1. On ajoute le couple trait et fond à 3:1, puisque le trait est le repère qui ne dépend pas de la couleur.

**Alternatives considered** : pointillé suivi d'un « ? », liste des mots sous l'énoncé (écartés par le propriétaire).

## R5. Nombre de candidats classés par mode

**Decision** : `rankedCandidates(bank, selection)` du cœur, appelée pour les deux sélections déjà calculées sur l'écran du mode. Le nombre affiché vaut pour les sujets choisis par la personne, et non pour la médiane de toutes les combinaisons.

**Rationale** : c'est plus exact que la médiane prévue par la première rédaction de FR-010. La fonction, les données et les sélections sont déjà chargées : rien à publier en plus, et le nombre suit chaque version. Le rapport de couverture emploie la même fonction, ce qui permet de comparer les deux.

**Alternatives considered** : ajouter la médiane au jeu publié (nouveau champ, nouvelle version, valeur moins juste) ; l'écrire dans le texte (faux dès la version suivante).

**Conséquence** : FR-010 et SC-005 sont corrigés dans la spec.

## R6. Glossaire, second lot

**Decision** : suivre le circuit de 009. Inventaire des termes sur les énoncés de la v8 en ligne, plus les deux questions ajoutées par la v9 et la question 171, recherche par groupes de huit termes, rédaction en `draft`, relecture par un agent différent, puis `pnpm data:glossary`. Les sept définitions réécrites passent par la même relecture.

**Rationale** : le glossaire est hors versions, donc publiable seul. Le fichier publié a de la place : la limite est de 30 Kio.

**Points d'attention** : « réductions automatiques de peine » sort de la liste, car la question sera retirée en v9. « Prestations sociales non contributives » et « référendum » sur un texte de loi passent en premier : ce sont les deux termes cités par les testeurs. Sources déjà repérées : article 11 de la Constitution (Conseil constitutionnel) et définition des minima sociaux (Insee).

## R7. Vérification des mots et tournures

**Decision** : `pnpm check:wording` parcourt `fr.json` avec les expressions de `src/i18n/wording.ts` et affiche la clé, le texte et le mot conseillé. En CI, chaque résultat devient un avertissement, sans échec. Une liste d'exceptions donne la clé et la raison.

**Rationale** : FR-015 demande un signal non bloquant. Une tournure ne se détecte pas toujours par un motif, donc un blocage produirait de fausses alertes. La vérification couvre surtout le vocabulaire.

**Alternatives considered** : règle ESLint (elle ne lit pas les messages) ; test Vitest (bloquant).

## R8. Textes figés dans le jeu publié

**Decision** : les textes 154 à 160 et la question 171 ne peuvent pas être appliqués dans `fr.json`. Les premiers viennent de `governance.yaml` et la seconde de la banque de questions, tous deux copiés dans `main.json`. Ils entrent dans la v9, avec la relecture des positions pour la 171 (018, FR-019 et FR-020).

**Rationale** : une version publiée ne se modifie pas. La v9 n'est pas encore publiée : le propriétaire a choisi d'attendre la livraison de la 016 et de la 017, ce qui permet d'y réunir tous ces changements. Si les positions de la 171 ne sont pas relues à temps, la question actuelle reste et la 171 attend la version suivante.

**Conséquence** : SC-007 est atteint en deux temps : l'interface et le glossaire avec la 016, le reste avec la v9.

## R9. Sens de l'échelle sur la page de résultats

**Decision** : une phrase ajoutée sous la règle des sujets clés, dans `ResultsHeader` : « À 100 %, vous répondez comme lui à toutes les questions. À 50 %, vos accords et vos désaccords s'équilibrent. À 0 %, vos réponses sont toutes opposées sur vos sujets clés. »

**Rationale** : FR-002 demande le sens de 0, 50 et 100 %. La phrase suit la charte et reste vraie quand les réponses sont mêlées. Correction du 2026-12-27 : « sur vos sujets clés » est ajouté pour 0 %, car le score global est le plus petit de deux nombres. Il vaut 0 dès que toutes les réponses sur les sujets clés sont opposées, même avec un accord sur le reste. La formule exacte reste sur la page Méthodologie.
