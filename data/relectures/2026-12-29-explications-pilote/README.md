# Explications du pilote : sources et contrôles

- **Date** : 2026-12-29, corrections le 2026-12-30
- **Périmètre** : les 13 questions du pilote de la [spec 018](../../../specs/018-reperes-questions/spec.md) (T018 à T022, T035 à T043)
- **Relectures** : [2026-12-29-explications-pilote.md](../2026-12-29-explications-pilote.md)

Chaque question a son dossier dans ce dossier : documents, faits, citations des deux avis, points ouverts, choix de présentation et doutes.

## Contrôle sur pièces (T022)

- Chaque extrait et chaque valeur des 13 dossiers ont été retrouvés par script dans le document enregistré.
- Le contexte des citations employées pour les avis a été relu à la main.
- Les pages en erreur 403 (Légifrance, economie.gouv.fr, info.gouv.fr, Coordination SUD et une page de l'iFRAP) n'ont pas été contournées. Aucun fait ne s'appuie sur elles.
- Les tableaux de l'OCDE, mis en forme à la main, sont écartés. Le taux de 0,42 % vient du rapport du Sénat.

### Mesures déjà en partie en vigueur

| Question | Ce qui existe déjà | Décision |
|---|---|---|
| `agriculture-pesticides-moitie-2030` | Un plan public vise déjà −50 % en 2030, mais l'objectif n'est pas atteint | adrien, 2026-12-29 : garder la question et l'expliquer |
| `immigration-prestations-duree-residence` | Cinq ans pour le RSA et la prime d'activité, dix ans pour le minimum vieillesse | dit dans l'infographie |
| `fiscalite-supprimer-impots-production` | Un des impôts, la CVAE, doit disparaître en 2030 | dit dans la situation |
| `travail-duree-travail-accord-entreprise` | Un accord peut prévoir plus de 35 heures, avec une majoration | dit dans la situation |

### Domaines institutionnels ajoutés

`rte-france.com`, `oecd.org`, `cerema.fr`, `ars.sante.fr`, `securite-sociale.fr` et `cae-eco.fr`, dans `data/corpus/governance.yaml`.

## Faits écartés

- « 21 000 hectares stables » (Fondation pour la nature et l'homme) : contredit par la série du Cerema.
- « 3,57 % du PIB » d'impôts de production (METI) : donné par un défenseur, il reste une citation et ne devient pas un fait.
- « 19 % de la valeur ajoutée » dans l'industrie (rapport du Sénat) : la DGFiP donne 4 % pour 2024, et le rapport ne précise pas son année.
- Moyenne des pays donateurs (0,26 % ou 0,27 % selon le document) : non donnée.
- Part du nucléaire attendue en 2035 (environ 50 % selon une association) : aucun document officiel lu ne la confirme.
- Réserve sur la comparaison européenne des dépenses publiques : aucun document lu ne la prouve.
- Deux documents qui nomment une candidate.

## À revérifier avant la publication

- **Prestations** : la décision n° 2026-918 DC du Conseil constitutionnel sur la loi de financement de la Sécurité sociale pour 2027 (un an d'attente, article 64). Elle n'était pas en ligne le 2026-12-30.
- **Allègements de cotisations** : les règles de 2027, dans la même loi.
- **Impôts de production** : la date de 2030 pour la CVAE, dans la loi de finances pour 2027, elle aussi soumise au Conseil constitutionnel.
- **Artificialisation** : l'issue de la proposition de loi n° 3332.

## Reformulations (T039)

**`democratie-referendum-tous-sujets`** : 16 candidats ont une position.

- Douze reprennent une position de l'ancienne question. Chacune figure dans la [relecture du 28 décembre](../2026-12-28-referendum-tous-sujets.md). Fabien Roussel et Gabriel Attal y sont inconnus, et n'ont pas de position dans le corpus.
- Quatre (Mira Marković, Natacha Polony, Olivier Becht et Clara Egger) ont été relevées directement sur le nouvel énoncé et relues avec la [spec 019](../2026-12-28-candidats-declares.md). Rien n'y vient de l'ancienne question.

Dans l'explication, « d'accord » veut dire élargir le référendum. Aucun texte ne vient de l'ancienne question.

**`numerique-logiciels-libres-administration`** : l'explication dit que l'énoncé ne précise pas lequel des deux critères passe en premier, ni les exceptions. Elle n'ajoute aucune condition.

**`travail-duree-travail-accord-entreprise`** : l'explication dit que la durée à ne pas dépasser et la règle sans accord restent ouvertes. Elle n'ajoute aucune condition.

## Images et objets (T040, T041)

Trois infographies : nucléaire (`flux`), allègements de cotisations (`mecanisme`), prestations (`parcours` et `avant-apres`). Les dix autres questions ont une ou deux phrases. Les objets existants suffisent : T041 est sans objet.

Rendu regardé avec les vraies données à 320 px en thème clair pour les trois, et à 640 px en thème sombre avant l'ajout de la seconde scène des prestations.

## Glossaire (T042)

Sept termes validés par adrien le 2026-12-29, tels quels : pesticides de synthèse, dépense publique, durée légale du travail, accord d'entreprise, logiciel libre, hébergement de données, zone bien dotée.

« Primauté du droit européen » n'est pas ajouté, sur décision d'adrien : le terme ne figure dans aucun énoncé et ne serait jamais surligné.

## Sortie de `data:validate` (T043, T050)

Avec les documents enregistrés, **avant** l'aperçu : 0 erreur. Tous les extraits, valeurs et calculs des 13 explications sont retrouvés. Les avertissements `EXPL` signalent surtout des domaines cités pour la première fois.

**Après** `pnpm data:explanations --preview` :

```text
✗ EXPL explanations.json : explanations.json ne suit pas le corpus : relancer pnpm data:explanations
Corpus non conforme : 1 violation(s).
  EXPL : 1
Avertissements : 109 (SUBJECT 24, CACHE-MISSING 2, RECH-EVIDENCE 28, EXPL 55).
Rapport : data/reports/validation.md (2.37 s).
```

La seule erreur dit que le fichier publié contient des explications qui ne sont pas encore `reviewed`. Deux contrôles montrent qu'il ne manque que la relecture extérieure :

- `pnpm data:explanations --check --preview`, qui tolère cette seule relecture : le fichier suit le corpus ;
- sur une copie du corpus où les 13 statuts passent à `reviewed`, les seules erreurs sont 13 fois « relecture manquante : exterieure ».

## Taille du fichier publié

`public/data/explanations.json` pèse 61 374 octets, pour un budget de 61 440. Six titres ou éditeurs de documents ont été raccourcis pour y tenir. Le budget est donc presque épuisé par le pilote : toute autre explication demandera de le revoir.

## Tests

`pnpm lint`, `pnpm typecheck`, `pnpm check:wording` et `pnpm data:glossary --check` passent. Dans `pnpm test`, « le corpus du dépôt est conforme » échoue pour la même raison que `data:validate`, donc jusqu'à la relecture extérieure.
