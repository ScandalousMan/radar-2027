# Contrat : interface et textes de la 016

## Clés de messages

| Clé | Changement | Texte |
|---|---|---|
| clés de [textes.md](../textes.md) | remplacées | texte retenu |
| `ui.modeChoice.ranked` | ajoutée | `{ranked, plural, one {# candidat classé} other {# candidats classés}} sur {total}` |
| `questionnaire.mode.rankedNote` | ajoutée | « Ces nombres valent si vous répondez à toutes les questions. Un candidat est classé quand nous connaissons sa position sur assez de questions. » |
| `results.header.scale` | ajoutée | « À 100 %, vous répondez comme lui à toutes les questions. À 50 %, vos accords et vos désaccords s’équilibrent. À 0 %, vos réponses sont toutes opposées sur vos sujets clés. » |

Aucune clé n'est renommée ni supprimée, sauf si plus aucun code ne l'emploie.

## `ModeChoice`

```ts
type ModeOption = { mode: 'full' | 'short'; questionCount: number; rankedCount: number; candidateCount: number };
```

- Le nombre de candidats classés s'affiche sous le nombre de questions, avec le même style secondaire que la durée, dans les deux cartes.
- Il fait partie de la description accessible de l'option (`aria-describedby`), comme les autres détails.
- Aucun mode n'est mis en avant, aucun candidat n'est nommé (FR-011).
- La note figure une seule fois, sous les deux cartes. Elle s'affiche aussi quand les deux nombres sont égaux, car elle dit ce que « classé » signifie.

Stories : nombres différents, nombres égaux, un seul candidat classé, 320 px, thème sombre.

## `DefinedTerm`

| Exigence | Avant | Après |
|---|---|---|
| Fond | aucun | `accent-soft` |
| Trait | pointillé, 1 px, couleur du texte | plein, 2 px, couleur `accent` |
| Terme sur deux lignes | sans objet | fond et trait repris sur chaque ligne |
| Couleur du texte, comportements, bulle, description accessible | | inchangés |

Ce tableau remplace la ligne « Repère (FR-016) » de [defined-term-ui.md](../../009-couverture-definitions/contracts/defined-term-ui.md).

Test de tokens : `accent` sur `accent-soft` à 3:1 au moins, en clair et en sombre.

## `ResultsHeader`

Affiche la règle des sujets clés (`results.header.cap`), puis `results.header.scale`, puis le lien vers la Méthodologie.

## `pnpm check:wording`

| Cas | Sortie | Code |
|---|---|---|
| Aucun mot écarté | « Aucun mot écarté dans N textes. » | 0 |
| Mots trouvés | une ligne par texte : clé, extrait, conseil. En CI, format `::warning::` | 0 |
| Fichier illisible, exception sans raison ou clé d'exception inconnue | message d'erreur | 1 |
