# Contrat — fichiers du corpus (011)

Champs et listes fermées : [data-model.md](../data-model.md). Règles d'écriture communes à 002 et 008 :
en-tête de commentaire conservé, ajout en fin de liste, scripts de données qui préservent les
commentaires (PR #20). Exemples **fictifs** (aucune personne réelle).

## `data/corpus/candidates.yaml` (extrait)

```yaml
- id: dupont
  name: Camille Dupont
  party: Parti fictif
  status: declared
  # … champs 002 inchangés …
  programme:
    status: published
    checkedAt: 2027-01-10
    source: dupont-programme-2027
    publishedAt: 2027-01-04
    scope: partial
    history:
      - status: not_published
        at: 2026-12-06
        note: Aucun programme publié à la revue 2026-12-06.
      - status: published
        at: 2027-01-10
        source: dupont-programme-2027
        note: Programme détecté par la revue 2027-01-10.
```

## `data/corpus/revues-perimetre.yaml`

```yaml
# Revues de périmètre (011 FR-002, FR-003, FR-007). Ajout en fin de liste.
- id: 2027-01-10
  period: { from: 2026-12-06, to: 2027-01-10 }
  author: claude
  journal: 2027-01-10-revue-perimetre
  items:
    - person: martin
      kind: declaration
      at: 2027-01-02
      source: martin-declaration-candidature
      decision: { by: adrien, at: 2027-01-11, outcome: accepted, note: Déclaration personnelle datée. }
    - person: durand
      kind: uncertain
      at: 2026-12-20
      source: durand-entretien-2026-12-20
      decision: { by: adrien, at: 2027-01-11, outcome: deferred, note: Candidature conditionnelle. }
  programmes:
    - { candidate: dupont, result: detected, source: dupont-programme-2027, checkedAt: 2027-01-10 }
    - { candidate: martin, result: unchanged, checkedAt: 2027-01-10 }
  arbitratedAt: 2027-01-11
  arbitratedBy: adrien
```

La première revue (date de reprise) initialise `programme` pour tous les déclarés ; `period.from` y
est la date du registre arbitré de 002 (2026-11-08).

## `data/recherche/programmes/<candidat>.yaml`

```yaml
# Relevé du programme (011 FR-006, FR-007). Une entrée par question de la banque cœur et de la banque active.
candidate: dupont
source: dupont-programme-2027
journal: 2027-01-12-dupont-programme
questions:
  - question: economie-smic-hausse
    status: traite
    locator: { kind: page, value: "12" }
    quote: Nous porterons le SMIC à …
  - question: defense-budget-armees-3-pib
    status: non_traite
```

## `data/corpus/positions/<candidat>.yaml` (divergence)

```yaml
- question: economie-smic-hausse
  value: 2
  evidence: programme
  sources: [dupont-programme-2027]
  # … champs 002 …
  divergence:
    previous: { value: 0, evidence: declaration_vote, sources: [dupont-entretien-2026-03] }
    note: Le programme engage une hausse chiffrée, l'entretien de 2026 renvoyait à la négociation.
    signal: sig-2027-01-12-001
  status: draft
```

## `data/corpus/themes.yaml` (thème Exemplarité)

```yaml
- id: exemplarite
  kind: exemplarite
  label: Exemplarité
  description: Parcours judiciaire des candidats et soutiens publics à des personnes condamnées ; jamais pris en compte dans le score.
  order: 18
  status: active
```

## `data/corpus/questions/exemplarite.yaml` (exemple)

```yaml
- id: exemplarite-ineligibilite-probite
  text: Une personne condamnée définitivement pour corruption ou détournement de fonds publics devrait être inéligible à vie.
  principle: l'inéligibilité définitive des personnes condamnées pour atteinte à la probité
  themes: [exemplarite]
  polarity: '+'
  criterion:
    categories: [condamnation_definitive]
    domains: [probite]
  status: active
  # … check-list de neutralité et relecture comme 002 …
```

## `data/corpus/exemplarite/<candidat>.yaml`

```yaml
# Parcours judiciaire de Camille Dupont (011 FR-009 à FR-016). Faits attestés seulement.
- id: dupont-exe-001
  candidate: dupont
  category: procedure_en_cours
  stage: mise_en_examen
  domain: probite
  qualification: détournement de fonds publics
  court: Tribunal judiciaire de Paris, pôle financier
  date: { date: 2026-05-14, precision: day }
  sources:
    - { source: dupont-communique-parquet-2026-05-14, nature: communique_officiel }
  status: reviewed
  author: claude
  authoredAt: 2027-01-12
  reviewer: adrien
  reviewedAt: 2027-01-13
  reviewedHash: sha256:…
  verifiedAt: 2027-01-12
  history:
    - { at: 2027-01-12, change: created, note: Relevé lors du journal 2027-01-12-dupont-exemplarite. }
```

Soutien à une personne condamnée :

```yaml
- id: dupont-exe-002
  candidate: dupont
  category: soutien_condamne
  domain: probite
  qualification: prise illégale d'intérêts
  court: Cour d'appel fictive
  date: { date: 2026-09-02, precision: day }
  support:
    quote: Je garde toute ma confiance à …
    quoteSource: dupont-tweet-2026-09-02
    at: 2026-09-02
    supported:
      name: Personne fictive
      qualification: prise illégale d'intérêts
      court: Cour de cassation
      date: { date: 2025-06-11, precision: day }
      source: personne-fictive-arret-2025-06-11
  sources:
    - { source: dupont-tweet-2026-09-02, nature: presse }
    - { source: personne-fictive-arret-2025-06-11, nature: decision }
  # … relecture, verifiedAt, history …
```

## `.claude/skills/french-political-source-research/` (méthodologie)

Deux rubriques ajoutées : **Relevé de programme** (lecture intégrale, matrice question par question,
citations localisées, divergences signalées) et **Exemplarité** (sources à explorer : décisions
publiées, communiqués des parquets et juridictions, presse nationale ; actes admis et refusés selon
FR-011 et FR-016 ; jamais de rumeur, d'opinion ou d'enquête de presse seule ; journal obligatoire
même vide ; aucune condamnation amnistiée ou réhabilitée).
