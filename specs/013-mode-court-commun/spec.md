# 013 — Mode court commun

**Date** : 2026-12-21. **Demande d'adrien** : choisir un thème ne doit pas changer les questions posées,
seulement la proximité avec les candidats ; « liste commune, avec le même nombre de questions, qui
doivent être sourcées, par catégorie ».

## Exigences

- **FR-001** : en mode court, la liste est la même quels que soient les sujets clés.
- **FR-002** : chaque thème reçoit 2 questions (`SHORT_PER_THEME`), soit 36 pour 18 thèmes. Deux est le
  minimum pour qu'un score de thème existe (`MIN_THEME_QUESTIONS`) ; 25 ne se divise pas par 18.
- **FR-003** : une question compte pour son thème principal. Les mieux couvertes passent d'abord, puis les
  plus discriminantes, puis l'identifiant ; jamais deux questions du même enjeu.
- **FR-004** : les sujets clés changent l'ordre de présentation et la pondération du score (3 contre 1).
- **FR-005** : la règle est versionnée (`selectionRules: 4`, à partir de la v7). Les listes des versions 1 à
  6, donc les liens déjà partagés, sont inchangées.
- **FR-006** : le mode complet garde les règles 3 ; sur la v7, sa liste est déjà la même pour tous.

## Mesures (v7, répondant qui répond à tout, 12 444 combinaisons)

| | v6 | v7 |
|---|---|---|
| Court : candidats classés, min / médiane / max | 9 / 12 / 16 | 10 / 13 / 13 |
| Complet | 9 / 10 / 10 | 10 / 11 / 11 |

Trois questions par thème (54) donnent la même médiane, pour un questionnaire moitié plus long.
