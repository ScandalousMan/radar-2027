# Banque cœur 010, campagne mini-lot 5 (2026-12-13)

Cible : les 26 paires ouvertes des 12 questions qui pouvaient encore atteindre l'objectif (15 sur 18), 14 candidats. Décision d'adrien : ce mini-lot, puis clôture de T018.

## Méthode

Même méthode que les lots 1 à 4.

- Recherche : 3 missions `french-political-source-researcher` (mode COMPARISON), réparties par candidat ; journaux `2026-12-13-coeur-lot-5-a`, `-b`, `-c`. La mission a, coupée par une erreur réseau avant toute écriture, a été reprise.
- Transcription : même script, limité aux journaux `2026-12-13-coeur-*`, sans `data:extract`.
  - Écartées avant transcription : 3 AMBIGUOUS, 1 CONDITIONAL_POSITION, 2 positions de parti, 1 paraphrase (missions b et c) ; 1 AMBIGUOUS (mission a).
  - Contradictions, paires laissées ouvertes : Mélenchon × dissuasion (2020 contre 2022) ; Le Pen × fonctionnaires (propos de 2017 contre le contre-budget de 2026, position déjà retirée au lot 3) ; Batho × éolien terrestre (2013 contre 2022-2026, signalement `UNRESOLVED_CONTRADICTION` proposé, non écrit).
  - Batho × armes à l'Ukraine : la résolution n° 2225 cosignée (preuve du lot 1, jamais transcrite) sert de citation, le scrutin n° 3461 en appui.
- Vérification indépendante : 3 sous-agents sonnet, sans voir la valeur proposée. 16 brouillons, 7 écartés.
- Validation : 9 positions, soit 10 au plus, donc validation interactive par adrien. Les 9 ont été acceptées ; Batho et Arthaud à +1 (le vérificateur proposait +2 ; ni les armes ni le seuil de 15 % ne sont nommés).
- Après validation, `data:validate` a relevé deux preuves contraires plus anciennes chez Philippe (arbitrage d'adrien) :
  - métiers en tension : position retirée (le programme de novembre 2026 refuse la régularisation massive) ;
  - référendum : −1 gardé, signalement `POSITION_REVIEW` résolu (`sig-2026-12-13-philippe-referendum-exceptionnel`).

## Résultat

- positions relues ajoutées : 8 ;
- paires renseignées : 1 073 → 1 081 ; épuisées : 635 → 639 ; ouvertes : 92 → 80 ;
- questions à l'objectif (15 sur 18) : 7 → 10 ; 7 questions peuvent encore l'atteindre.

## Positions validées

| Candidat | Question | Valeur | Vérif. |
|---|---|---|---|
| Batho | defense-armes-ukraine | +1 | +2 |
| Philippe | defense-armes-ukraine | +1 | +1 |
| Philippe | democratie-referendum-exceptionnel | −1 | −1 |
| Le Pen | defense-armes-ukraine | −1 | −1 |
| Villepin | economie-accords-libre-echange | −1 | −1 |
| Attal | agriculture-alleger-normes-agricoles | +1 | +1 |
| Dupont-Aignan | fiscalite-taxe-benefices-exceptionnels | +1 | +1 |
| Arthaud | education-salaires-enseignants-15-pourcent | +1 | +2 |

### Écartées par la vérification

- Lisnard et Roussel, armes à l'Ukraine : soutien général ou maintien du soutien, rien sur « davantage » d'armes.
- Attal, bénéfices exceptionnels : déduit d'un engagement général de ne pas augmenter les impôts.
- Branco, fonctionnaires : mesure limitée à l'encadrement hospitalier ; éolien : non nommé.
- Philippe et Glucksmann, compétences rendues à l'État : principe général sur la décentralisation.

## Points laissés ouverts

- Vote des militants Écologistes (10 au 13 décembre) : résultat non publié au moment de la clôture du lot (9 h 30). Le statut de Tondelier reste « déclarée » ; à traiter à part, avec une source sur le résultat.
- Accès refusés ou réservés, non contournés : Europe 1, theatrum-belli, Le Parisien, info.gouv.fr, vie-publique.fr, mesinfos.
- Mission a : le texte d'un article d'Acteurs Publics réservé aux comptes est apparu dans le HTML lu par `curl` ; il ne sert à aucune preuve et la mention en note a été retirée.
- Registre de sources : deux entrées redondantes à cache vide pour Batho (scrutins n° 3461 et 823), citées par aucune preuve.
