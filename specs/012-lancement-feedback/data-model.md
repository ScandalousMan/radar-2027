# Data Model: Lancement public et boucle de feedback

**Feature**: `012-lancement-feedback` | **Date**: 2026-12-13

Aucune entité n'est stockée par le site. Les entités ci-dessous sont soit des **messages**
émis par le navigateur (événement d'usage), soit des **liens** construits côté client
(signalement, micro-feedback), soit des **fichiers versionnés** du dépôt (journal, indicateurs).

## 1. Événement d'usage (`MeasureEvent`) — `src/lib/measure/events.ts`

| Champ | Type | Règle |
|---|---|---|
| `name` | `MeasureStep` (union fermée de 10 littéraux, contracts/measurement-events.md § 1) | obligatoire |
| `mode` | `'court' \| 'complet'` | présent dès que le mode est connu ; absent pour `accueil-vu` et `sujets-valides` |
| `version` | entier ≥ 1 | version du jeu de données du parcours (courante, ou celle du lien partagé) |
| `path` | chaîne | `location.pathname` ; jamais de `?` ni de `#` (assertion dans le constructeur) |
| `screen` | `'360x800' \| '768x1024' \| '1440x900'` | classe déduite de `innerWidth` (R3) |

Validation : `buildPayload(event, config)` produit exactement les clés du contrat ; tout autre
champ est impossible par le type et vérifié par un test de propriétés (fast-check, déjà en
dépendance de développement). Le mode interne (`Mode = 'short' | 'full'`, `src/core/types.ts`)
est traduit en `court` / `complet` à la construction.

Cycle : construit → filtré (`shouldSend`, R4) → envoyé une fois (fire-and-forget) → oublié.
Dédoublonnage des étapes de page par `history.state.radarMeasured: MeasureStep[]` (R7).

## 2. Configuration de site (`SiteConfig`) — `src/lib/site.ts`

| Champ | Valeur |
|---|---|
| `url` | `https://radar-2027-six.vercel.app` (FR-001) |
| `repoUrl` | `https://github.com/ScandalousMan/radar-2027` |
| `contactEmail` | `radar.presidentielle.2027@gmail.com` |
| `measure.websiteId` | `NEXT_PUBLIC_MEASURE_WEBSITE_ID` (build de test e2e) ou constante du site Umami ; vide tant que le compte n'existe pas ⇒ mesure inactive |
| `measure.endpoint` | adresse de collecte confirmée (R1) |
| `measure.hosts` | `NEXT_PUBLIC_MEASURE_HOSTS` (liste séparée par virgules) ou `[new URL(url).hostname]` |

## 3. Signalement (`ReportLink`) — `src/lib/feedback/report.ts`

Entrée de `buildReportUrl` (uniquement des données publiées, jamais du parcours) :

| Champ | Source |
|---|---|
| `questionId`, `statement` | question du jeu publié |
| `candidateId`, `candidateName` | candidat du jeu publié |
| `value` | valeur affichée (−2 à +2), libellé de l'échelle |
| `sources[]` | `{ url, publishedAt }` de la fiche de détail (première source au moins) |
| `version` | version du jeu affiché |

Sortie : `{ github: string, email: string }` (contracts/report-and-feedback.md). Côté GitHub, le
ticket porte ensuite une **étiquette de tri** et une **décision** (rituel, R13) ; le lien vers
la correction est la PR de données qui le ferme.

## 4. Micro-feedback (`Verdict`) — `src/lib/feedback/verdict.ts`

| Champ | Type |
|---|---|
| `verdict` | `'oui' \| 'en-partie' \| 'non'` |
| `mode` | `'court' \| 'complet'` |

Émet `verdict-<verdict>` (§ 1). Lien e-mail facultatif : objet `[radar-2027] Classement :
<verdict> (mode <mode>, v<version>)`, corps vide. États de l'interface : `question` → `merci`
(boutons remplacés par le remerciement et le lien e-mail) ; un seul verdict par affichage.

## 5. Entrée de journal (`JournalEntry`) — `data/corpus/journal.yaml`

```yaml
- version: 6
  date: 2026-12-13
  summary: Retrait de Marine Tondelier ; minimum de couverture k = 8.
  changes:
    - kind: candidat        # candidat | position | question | methode | site
      text: Marine Tondelier retirée (renoncement public).
      reports: []           # numéros de tickets GitHub liés
```

Règles (schéma zod, `pnpm data:validate`) : `version` unique, croissante, et une entrée pour
**chaque** version de `public/data/versions.json` ; `date` = `publishedAt` de cette version ;
`changes` non vide ; `reports` entiers ≥ 1. Ordre d'affichage : version décroissante.

## 6. Indicateur cible (`Indicator`) — `docs/indicateurs.md`

| Indicateur | Définition (événements) | Cible |
|---|---|---|
| Complétion | `questionnaire-termine` ÷ `questionnaire-commence` | ≥ 60 % |
| Partage | `partage` ÷ `resultats-affiches` | ≥ 10 % |
| Confiance perçue (par mode) | (`verdict-oui` + `verdict-en-partie`) ÷ tous `verdict-*` | ≥ 70 % |

Relevé hebdomadaire : une ligne par semaine (semaine ISO, valeurs, volumes, remarque).

## 7. Ligne « Données insuffisantes » (`InsufficientRowView`) — `src/ui/InsufficientList`

Ajout d'un champ `coverage: number` (0 à 1, `candidates[].coverage` du jeu publié), affiché en
pourcentage arrondi à l'entier. Aucun autre changement de modèle.
