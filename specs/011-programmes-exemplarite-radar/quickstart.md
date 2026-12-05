# Quickstart — validation de 011

Scénarios exécutables qui prouvent chaque incrément. Détails : [data-model.md](data-model.md),
[contracts/](contracts/).

## Prérequis

- PR #42 (010) et #43 (Villepin) fusionnées ; branche rebasée sur `main` (research R1).
- Node 24, pnpm 12 ; `pnpm install`.
- Vitest sans entrée standard (quirk connu) : `pnpm test </dev/null`.

```bash
pnpm lint && pnpm typecheck && pnpm data:validate && pnpm test </dev/null
```

## Incrément 1 — périmètre et programmes (US1, US2)

1. Revue de périmètre :

   ```bash
   pnpm data:perimetre propose --date 2027-01-10
   pnpm data:perimetre report
   ```

   Attendu : une revue non arbitrée ajoutée en fin de `data/corpus/revues-perimetre.yaml`, une ligne
   `programmes` par déclaré ; `report` signale la revue à arbitrer. Un second `propose` échoue.
2. Après instruction (journal 008) et arbitrage : `pnpm data:validate` passe (`PERIM`, `PROG`).
3. Fixtures de violation : `pnpm test </dev/null scripts/data/lib/rules/PERIM scripts/data/lib/rules/PROG`
   — chaque fixture produit exactement la violation attendue.
4. Fraîcheur : publication à blanc avec une date de publication > 30 jours après la dernière revue
   arbitrée → refus `PERIM-FRESH` ; ≤ 30 jours → acceptée.
5. Priorité du programme : sur la fixture d'un candidat au programme publié dont une question
   `traite` n'a qu'une position `declaration_vote`, `data:publish` refuse (`PROG-PRIORITY`) ; une
   position `programme` divergente porte `divergence` et un signalement `open`.
6. Interface : `pnpm build && pnpm start:static`, ouvrir une fiche candidat. Attendu : « programme
   publié le … » avec lien, ou « programme non publié (vérifié le …) » ; répartition par niveau de
   preuve égale aux comptes `p`/`l`/`d` de `main.json` ; Méthodologie : date de la dernière revue,
   retirés seulement là (US1 1).

## Incrément 2 — radar (US4)

1. `pnpm test </dev/null src/ui/RadarChart src/lib/results` : valeurs tracées = valeurs du tableau ;
   axe `null` non tracé ; repli en barres sous 3 axes.
2. `pnpm storybook:build` : stories `RadarChart` sans violation a11y critique, clair et sombre.
3. `pnpm e2e -g radar` : fiche → radar d'un candidat ; comparaison de 4 candidats superposés ;
   5e refusé avec annonce ; à 320 px, aucun défilement horizontal ; résumé textuel lu par
   l'arbre d'accessibilité.
4. Lien de partage d'avant 011 : même résultat, octet pour octet (aucun changement de score ni de
   lien, FR-021).
5. SC-005 : test utilisateur mené par le propriétaire (5 personnes, 4 réussites attendues), consigné
   dans `data/relectures/`.

## Incrément 3 — Exemplarité (US3)

1. Cœur : `pnpm test </dev/null src/core/selection src/core/codec src/core/score src/core/exemplarity`.
   Attendu : propriétés des règles 4, bijection avec bloc, score indépendant du bloc, rejeu v1 à v5
   identique, `exemplarityReport` sans champ agrégé et en ordre alphabétique.
2. Règles : fixtures `EXEM-SCHEMA`, `EXEM-STAGE`, `EXEM-ACT`, `EXEM-QUESTION`. Cas obligatoires
   d'`EXEM-ACT` (US3 4) : enquête rapportée par une seule source de presse sans communiqué → refus ;
   enquête avec communiqué du parquet → accepté ; deux articles du même groupe de presse → refus.
3. Publication sur fixtures fictives (`data/fixtures/`) : éléments `outcome` absents du bloc ;
   `EXEM-JOURNAL` refuse un déclaré sans journal ; `EXEM-LEGAL` refuse la première publication sans
   relecture juridique consignée.
4. `pnpm e2e -g exemplarite` :
   - mode court : 25 questions, écran facultatif, « Voir mes résultats » → rubrique avec faits seuls
     et bouton « Répondre » ; le lien encode le bloc en `unanswered` ;
   - mode complet : bloc répondu → « Vous avez jugé … » et correspondances par candidat ;
   - procédure en cours affichée avec « Présumé innocent » ; candidat sans fait : « Aucun fait
     judiciaire relevé à la date du … » ;
   - ouvrir le lien partagé dans un nouvel onglet : même rubrique, même classement politique.
5. Porte R16 : `data/relectures/<date>-exemplarite-juridique.md` présent avant toute PR de données
   réelles d'Exemplarité ; campagne ensuite (un journal par déclaré, éléments `draft` relus par
   `data:review`).

## Vérification complète

```bash
pnpm verify
```
