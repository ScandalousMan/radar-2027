# Data model — 015

Rien n'est enregistré ni publié : toutes ces entités sont dérivées dans le navigateur, sauf les termes de
pôle, versionnés dans le dépôt. Signatures : [contracts/](contracts/).

## 1. Banque (étendue)

| Type | Champ ajouté | Origine |
|---|---|---|
| `BankQuestion` | `polarity: '+' \| '-'` | `questions[].polarity`, publié depuis la v1 |
| `BankTheme` | `axis: { negative, positive }` | `themes[].axis`, publié depuis la v1 |

Sélection, score et codec ne lisent pas ces champs : les liens existants donnent les mêmes résultats
(tests de rejeu v1 à v8).

## 2. Position par sujet (`src/core/position`)

| Champ | Type | Règle |
|---|---|---|
| `themeIndex` | entier | indice canonique du sujet |
| `count` | entier | questions utilisées |
| `value` | `Ratio \| null` | dans [−1, +1] ; `null` sous 2 questions |
| `respondentCommon` | `Ratio \| null` | candidat seulement : position du répondant sur les mêmes questions |
| `opposed` | booléen | candidat seulement : sur ces mêmes questions, écarts répondant − candidat dans les deux sens |

Invariants testés par propriétés :
- `value` dans [−1, +1] ; inverser toutes les polarités change son signe ;
- une réponse passée, non donnée ou d'Exemplarité ne change aucune position ;
- une question de thème secondaire ne change pas la position sur ce thème ;
- position du candidat connue ⇒ accord connu sur ce sujet ;
- mêmes réponses que le candidat ⇒ `value = respondentCommon` et `opposed = false` ;
- `secondary-questions` n'est jamais donnée sans question de thème secondaire sur le sujet ;
- `unknown-positions` n'est jamais donnée si la position du candidat est connue sur toutes les questions qui
  font celle du répondant.

## 3. Côté d'une position

`SideOf = { degree: 'between' } | { degree: 'rather' | 'clearly'; pole: 'negative' | 'positive' }`

| `|value|` | Degré | Texte |
|---|---|---|
| ≤ 1/5 | `between` | entre les deux |
| ≤ 3/5 | `rather` | plutôt + terme |
| > 3/5 | `clearly` | nettement + terme |

## 4. Termes de pôle (`src/lib/results/pole-terms.fr.json`)

`{ [themeId]: { negative: string; positive: string } }`. Valeurs : annexe A de la spec. Contraintes
testées : deux termes non vides et différents, 45 caractères au plus, couverture de tous les sujets de
toutes les versions publiées. Repli : `BankTheme.axis`.

## 5. Sélection de la vue (`PlaceSelection`)

| Champ | Type | Contrainte |
|---|---|---|
| `overview` | `'column' \| 'top'` | vue d'ensemble, utilisée quand `subjects` est vide |
| `shown` | `{ candidateId, slot }[]` | 1 à 4, candidats classés, `slot` 1 à 4 unique |
| `subjects` | `ThemeKey[]` | 0 à 3, ordre d'ajout |

`PlaceAction` : `{ type: 'toggleCandidate'; candidateId }`, `{ type: 'toggleSubject'; subject }` ou
`{ type: 'showOverview'; overview }`. Les sujets non croisables ne sont pas dans l'état : le réducteur et
`refusalOf` les reçoivent en troisième argument, `blocked`, tiré de `PlaceView.subjects`.

État initial : `column`, les trois premiers du classement (moins s'il y en a moins) aux emplacements 1 à
3, aucun sujet.

| Action | Effet | Refus |
|---|---|---|
| `toggleCandidate(id)` absent | ajout au plus petit emplacement libre | 4 affichés : inchangé, raison `limit` |
| `toggleCandidate(id)` présent | retrait, les autres gardent leur emplacement | dernier affiché : inchangé, raison `last` |
| `toggleSubject(key)` absent | ajout ; `overview` devient `column` | 3 choisis : raison `subjects-full` ; sujet dans `blocked` : raison `blocked` (prioritaire) |
| `toggleSubject(key)` présent | retrait ; si plus aucun, la colonne revient | — |
| `showOverview(v)` | `overview = v`, `subjects = []` | — |

Vue affichée : `cross1`, `cross2`, `cross3` selon le nombre de sujets, sinon `overview`.

## 6. Modèle d'affichage (`PlaceView`)

| Partie | Contenu |
|---|---|
| `axes` | axes du radar, même ordre, avec `priority` |
| `candidates` | tous ; `rank`, `percent`, `withdrawn`, `agreements` par axe, `positions` et `gapCauses` par sujet |
| `bestByAxis` | par axe, candidats classés à l'accord affiché le plus élevé (ex æquo compris) |
| `subjects` | sujets proposés, dans l'ordre des axes : termes, `priority`, position du répondant, `blocked` : `null` ou `respondent-unknown` |

Une position affichable (`PlacePosition`) porte sa valeur exacte, son côté (§ 3) et `at`, nombre approché
qui ne sert qu'au dessin ; `null` si elle est inconnue. `gapCauses` est calculé ici, car `gapCauseOf` a besoin du
`Score` exact, que `PlaceView` ne garde pas.

L'accord vient tel quel de `ThemeScore.percent`. L'égalité de FR-007 se juge sur ce pourcentage affiché.

`PlaceView` vaut `null`, et la section n'apparaît pas : en mode court (la page garde alors le radar des
trois premiers), sans candidat classé, ou si aucun candidat classé n'a trois axes calculables. Les axes
sont donc toujours des sujets de l'ontologie, jamais « Autres thèmes ».

## 7. Vue croisée (`CrossView`)

| Champ | Contenu |
|---|---|
| `subjects` | sujets croisés, dans l'ordre d'ajout |
| `respondent` | coordonnées du répondant, toujours connues puisqu'un sujet bloqué ne peut pas être choisi |
| `placed` | candidats dessinés avec leurs coordonnées (un à trois nombres dans [−1, +1]) |
| `unknown` | candidats sans point, faute de position sur au moins un sujet |
| `closest` | identifiants des plus proches, ex æquo compris ; vide si `placed` est vide |

À un sujet, les candidats non classés sont exclus de `placed` et de `unknown`. Chaque classé de `unknown` y
garde sa ligne et son nom, sans point, avec « position inconnue ».

## 8. Fiche (`PlaceSheetView`)

Nom, rang et score, ou « non classé ». Lignes : les sujets choisis ; sinon le sujet du point puis les
sujets clés, sans doublon. Chaque ligne porte les termes, les deux positions, l'accord, et
`gapCause: 'opposed-answers' | 'secondary-questions' | 'unknown-positions' | null` (FR-019), repris de `PlaceView`.

Emplacement : à côté du point au-dessus de 640 px ; en bas du cadre en dessous, ou quand le candidat n'a pas de
point dessiné (position inconnue, fiche ouverte depuis le tableau sans scène).

Transitions : fermée → ouverte (point activé) ; ouverte → autre candidat (candidat coché) ; ouverte →
inchangée (candidat décoché) ; ouverte → fermée (bouton, Échap, clic ailleurs dans la scène, changement
de vue ou de sujets).

## 9. État de la scène

`idle` → `loading` → `ready` ; `idle`, `loading` ou `ready` → `unavailable` (définitif pour la page).
Affichage par état : research R2.
