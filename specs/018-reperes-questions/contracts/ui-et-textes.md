# Contrat : interface et textes de la 018

Les formulations suivent la [charte](../../../docs/charte-redaction.md).

## `Dialog`

```ts
type DialogProps = {
  open: boolean;
  onClose: () => void;              // croix, Échap, appui à l'extérieur
  labelledBy: string;
  describedBy?: string;
  initialFocus: RefObject<HTMLElement | null>;
  children: ReactNode;
};
```

- `<dialog>` natif, apparence actuelle de `ConfirmDialog`, qui garde ses propriétés et ses tests.
- La page ne défile pas derrière, et sa largeur ne change pas à l'ouverture.
- À la fermeture, le focus revient sur l'élément qui a ouvert la boîte.

## `QuestionExplanation`

```ts
type QuestionExplanationProps = {
  questionId: string;
  statement: string;
  place?: 'questionnaire' | 'results';   // « Revenir à la question » ou « Fermer »
  describedBy?: string;                  // identifiant de l'énoncé, dans les résultats
};
```

- Sans explication pour cette question, le composant n'affiche rien.
- Sinon, il affiche un `<button>` au style des liens du site : `text-accent`, souligné, sans cadre ni fond, 44 px de haut, `aria-haspopup="dialog"`.
- Il lit la liste et le chargement dans un contexte, comme les termes du glossaire.

| Emplacement | Place du lien |
|---|---|
| `QuestionCard` | sous l'énoncé, avant l'aide de la première question et les réponses |
| `QuestionDetail` (fiche d'un candidat) | sous l'énoncé |
| `ComparisonQuestion` (comparaison, « ce qui sépare ») | sous l'énoncé |

Dans les résultats, plusieurs liens portent le même texte : `aria-describedby` renvoie à l'énoncé de chacun.

### Modale

1. En-tête fixe : énoncé en titre (`h2`, sans terme surligné) et croix.
2. Contenu qui défile : infographie ou situation, deux avis, points ouverts, sources repliées (`<details>`).
3. Pied fixe : « Revenir à la question », ou « Fermer » depuis les résultats.

| État | Contenu |
|---|---|
| chargement | énoncé, « Chargement de l'explication… » (`role="status"`), pied |
| erreur | énoncé, message, « Réessayer », pied |
| prêt | explication |

- Les deux avis : même composant, même style, « pas d'accord » d'abord, côte à côte quand la largeur le permet.
- Aucune réponse n'est possible dans la modale. La réponse déjà choisie n'est pas modifiée.
- Aucun évènement de mesure. Une seule requête, `GET /data/explanations.json`, sans paramètre, à la première ouverture.

## `Infographic`

```ts
type InfographicProps = { infographic: InfographicData; sources: readonly ExplanationSource[] };
```

- `<figure>` avec `<figcaption>` pour le titre ; ligne de source avec périmètre, année, organisme, document et page.
- La phrase équivalente, et un tableau pour les données chiffrées, sont donnés aux lecteurs d'écran. La scène leur est masquée.
- Largeurs et nombres d'objets calculés à partir des valeurs.
- Mise en page selon la largeur du bloc, de 288 px (écran de 320 px) à 624 px.
- Aucune animation.

## `Illustration`

`<Illustration name="centrale-nucleaire" />`, décorative (`aria-hidden`). Premier lot : objets de la maquette, puis ceux que demandent les 13 questions. Une story montre toute la bibliothèque dans les deux thèmes.

Tokens ajoutés : `--color-illus-1` à `-4` et `--color-illus-1-soft` à `-3-soft`. Tests : texte à 4,5:1 sur les fonds clairs, objets à 3:1 sur leur fond.

## Méthodologie

Une section « Comment nous préparons les explications », après la neutralité des questions, dès qu'une explication est publiée : à quoi elles servent, qui les relit, grille publiée, effet nul sur le score.

## Textes

| Clé | Texte |
|---|---|
| `ui.explanation.open` | En savoir plus sur cette question |
| `ui.explanation.close` | Fermer |
| `ui.explanation.back` | Revenir à la question |
| `ui.explanation.loading` | Chargement de l’explication… |
| `ui.explanation.error` | L’explication ne s’est pas chargée. Vérifiez votre connexion, puis réessayez. |
| `ui.explanation.retry` | Réessayer |
| `ui.explanation.situation` | La situation actuelle |
| `ui.explanation.disagree` | Pourquoi répondre « pas d’accord » |
| `ui.explanation.agree` | Pourquoi répondre « d’accord » |
| `ui.explanation.openPoints` | Ce que la question ne précise pas |
| `ui.explanation.skip` | Si votre réponse en dépend, vous pouvez passer la question. |
| `ui.explanation.sources` | Voir les sources |
| `ui.explanation.agreed` / `debated` | Ce que les deux avis admettent / Ce qui est débattu |
| `ui.explanation.checkedAt` | `Sources vérifiées le {date}` |
| `ui.explanation.page` | `p. {page}` |
| `ui.explanation.report` / `reportEmail` | Signaler une erreur / Signaler une erreur par e-mail |
| `ui.infographic.source` | `{scope}, {year}. Source : {source}.` |
| `methodology.explanations.title` | Comment nous préparons les explications |
| `methodology.explanations.body` | Une explication donne la situation actuelle et ce que cherchent les personnes d’accord ou pas d’accord avec la mesure. Elle est relue par des personnes ou des agents qui ne l’ont pas écrite. La lire ne change pas votre score. |
| `methodology.explanations.criteria` | Une explication n’est publiée que si elle respecte tous ces critères. |
| `feedback.report.explanationTitle` | `[Signalement] Explication — {question}` |
| `feedback.report.checkedAt` | Date de vérification : |

Un texte existant est réutilisé s'il dit la même chose (« Réessayer », « Fermer », signalement).

## Stories

- `QuestionExplanation` : avec infographie, avec situation, sans rappel de passer, chargement, erreur, sources ouvertes, 320 px, sombre.
- `Infographic` : une par forme, une avec deux formes, options ouvertes, 320 px, sombre.
- `Dialog` : contenu court, contenu plus haut que l'écran.
