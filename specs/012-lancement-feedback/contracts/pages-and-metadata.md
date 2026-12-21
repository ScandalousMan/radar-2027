# Contract: pages, pied de page, métadonnées et en-têtes

**Feature**: `012-lancement-feedback` | FR-001 à FR-005, FR-017, R8, R11, R12, R14.

## 1. Nouvelles routes (export statique)

| Route | Contenu | Source |
|---|---|---|
| `/mentions-legales` | éditeur (Adrien Guémy, particulier, sans activité commerciale), directeur de la publication, hébergeur (Vercel Inc., adresse), contact | messages i18n `legal.*` |
| `/confidentialite` | mesuré (catalogue § 1 de measurement-events.md, champs), jamais mesuré (réponses, sujets, scores, rangs, fragment), service et région (Umami Cloud UE), durée (6 mois), absence de cookie, opposition (DNT, GPC, bloqueur), signalements publics sur GitHub, e-mails (traitement, masquage, pas de publication), droits et contact | messages i18n `privacy.*` |
| `/journal` | entrées de `data/corpus/journal.yaml`, version décroissante : version, date, résumé, changements, liens `#n` vers les tickets | lecture au build |

Toutes ces pages : titre `h1`, métadonnées `title`/`description`, rendu dans `PageShell`.

## 2. Pied de page (`PageShell`)

Ordre : Méthodologie · Journal des changements · Mentions légales · Confidentialité · Contact
(`mailto:`). Le lien `/a-propos` (page inexistante) est retiré. Liens enveloppés sur mobile,
cibles ≥ 44 px de haut (règle `min-h-touch`).

## 3. Métadonnées et aperçu (FR-003)

- `metadataBase: new URL(site.url)` dans `src/app/layout.tsx`.
- `src/app/opengraph-image.png` et `src/app/twitter-image.png` (1200 × 630), `alt` générique.
- Accueil : `openGraph { title, description, type: 'website', url: '/' }`,
  `twitter { card: 'summary_large_image' }`.
- Résultats : métadonnées existantes + même image ; jamais de donnée de parcours (HTML statique).
- Vérification : test e2e qui lit `meta[property="og:image"]`, `og:title`, `og:description`
  sur `/` et `/resultats`, et `GET` de l'image (200, `image/png`).

## 4. « Données insuffisantes » (FR-004)

Chaque ligne affiche « Couverture : NN % des questions » (valeur `candidates[].coverage`).
Texte d'introduction : la cause est le nombre de positions publiques sourcées, pas un jugement ;
la règle est la même pour tous (lien vers la méthodologie).

## 5. En-têtes (`vercel.json`)

`connect-src 'self' https://gateway.umami.is` (adresse confirmée R1). Le reste de la CSP et des
en-têtes est inchangé. `e2e/headers.spec.ts` attend la nouvelle valeur.

## 6. Profils de test (FR-002)

- Playwright : projets `chromium` (inchangé) et `mobile` (375 × 812, `isMobile`, `hasTouch`,
  `grep: /@parcours/`).
- `e2e/a11y.spec.ts` (`@parcours`) : axe sur les 9 pages (contrat § 1 + accueil, sujets,
  questionnaire, fin, résultats, méthodologie), échec sur `serious` ou `critical`, thèmes clair
  et sombre.
- `e2e/measure.spec.ts` : SC-003 (§ 2 de measurement-events.md), rechargement non compté deux
  fois, lien partagé compté à part, mesure bloquée sans effet, DNT sans requête.
- `e2e/launch.spec.ts` (`@parcours`) : pied de page, mentions, confidentialité, journal, aperçu.
- Build e2e en CI : `NEXT_PUBLIC_MEASURE_HOSTS=localhost` et identifiant de site factice
  injecté au build de test ; toute requête vers l'adresse de collecte est interceptée
  (`page.route`) et n'atteint jamais Umami.
