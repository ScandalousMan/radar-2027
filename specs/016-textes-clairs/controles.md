# Contrôles de la 016

## T008 : confidentialité, information par information (FR-016)

Ancien texte : `fr.json` avant la 016 (commit `6ab704f`). Nouveau : après le lot A. Les 36 clés `privacy.*` sont toutes conservées. Celles que le tableau ne cite pas n'ont pas changé.

| Information | Avant | Après | Présente ? |
|---|---|---|---|
| Objet de la page (ce qui est mesuré, ce qui ne l'est jamais, vos droits) | `description` | `description` : « Détails de la politique de confidentialité du site. » | **Non** dans la description de la page. Les trois rubriques existent toujours dans la page. |
| Les réponses restent dans le navigateur | `intro` | `intro` | Oui |
| La mesure est agrégée | `intro` : « de façon agrégée » | `intro` : « des statistiques anonymes » | **Non** : « agrégée » n'est écrit nulle part ailleurs. |
| La mesure compte les visites à chaque étape | `intro` | `intro` : « que son affluence » ; `measured.*` | En partie : voir la réserve sous le tableau. |
| Un envoi à chaque étape franchie | `measured.intro` | `measured.intro` | Oui |
| Second envoi pour les pages vues : accueil, fin, résultats | `measured.intro` | `measured.intro` | Oui |
| Ce second envoi n'a ni étape, ni mode, ni version | `measured.intro` | `measured.intro` | Oui |
| Six étapes mesurées | `measured.steps.*` | inchangé | Oui |
| Contenu maximal d'un envoi (six champs) | `measured.fields.*` | inchangé | Oui |
| Jamais envoyés : réponses, sujets | `never.body` | `never.body` | Oui |
| Jamais envoyés : scores, rangs | « vos scores ou rangs » | « vos pourcentages, votre classement » | Oui |
| Jamais envoyés : lien des résultats, titre, langue, page d'origine | `never.body` | `never.body` | Oui |
| Calcul entièrement dans le navigateur | `never.body` | `never.body` | Oui |
| Service, hébergement des statistiques, traitements hors UE | `service.body` | inchangé | Oui |
| Adresse IP et navigateur reçus, localisation, identifiant mensuel | `service.ip` | inchangé | Oui |
| Adresse IP absente des statistiques, possible dans les journaux | `service.ip` | `service.ip`, en deux phrases | Oui |
| Conservation 6 mois | `service.retention` | inchangé | Oui |
| Aucun cookie, rien d'enregistré pour la mesure | `service.cookies` | `service.cookies` | Oui |
| Exemption de consentement, pas de bandeau | `service.cookies` | `service.cookies` | Oui |
| Moyens de s'opposer : « Ne pas me suivre », GPC, bloqueur | `optout.body` | `optout.body` | Oui |
| Effet de l'opposition : aucun envoi, site identique | `optout.body` | `optout.body` | Oui |
| Stockage local, hébergeur, signalements, e-mails, droits, responsable, base légale, CNIL, contact | `local.*`, `reports.*`, `rights.*` | inchangés | Oui |

Réserves, sans modification des textes retenus :

- `intro` (n° 141) dit que le site ne mesure que son affluence. La liste des étapes comprend aussi le partage et la réponse « Oui », « En partie » ou « Non » sur la justesse du classement : ce n'est pas de l'affluence.
- `measured.intro` (n° 142) précède la liste des étapes. Il dit « ces étapes » avant de les montrer et finit par la phrase sur le second évènement, qui ne les annonce pas.

## T010 : textes du calcul comparés au code (FR-003)

Code lu : `src/core/score`, `src/core/selection`, `src/core/position`, `src/core/types.ts`, `src/lib/results/place.ts`, `src/app/methodologie/page.tsx`, `scripts/data/lib/publish/active-bank.ts`. Version courante : v8, règles de sélection 4.

| Clé (`methodology.`) | Règle dans le code | Conclusion |
|---|---|---|
| `selection.title`, `coverage.title`, `scoring.title` et les autres titres `scoring.*Title` | — | Rien à contrôler, sauf `bandsTitle` |
| `selection.subject` | Une seule question par enjeu (`fillCommon`, `fillQuotasBySubject`) | Exact |
| `selection.common` | Court : 2 questions par sujet principal, la même liste pour tous. Complet : plancher de 3. Sur la v8 : 36 en court (2 partout), 84 en complet (3 à 12) | Exact |
| `selection.coverage` | Règles 1 à 3 seulement : planchers 1 (court) et 3 (complet) | Exact, non affiché en v8 |
| `selection.priorities` | Règles 1 et 2 : ordre par pouvoir de départage | Exact, non affiché en v8 |
| `coverage.priorities` | Règles 3 : couverture, puis départage | Exact, non affiché en v8 |
| `coverage.common` | Couverture décroissante, puis écart-type pondéré, puis identifiant. Les sujets clés ne changent que l'ordre et le poids en court | Exact en court. **Écart mineur** en complet : le passage de plancher prend d'abord les questions à un seul sujet, avant des questions mieux documentées à deux sujets |
| `coverage.why` | Seuil de 60 %, inclusif, sur les réponses données | Exact |
| `coverage.bank` | Questions connues pour au moins `k` candidats ; complément quand un sujet principal a moins de 3 **mesures différentes** | **Écart mineur** : le texte dit « moins de 3 questions ». Un sujet avec 3 questions sur 2 mesures est aussi complété |
| `coverage.aggregators` | Règle éditoriale, hors code | Non vérifiable dans le code |
| `scoring.intro` | Le score ne lit que la version du lien, les réponses et les sujets clés | Exact |
| `scoring.concordance` | `1 − écart ÷ 2` ; réponses passées, absentes et positions inconnues exclues | Formule exacte. **Écart** : « deux réponses opposées donnent −1 » n'est vrai que pour −2 contre +2. −1 contre +1 donne 0 |
| `scoring.agreementTitle`, `agreementItem` | Cinq paliers, écart de 0 à 4 crans | Exact |
| `scoring.theme` | Moyenne, à partir de 2 questions exploitables, sujets secondaires compris ; « — » sinon | Exact |
| `scoring.weighted` | Sujets clés au poids 3. Un sujet sans résultat est écarté de la moyenne. En court, **tout le groupe** des autres sujets pèse 1 | **Écart** : « nous faisons la moyenne de tous les sujets » ne dit pas que les sujets sans résultat sont écartés. En court, chaque sujet clé compte 3 fois plus que le groupe entier, et non que chacun des autres sujets |
| `scoring.cap` | Minimum du score pondéré et de la moyenne des sujets clés calculés | Exact |
| `scoring.percent` | Scores tronqués, ex æquo sur le pourcentage affiché, rangs 1, 1, 3 | Exact pour les scores. **Écart** : la part des positions connues est **arrondie** (`Math.round`) dans la liste des candidats et dans « Données insuffisantes » |
| `scoring.coverage` | 60 % des réponses données avec position connue, et au moins un sujet clé calculable | Exact. « Assez de positions sur vos sujets clés » suppose aussi assez de réponses de votre part |
| `scoring.bandsTitle`, `bandFrom`, `bandRange`, `bandBelow` | 80, 60, 40, 0 : très aligné, plutôt aligné, mitigé, éloigné | Valeurs exactes. **Écart** : le titre (n° 129) cite « proche », qui n'est le nom d'aucune bande |
| `scoring.exampleA`, `exampleB` | Exemples du cœur (`EXAMPLE_A`, `EXAMPLE_B`) | Exact : mêmes variables, valeurs reproduites par le parcours |
| `scoring.radar` | Scores de sujet ; en court, les autres sujets sur une seule ligne | Exact |
| `scoring.radarLimits` | Aucun point sans résultat ; barres si aucun candidat affiché n'a 3 sujets calculés | Exact |
| `scoring.placeColumn` | Un étage par candidat classé, le premier en haut, un rayon par sujet ; mode complet | Exact |
| `scoring.placePosition` | Sujet principal seulement, −1 à +1, au moins 2 questions, questions communes pour le candidat | Exact |
| `scoring.placeSides`, `placeExample` | Seuils 20 et 60, exemple du cœur | Exact |
| `scoring.placeDifference` | L'accord compte les sujets secondaires, la position non | Exact |
| `scoring.placeGap` | Plus de 20 points ; trois causes (`gapCauseOf`) | Exact |
| `scoring.placeClosest` | Distance à poids égal, ex æquo, classés seuls à un sujet, tous les connus à deux ou trois | Exact |

Hors du périmètre de T010, mais lié à FR-003 (`results.header.scale`, texte du contrat) :

- « À 0 %, vos réponses sont toutes opposées » : le score global est le minimum du score pondéré et du score sur les sujets clés. Il vaut 0 % dès que les sujets clés sont à l'opposé, même avec un accord sur le reste.
- « Toutes opposées » s'entend de −2 contre +2. Des réponses toutes opposées à un cran du milieu (−1 contre +1) donnent 50 %.

## Suites données (2026-12-27)

- `results.header.scale` : corrigé, « sur vos sujets clés » est ajouté pour 0 %. Le score global vaut 0 exactement quand toutes les réponses sur les sujets clés sont opposées.
- `privacy.intro` (n° 141) : corrigé, la mesure des étapes et « agrégées » sont rétablies. Les tableaux ci-dessus décrivent l'état avant cette correction.
- Les autres écarts sont mineurs et portent sur des textes acceptés ou écrits par le propriétaire. Ils restent en l'état et lui sont signalés.

## T032 et T033 : les quatre lots réunis (2026-12-27)

Fusion locale des lots A, B, C et D, sur la v8 :

| Contrôle | Résultat |
|---|---|
| Lint, types, `data:validate`, `data:glossary --check`, `check:wording` | sans erreur |
| Tests unitaires, dont le rejeu des liens et les 816 combinaisons de trois sujets | 1 861 réussis, 1 ignoré |
| Stories, en clair et en sombre | 510 réussies |
| Parcours | 202 réussis, 3 ignorés |

| Scénario de `quickstart.md` | Comment | Résultat |
|---|---|---|
| 1. Sujets | captures sur les données réelles | conforme |
| 2. Mode | captures ; parcours qui change un sujet | conforme |
| 3. Première question | captures ; parcours | conforme |
| 4. Terme défini | parcours au toucher et au clavier ; captures de Storybook d'un terme coupé à 320 px | conforme |
| 5. Reprise | parcours avec un questionnaire enregistré avant le changement | conforme |
| 6. Résultats | captures | conforme |
| 7. Confidentialité | tableau T008 ; captures | conforme après correction du n° 141 |

Captures à 320 et 1 280 px, en clair et en sombre : aucun défilement horizontal. Non vérifiés : Firefox, téléphone réel, lecteur d'écran.
