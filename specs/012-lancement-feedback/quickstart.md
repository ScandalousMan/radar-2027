# Quickstart: valider le lancement et la boucle de feedback

**Feature**: `012-lancement-feedback` | Guide de vérification, pas d'implémentation.

## Prérequis

- Node 24, pnpm (version du `packageManager`), dépendances installées (`pnpm install`).
- Pour la mesure réelle : compte Umami Cloud **UE** créé par le propriétaire, identifiant de
  site reporté dans `src/lib/site.ts` (research R1).

## 1. Portes locales (CI identique)

```bash
pnpm verify
```

Attendu : lint, types, données (dont la règle « une entrée de journal par version publiée »),
tests unitaires (dont `src/lib/measure` et `src/lib/feedback`), Storybook avec a11y bloquante,
build, e2e `chromium` **et** `mobile`, axe sans violation sérieuse ni critique.

## 2. Mesure sans fuite (US2, SC-003)

```bash
NEXT_PUBLIC_MEASURE_HOSTS=localhost NEXT_PUBLIC_MEASURE_WEBSITE_ID=00000000-0000-0000-0000-000000000000 pnpm build
```

```bash
pnpm exec playwright test e2e/measure.spec.ts
```

Attendu : les trois parcours de l'Independent Test d'US2 produisent la séquence d'événements du
contrat (measurement-events.md § 1) ; chaque corps respecte les invariants § 2 ; un rechargement
des résultats n'émet rien ; un lien partagé émet `resultats-partages-ouverts` ; DNT ou requête
bloquée : aucune requête ou aucune erreur, parcours identique.

## 3. Prêt au lancement (US1, SC-001)

Sur l'adresse publique, dans un navigateur non connecté, bureau puis mobile (375 px) :

```bash
PREVIEW_URL=https://radar-2027-six.vercel.app pnpm exec playwright test --project=preview
```

Attendu : 200 sans redirection, en-têtes du contrat (CSP avec `connect-src` Umami). Puis à la
main : parcours accueil → sujets → court → résultats → partage ; aperçu du lien collé dans une
messagerie (titre, description, image génériques) ; pied de page → mentions légales,
confidentialité, contact ; section « Données insuffisantes » avec taux de couverture.

## 4. Retours (US3, SC-004)

Depuis une fiche candidat des résultats, cliquer « Signaler une erreur » : le formulaire GitHub
s'ouvre avec les 6 champs préremplis (question, énoncé, candidat, valeur, source, version) et
deux champs vides ; l'URL ne contient ni `#`, ni réponse, ni score. Le lien « par e-mail » ouvre
le même contenu. Sous le classement, « Oui » affiche le remerciement et le lien e-mail dont
l'objet porte le verdict, le mode et la version.

## 5. Boucle hebdomadaire (US4)

Suivre `docs/rituel-hebdomadaire.md` avec deux signalements fictifs : étiquetage, renvoi vers la
recherche 008 et la relecture, entrée ajoutée à `data/corpus/journal.yaml`, page `/journal` à
jour après build, ligne de la semaine dans `docs/indicateurs.md`.
