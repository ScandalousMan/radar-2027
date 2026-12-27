# Data Model: 016 Textes clairs

Aucune entité persistée, aucun champ publié et aucun format de lien ne change.

## Texte retenu

Source : [textes.md](textes.md). Champs : numéro, clé, origine (accepté, gardé, écrit par le propriétaire, ajusté), texte actuel, texte retenu.

| Clé | Destination | Livraison |
|---|---|---|
| clé de `fr.json` | `src/i18n/messages/fr.json` | lot A |
| `glossaire:<id>` | `data/corpus/glossaire.yaml` | lots C et E |
| `gouvernance:<id>` | `data/corpus/governance.yaml`, copié dans `main.json` | v9, après 016 et 017 |
| `question:<id>` | nouvelle question de `data/corpus/questions/` | v9 si ses positions sont relues, sinon version suivante |

Règles : mêmes variables ICU que le texte actuel ; « gardé » ne modifie rien.

## Mot écarté (`src/i18n/wording.ts`)

| Champ | Contenu |
|---|---|
| `pattern` | expression régulière, sans casse |
| `advice` | mot ou construction conseillée, tirés de la charte |
| `exceptions` | clés autorisées, chacune avec sa raison |

## Option de mode (`ModeOption`)

| Champ | Type | Règle |
|---|---|---|
| `mode` | `'short' \| 'full'` | inchangé |
| `questionCount` | entier | inchangé |
| `rankedCount` | entier, 0 à nombre de candidats | `rankedCandidates(bank, selection).length` |
| `candidateCount` | entier | nombre de candidats de la version |

## Terme défini

Schéma de 009 inchangé. États : `draft`, puis `reviewed` après relecture par un contributeur différent de l'auteur. Seul un terme `reviewed` est publié.
