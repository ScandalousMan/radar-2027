# Contract: événements de mesure d'usage

**Feature**: `012-lancement-feedback` | Principe II (1.1.1), FR-006 à FR-010, SC-003, R1 à R8.

## 1. Catalogue fermé des noms

| Nom | Mode | Émis quand | Dédoublonnage |
|---|---|---|---|
| `accueil-vu` | — | page d'accueil montée | `history.state` |
| `sujets-valides` | — | choix des sujets validé (passage à l'écran du mode) | aucun (action) |
| `questionnaire-commence` | oui | action `start` du questionnaire | aucun (action) |
| `questionnaire-termine` | oui | page de fin atteinte après la dernière réponse | `history.state` |
| `resultats-affiches` | oui | classement rendu, relais de fin présent (R6) | `history.state` |
| `resultats-partages-ouverts` | oui | classement rendu, sans relais | `history.state` |
| `partage` | oui | copie réussie (`copied`) ou partage natif `shared` | aucun (action) |
| `verdict-oui` | oui | micro-feedback « Oui » | un par affichage |
| `verdict-en-partie` | oui | micro-feedback « En partie » | un par affichage |
| `verdict-non` | oui | micro-feedback « Non » | un par affichage |

Ajouter un nom exige un amendement de spec (et de constitution s'il ajoute un champ).

## 2. Requête

```http
POST {measure.endpoint}          # ex. https://gateway.umami.is/api/send (R1)
Content-Type: application/json
(credentials: omit, referrerPolicy: no-referrer, keepalive: true)

{
  "type": "event",
  "payload": {
    "website": "<measure.websiteId>",
    "hostname": "radar-2027-six.vercel.app",
    "url": "/resultats",
    "screen": "360x800",
    "name": "resultats-affiches",
    "data": { "mode": "court", "version": 6 }
  }
}
```

**Page vue** (ajout du 2026-12-22, décision d'adrien) : les étapes qui sont l'affichage d'une page
(`accueil-vu`, `questionnaire-termine`, `resultats-affiches`, `resultats-partages-ouverts`) sont
précédées d'un second envoi, au même dédoublonnage, **sans `name` ni `data`** : `website`,
`hostname`, `url`, `screen` seulement. La vue d'ensemble d'Umami (visiteurs, visites, pays,
appareils) ne retient que les visites contenant au moins une page vue : sans elle, tout y reste à
zéro. Aucun champ nouveau, donc aucun amendement du Principe II.

Invariants (vérifiés par tests unitaires de propriétés **et** par l'e2e SC-003) :

1. Clés de `payload` ⊆ `{website, hostname, url, screen, name, data}` ; clés de `data` ⊆
   `{mode, version}`.
2. `url` ne contient ni `?` ni `#` ; elle commence par `/`.
3. Aucune valeur ne contient un fragment encodé, une réponse, un identifiant de sujet, de
   question ou de candidat, un score ou un rang (l'e2e compare chaque corps aux valeurs du
   parcours en cours).
4. Aucun en-tête `Cookie` ; aucune écriture dans `localStorage`, `sessionStorage`, IndexedDB ni
   cookie par le module de mesure (espion dans le test unitaire).
5. Aucune requête si `shouldSend` est faux (DNT, GPC, hôte hors liste, identifiant vide).

## 3. Comportement en cas d'échec

Promesse jamais attendue par l'appelant, erreur avalée, aucun nouvel essai, aucune trace
console, rendu inchangé. L'e2e « mesure bloquée » (route qui avorte la requête) parcourt le
tunnel complet sans erreur console.

## 4. API du module

```ts
// src/lib/measure/index.ts
export type MeasureStep = 'accueil-vu' | 'sujets-valides' | … ;        // § 1
export function track(step: MeasureStep, context: { mode?: Mode; version: number }): void;
export function trackOncePerEntry(step: MeasureStep, context: …): void; // history.state (R7)
export function buildPayload(…): UmamiSendBody;                         // pur, testé
export function shouldSend(env: { hostname; doNotTrack; gpc; config }): boolean; // pur
```

## 5. Lecture (FR-009)

Tableau Umami du site : rapport « Funnel » sur les étapes `accueil-vu` → `sujets-valides` →
`questionnaire-commence` → `questionnaire-termine` → `resultats-affiches` → `partage`, filtrable
par propriété `mode` ; rapport « Events » pour `resultats-partages-ouverts` et `verdict-*`.
Procédure de lecture dans `docs/indicateurs.md`.
