# Compte rendu — 2026-12-21-votes-lot-b-nda-melenchon-le-pen

Mode : COMPARISON · Auteur : claude · Dates : 2026-12-21 → 2026-12-21 · État : completed

## 1. Périmètre de recherche

[Fait vérifié] Spec 014, lot B, mission C : 39 couples candidat et question (Dupont-Aignan 16, Mélenchon 16, Le Pen 7), Exemplarité exclue. Votes nominatifs d'abord (archives en cache, `fetch` non relancé), puis sources primaires. Les mêmes catégories ont été explorées pour les trois, hors écarts de `categoriesNotExplored`.

Bilan par question :

| Personnalité | Question | Résultat |
|---|---|---|
| nicolas-dupont-aignan | `agriculture-pesticides-moitie-2030` | Absence. data:votes : pesticid, phytopharma, néonicotinoïde, Duplomb, alimentation saine |
| nicolas-dupont-aignan | `agriculture-retenues-eau-irrigation` | Absence. data:votes : retenue, stockage de l’eau, irrigation |
| nicolas-dupont-aignan | `economie-reduire-nombre-fonctionnaires` | Absence (economie-001 ambiguë). data:votes : fonctionnaire, fonction publique |
| nicolas-dupont-aignan | `education-postes-baisse-demographique` | Absence. data:votes : postes d’enseignant, enseignant |
| nicolas-dupont-aignan | `environnement-taxe-carbone-importations` | Preuves antérieures contraires : environnement-001 (soutien, 2018), environnement-002 (opposition partielle, 2026) ; aucune valeur à arrêter sans arbitrage. data:votes : carbone, MACF, aux frontières |
| nicolas-dupont-aignan | `fiscalite-reduire-allegements-cotisations` | Preuve antérieure fiscalite-003 (opposition nuancée), suggérée -1. data:votes : allègement, cotisations |
| nicolas-dupont-aignan | `immigration-titre-sejour-longue-duree` | Absence. data:votes : titre de séjour, immigration, asile |
| nicolas-dupont-aignan | `international-aide-developpement-0-7` | Absence. data:votes : aide publique au développement, développement solidaire |
| nicolas-dupont-aignan | `justice-comparution-immediate-mineurs` | Absence. data:votes : comparution immédiate, mineurs, délinquant |
| nicolas-dupont-aignan | `numerique-assouplir-regles-ia` | Absence (numerique-001 ambiguë). data:votes : intelligence artificielle, numérique |
| nicolas-dupont-aignan | `sante-centres-sante-publics` | Absence. data:votes : santé, soins, médecin |
| nicolas-dupont-aignan | `sante-hausse-franchises-medicales` | `sante-003`, -1. data:votes : franchise |
| nicolas-dupont-aignan | `sante-regulation-installation-medecins` | Absence (preuves antérieures non conclusives). data:votes : médecin, installation, désert |
| nicolas-dupont-aignan | `transport-subventionner-fret-ferroviaire` | Preuve antérieure transport-001 (soutien nuancé, 2018), suggérée +1. data:votes : ferroviaire, fret, mobilités |
| nicolas-dupont-aignan | `travail-durcir-indemnisation-chomage` | `travail-002`, `travail-003`, -2 (historique). data:votes : chômage, marché du travail, plein emploi |
| nicolas-dupont-aignan | `travail-duree-travail-accord-entreprise` | Absence. data:votes : travail, emploi |
| jean-luc-melenchon | `defense-armes-ukraine` | Absence de propos personnel nouveau. data:votes : Ukraine (0) |
| jean-luc-melenchon | `defense-reduire-budget-armees` | Absence (defense-001 ambiguë). data:votes : programmation militaire, défense |
| jean-luc-melenchon | `defense-renoncer-modernisation-dissuasion` | `defense-010`, -1 (avec defense-007 et 008). data:votes : dissuasion, nucléaire |
| jean-luc-melenchon | `energie-supprimer-aides-solaire-eolien` | Absence. data:votes : éolien, solaire, renouvelable |
| jean-luc-melenchon | `fiscalite-baisse-impot-societes` | Preuve antérieure fiscalite-001 (opposition nuancée), suggérée -1 ; scrutin 2029 : abstention, inutilisable. data:votes : impôt sur les sociétés |
| jean-luc-melenchon | `immigration-amende-sejour-irregulier` | Absence (immigration-002 et 003 ambiguës). data:votes : séjour irrégulier |
| jean-luc-melenchon | `immigration-asile-examen-hors-europe-v2` | Preuve antérieure immigration-004 (opposition nuancée). data:votes : asile |
| jean-luc-melenchon | `immigration-condamnes-perte-titre-sejour` | `immigration-009`, -1 (vote seul). data:votes : immigration |
| jean-luc-melenchon | `immigration-prestations-duree-residence` | Absence. data:votes : immigration, prestations |
| jean-luc-melenchon | `immigration-regroupement-familial-ressources` | Preuves antérieures immigration-001 et 008 (opposition nuancée), suggérée -1. data:votes : regroupement |
| jean-luc-melenchon | `institutions-supprimer-senat` | `institutions-003`, +2. data:votes : Sénat, constitutionnelle |
| jean-luc-melenchon | `justice-arret-construction-prisons` | `justice-005`, +1. data:votes : prison, pénitentiaire, justice |
| jean-luc-melenchon | `justice-peines-minimales-recidive` | Absence de position personnelle (justice-004 : groupe). data:votes : récidive, peine |
| jean-luc-melenchon | `justice-sanction-financiere-parents` | Absence. data:votes : parents, délinquant |
| jean-luc-melenchon | `securite-pouvoirs-polices-municipales` | `securite-003`, -2. data:votes : police municipale, sécurité globale |
| jean-luc-melenchon | `societe-signes-religieux-universite` | `societe-005`, `societe-006`, -1 (votes seuls). data:votes : principes de la République, religieux |
| marine-le-pen | `economie-reduire-nombre-fonctionnaires` | Absence de preuve tranchante : contradiction entre economie-001, 003 et 006. data:votes : fonction publique, fonctionnaire |
| marine-le-pen | `numerique-assouplir-regles-ia` | `numerique-002`, paraphrase (+1 à confirmer). data:votes : intelligence artificielle, numérique |
| marine-le-pen | `sante-centres-sante-publics` | Absence (sante-005 ambiguë). data:votes : centres de santé, accès aux soins, désert |
| marine-le-pen | `sante-hausse-franchises-medicales` | `sante-006`, -1 (vote) ; `sante-001` (groupe). data:votes : franchise, article 18 PLFSS 2026 |
| marine-le-pen | `sante-regulation-installation-medecins` | `sante-007`, +1, contredit par le groupe. data:votes : installation, médecin |
| marine-le-pen | `securite-reconnaissance-faciale-police` | `securite-003`, paraphrase (+1 à confirmer). data:votes : reconnaissance faciale, jeux Olympiques, sécurité globale |
| marine-le-pen | `transport-subventionner-fret-ferroviaire` | `transport-003`, +1 (objectif, pas la subvention). data:votes : ferroviaire, fret, SNCF |

## 2. Personnalités et thèmes couverts

Nicolas Dupont-Aignan, Jean-Luc Mélenchon, Marine Le Pen ; thèmes listés dans le journal.

## 3. Sources consultées

[Fait vérifié] Pages de scrutins et amendements de l'Assemblée (JSON open data et PDF), site de Debout la France, Ambition Santé (FHF), Clubic, presse (voir `sourcesConsulted`). Inaccessibles : questionnaire TDIE 2022 (404), intelligence-artificielle.com (403).

## 4. Citations et preuves ajoutées

- [Fait vérifié] `jean-luc-melenchon-defense-010` (defense-renoncer-modernisation-dissuasion, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; n° 27 à l’article 2 (rapport annexé, alinéa 37), PDF p. 1 ; https://www.assemblee-nationale.fr/dyn/15/amendements/0765/AN/27.pdf
  [Citation] « se fondera sur la posture permanente d'une composante océanique, modernisée et renouvelée »
- [Fait vérifié] `jean-luc-melenchon-institutions-003` (institutions-supprimer-senat, EXPLICIT_SUPPORT, VERIFIED_QUOTE) ; n° 1272 à l’article 5, exposé sommaire ; https://www.assemblee-nationale.fr/dyn/15/amendements/0911/AN/1272.pdf
  [Citation] « Nous considérons cette institution comme inutile et illégitime, eu égard à son mode de désignation, de fonctionnement, son rôle législatif et sa justification institutionnelle. »
- [Fait vérifié] `jean-luc-melenchon-justice-005` (justice-arret-construction-prisons, QUALIFIED_SUPPORT, VERIFIED_QUOTE) ; n° 279 après l’article 50 bis, exposé sommaire, PDF p. 3 ; https://www.assemblee-nationale.fr/dyn/15/amendements/1396/AN/279.pdf
  [Citation] « Notre Groupe parlementaire conteste la pertinence d'un fort accroissement du parc carcéral comme moyen de lutte contre la surpopulation carcérale. »
- [Fait vérifié] `jean-luc-melenchon-securite-003` (securite-pouvoirs-polices-municipales, EXPLICIT_OPPOSITION, VERIFIED_QUOTE) ; n° 737 de suppression de l’article 1er, exposé sommaire ; https://www.assemblee-nationale.fr/dyn/15/amendements/3527/AN/737.pdf
  [Citation] « Nous avons besoin d'une police Républicaine, pas de l'extension des polices municipales et des pouvoirs de leurs policiers, ni d'une extension de la sécurité privée, encouragée par cette proposition de loi. »
- [Fait vérifié] `jean-luc-melenchon-immigration-009` (immigration-condamnes-perte-titre-sejour, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; groupe La France insoumise, Contre : 6 ; https://questions.assemblee-nationale.fr/dyn/15/scrutins/478
  [Citation] « La France insoumise (17 membres) Contre : 6 M. Ugo Bernalicis Mme Caroline Fiat M. Jean-Luc Mélenchon »
- [Fait vérifié] `jean-luc-melenchon-societe-005` (societe-signes-religieux-universite, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; groupe La France insoumise, Contre : 6 ; https://questions.assemblee-nationale.fr/dyn/15/scrutins/3351
  [Citation] « La France insoumise (17 membres) Contre : 6 M. Éric Coquerel M. Alexis Corbière M. Jean-Luc Mélenchon »
- [Fait vérifié] `jean-luc-melenchon-societe-006` (societe-signes-religieux-universite, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; groupe La France insoumise, Contre : 6 ; https://questions.assemblee-nationale.fr/dyn/15/scrutins/3352
  [Citation] « La France insoumise (17 membres) Contre : 6 M. Éric Coquerel M. Alexis Corbière M. Jean-Luc Mélenchon »
- [Fait vérifié] `nicolas-dupont-aignan-travail-002` (travail-durcir-indemnisation-chomage, EXPLICIT_OPPOSITION, VERIFIED_QUOTE) ; communiqué signé avec G. Rambaud ; https://www.debout-la-france.fr/actualite/reforme-de-lassurance-chomage-le-gouvernement-punit-tous-les-chomeurs-plutot-que-de-lutter/
  [Citation] « Ce n'est pas en durcissant injustement les critères d'accès aux droits du chômage ni en baissant les indemnités des chômeurs par une révision des modalités de calcul ou encore en instaurant une dégressivité pour les cadres, que les demandeurs d'emploi de bonne foi retrouveront un travail ! »
- [Fait vérifié] `nicolas-dupont-aignan-travail-003` (travail-durcir-indemnisation-chomage, EXPLICIT_OPPOSITION, VERIFIED_QUOTE) ; communiqué signé N. Dupont-Aignan ; https://www.debout-la-france.fr/actualite/reforme-de-lassurance-chomage-provocation-ou-inconscience/
  [Citation] « Cette annonce est provocatrice, à contre-sens de la situation économique et sociale de notre pays. »
- [Fait vérifié] `nicolas-dupont-aignan-sante-003` (sante-hausse-franchises-medicales, EXPLICIT_OPPOSITION, VERIFIED_QUOTE) ; intervention sur la motion de censure, fin du discours ; https://www.debout-la-france.fr/actualite/pourquoi-je-vote-la-motion-de-censure-%c2%b7-assemblee-nationale-05-02-24/
  [Citation] « Ne pas voter la censure reviendrait concrètement à faire souffrir davantage les Français et à faire perdre encore plus du temps à la France. Doublement des franchises médicales, explosion des tarifs de l »
- [Fait vérifié] `nicolas-dupont-aignan-societe-002` (societe-uniforme-ecole-publique, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; groupe « Députés non inscrits (5) », Pour : 1 ; https://questions.assemblee-nationale.fr/dyn/16/scrutins/830
  [Citation] « Députés non inscrits (5) Pour : 1 M. Nicolas Dupont-Aignan »
- [Fait vérifié] `marine-le-pen-sante-006` (sante-hausse-franchises-medicales, QUALIFIED_OPPOSITION, VERIFIED_QUOTE) ; groupe Rassemblement National, Pour : 72 ; https://questions.assemblee-nationale.fr/dyn/17/scrutins/3598
  [Citation] « Rassemblement National (123 membres) Pour : 72 M. Maxime Amblard Mme Anchya Bamana M. José Beaurain M. Christophe Bentz M. Guillaume Bigot M. Emmanuel Blairy M. Jorys Bovet M. Jérôme Buisson M. Eddy Casterman Mme Caroline Colombier Mme Nathalie Da Conceicao Carvalho M. Marc de Fleurian M. Hervé de Lépinau Mme Sandra Delannoy M. Jocelyn Dessigny Mme Edwige Diaz Mme Sandrine Dogor-Such M. Nicolas Dragon M. Gaëtan Dussausaye M. Aurélien Dutremble M. Guillaume Florquin M. Thierry Frappé M. Jonathan Gery M. Yoann Gillet M. Christian Girard M. Antoine Golliot Mme Florence Goulet Mme Monique Griseti M. Julien Guibert M. Michel Guiniot Mme Marine Hamelet M. Timothée Houssin M. Sébastien Humbert M. Pascal Jenft Mme Florence Joubert Mme Hélène Laporte M. Robert Le Bourgeois Mme Marine Le Pen »
- [Fait vérifié] `marine-le-pen-sante-007` (sante-regulation-installation-medecins, EXPLICIT_SUPPORT, VERIFIED_QUOTE) ; réponse à la première question, « Régulation à l’installation » ; https://www.ambitionsante2027.com/questions-aux-candidats/marine-le-pen
  [Citation] « Régulation à l'installation : engagement des futurs praticiens à exercer pendant une certaine durée dans les zones déficitaires, implantation limitée dans les zones surdotées pour les médecins conventionnés. »
- [Fait vérifié] `marine-le-pen-transport-003` (transport-subventionner-fret-ferroviaire, QUALIFIED_SUPPORT, VERIFIED_QUOTE) ; n° 227 à l’article premier, exposé sommaire ; https://www.assemblee-nationale.fr/dyn/16/amendements/1290/AN/227.pdf
  [Citation] « Cet amendement vise à ajouter un objectif sur le fret ferroviaire. Le fret ferroviaire a vocation à avoir une place encore plus grande à l'avenir, en vue de désengorger les grands axes routiers et décarboner le transport de marchandises. »
- [Fait vérifié] `marine-le-pen-numerique-002` (numerique-assouplir-regles-ia, QUALIFIED_SUPPORT, PARAPHRASE) ; résumé du débat, paragraphe sur les règles européennes ; https://www.clubic.com/actualite-642916-quelle-ia-souveraine-veulent-les-candidats-a-la-presidentielle.html
  [Paraphrase] « Selon Clubic, Bruno Retailleau, soutenu par Marine Le Pen, veut « simplifier » les règles européennes du numérique, de l’AI Act au RGPD. »
- [Fait vérifié] `marine-le-pen-securite-003` (securite-reconnaissance-faciale-police, QUALIFIED_SUPPORT, PARAPHRASE) ; résumé du débat, paragraphe sur la reconnaissance faciale ; https://www.clubic.com/actualite-642916-quelle-ia-souveraine-veulent-les-candidats-a-la-presidentielle.html
  [Paraphrase] « Selon Clubic, Bruno Retailleau et Marine Le Pen se sont retrouvés sur la reconnaissance faciale, qu’ils veulent davantage utiliser pour la sécurité. »

## 5. Sources ayant corroboré des éléments existants

Aucun. Les cinq pages de scrutin en `www.` (titre seul conservé par l'extraction) corroborent les nouvelles preuves fondées sur la copie complète en `questions.` ; ce ne sont pas des sources indépendantes.

## 6. Corrections effectuées

Aucun.

## 7. Doublons évités

[Fait vérifié] L'amendement RN n° 1663 (`marine-le-pen-sante-001`) n'a pas été réenregistré.

## 8. Éléments non vérifiés ou non résolus

[Paraphrase] Le Pen, IA et reconnaissance faciale : Clubic seul, https://www.clubic.com/actualite-642916-quelle-ia-souveraine-veulent-les-candidats-a-la-presidentielle.html. [Hypothèse] L'année 2022 des réponses à la FHF est déduite du contenu. [Fait vérifié] `marine-le-pen-sante-001` affirme qu'aucun vote personnel sur les franchises n'existe : le scrutin n° 3598 montre le contraire (non modifié, à corriger en revue).

## 9. Changements de statut de candidature identifiés

Aucun.

## 10. Contradictions et évolutions de position

### Votes contraires aux positions publiées (T013)

- [Fait vérifié] Dupont-Aignan, `societe-uniforme-ecole-publique` publiée à +2 : vote « pour » la suppression de l'article instituant l'uniforme (scrutin n° 830, 2023-01-12), https://www.assemblee-nationale.fr/dyn/16/scrutins/830. [Interprétation] Programme de 2026 plus récent ; la position n'a pas été modifiée.
- [Fait vérifié] Mélenchon et Le Pen : aucun vote contraire repéré. [Interprétation] Contrôle limité aux votes sur l'ensemble des textes et aux amendements des thèmes du lot ; il n'est pas exhaustif.

### Autres

[Fait vérifié] Le Pen, installation des médecins : réponse de 2022 contre vote du groupe RN en 2025 (https://www.ambitionsante2027.com/questions-aux-candidats/marine-le-pen). [Fait vérifié] Dupont-Aignan, taxe carbone aux importations : preuves existantes de sens contraire.

### Lectures multiples

[Fait vérifié] Aucune double lecture d'un même texte n'a servi. Les scrutins 3351 et 3352 (deux amendements de même objet, même séance) sont comptés comme un seul vote.

## 11. Lacunes documentaires restantes

| Personnalité | Lacunes consignées dans le journal |
|---|---|
| Dupont-Aignan | 11 |
| Mélenchon | 7 |
| Le Pen | 5 |

Chaque absence et ses termes de recherche figurent en rubrique 1 et dans `gaps`.

## 12. Fichiers créés ou modifiés

`data/recherche/preuves/{nicolas-dupont-aignan,jean-luc-melenchon,marine-le-pen}.yaml`, `data/recherche/journaux/2026-12-21-votes-lot-b-nda-melenchon-le-pen.yaml` et `.md`, `data/corpus/sources/{nicolas-dupont-aignan,jean-luc-melenchon,marine-le-pen}.yaml`.

## 13. Arbitrages nécessitant une intervention humaine

1. Signalements à ajouter à `data/recherche/signalements.yaml` (non écrits : fichier réservé) :

```yaml
- id: sig-2026-12-21-dupont-aignan-uniforme
  kind: POSITION_REVIEW
  raisedAt: 2026-12-21
  journal: 2026-12-21-votes-lot-b-nda-melenchon-le-pen
  personality: nicolas-dupont-aignan
  position: { candidate: nicolas-dupont-aignan, question: societe-uniforme-ecole-publique }
  evidence: [nicolas-dupont-aignan-societe-002]
  reason: "Position relue à +2 ; au scrutin n° 830 du 2023-01-12, vote « pour » la suppression de l'article instituant la tenue uniforme : « Députés non inscrits (5) Pour : 1 M. Nicolas Dupont-Aignan »."
  state: open
- id: sig-2026-12-21-le-pen-installation-medecins
  kind: UNRESOLVED_CONTRADICTION
  raisedAt: 2026-12-21
  journal: 2026-12-21-votes-lot-b-nda-melenchon-le-pen
  personality: marine-le-pen
  evidence: [marine-le-pen-sante-007, marine-le-pen-sante-002]
  reason: "Réponse de 2022 : « implantation limitée dans les zones surdotées pour les médecins conventionnés » ; groupe RN contre la régulation au scrutin n° 1214 de 2025."
  state: open
```

2. Une signature d'amendement « M. X et les membres du groupe », sans liste nominative, vaut-elle cosignature personnelle (Le Pen, amendement n° 1663) ?
3. Plusieurs cosignatures de Mélenchon (2018-2020) sont anciennes : la valeur pleine est suggérée, selon la règle des cosignatures.
