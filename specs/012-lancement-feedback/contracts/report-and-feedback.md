# Contract: signalement d'erreur et micro-feedback

**Feature**: `012-lancement-feedback` | FR-012 à FR-015, SC-004, R10.

## 1. Formulaire GitHub `.github/ISSUE_TEMPLATE/signalement-position.yml`

`name: Signaler une erreur de position`, `title: "[Signalement] "`, `labels: [signalement,
a-trier]`. Champs (identifiants stables, préremplissables par la requête) :

| id | type | requis | prérempli |
|---|---|---|---|
| `question` | input | oui | identifiant de la question |
| `enonce` | textarea | oui | énoncé |
| `candidat` | input | oui | nom (identifiant) |
| `valeur` | input | oui | libellé de la valeur affichée et nombre (ex. « Plutôt d'accord (+1) ») |
| `source` | textarea | oui | URL et date de chaque source affichée, une par ligne |
| `version` | input | oui | version du jeu de données |
| `correction` | textarea | oui | vide |
| `source-appui` | input | oui | vide |

Plus `.github/ISSUE_TEMPLATE/config.yml` : `blank_issues_enabled: true`, lien de contact
`mailto:` (signalement sans compte GitHub).

## 2. Lien GitHub

```text
{repoUrl}/issues/new?template=signalement-position.yml
  &title=[Signalement] {candidateName} — {questionId}
  &question={questionId}&enonce={statement}&candidat={candidateName} ({candidateId})
  &valeur={valueLabel} ({value})&source={url — date}\n…&version={version}
```

Toutes les valeurs passent par `encodeURIComponent`. Longueur totale < 8 000 caractères
(sources tronquées aux 3 premières au-delà, testé).

## 3. Lien e-mail de secours

`mailto:{contactEmail}?subject=[Signalement] {candidateName} — {questionId}&body=` + même
contenu en texte, puis « Correction proposée : » et « Source à l'appui : » vides.

## 4. Interdits (testés)

`buildReportUrl` ne reçoit que des données publiées ; le lien produit ne contient jamais :
le fragment de résultats, une réponse du visiteur, ses sujets, un score, un rang. Le test
construit un lien depuis la fiche d'un résultat dont l'état est connu et vérifie l'absence de
chacune de ces valeurs.

## 5. Micro-feedback (`FairnessPrompt`, `src/ui`)

- Placement : page de résultats, après le classement et la liste « Données insuffisantes »,
  avant le partage.
- Question : « Le classement vous semble-t-il juste ? » ; trois boutons Oui / En partie / Non
  (groupe nommé, cibles ≥ 44 px).
- Après clic : boutons remplacés par « Merci » (zone `aria-live="polite"`) et un lien facultatif
  « Ajouter un commentaire par e-mail » :
  `mailto:{contactEmail}?subject=[radar-2027] Classement : {Oui|En partie|Non} (mode {court|complet}, v{version})`
  sans corps. Le site ne transmet ni ne stocke de texte.
- Props : `onVerdict(verdict)`, `mailtoHref(verdict)` ; aucun appel réseau dans le composant.
- Stories : question, merci (chaque verdict), sombre.

## 6. Traitement (FR-015)

Aucun signalement ni verdict ne modifie une donnée : une correction passe par la recherche
(008), une source vérifiée, la relecture et une PR de données (Principe I). Le volume de
signalements n'est jamais une preuve (cas limite « campagne orientée »).
