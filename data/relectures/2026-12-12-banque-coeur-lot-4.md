# Banque cœur 010, campagne lot 4 (2026-12-12)

Cible : Tondelier (29 paires ouvertes), Philippot (17) et Branco (15), puis les restes de Villepin (11) et Kazib (11), soit 83 paires.

## Méthode

Même méthode que les lots 1 à 3 (dossiers `2026-12-06-banque-coeur-lot-1.md`, `-lot-2.md` et `2026-12-12-banque-coeur-lot-3.md`).

- Recherche : `french-political-research-orchestrator`, qui a délégué à `french-political-source-researcher` 6 missions PERSONALITY (deux pour Tondelier, une par autre candidat). Journaux `2026-12-12-coeur-<id>-lot-4[-a|-b]`. Les 83 paires ont été traitées ; les règles de requêtes (aucune rejouée, au moins 2 par lacune) ont été contrôlées par script.
  - Pour Villepin et Kazib, déjà cherchés aux lots 1 et 2, la consigne demandait des preuves nouvelles et plus directes.
  - Kazib : 4 lacunes NOT_FOUND portent sur des paires qui ont déjà une preuve du lot 1, ambiguë ou écartée (aide au développement, primauté, dissuasion, courtes peines). La règle n'écarte la lacune que pour les preuves conditionnelles ou contradictoires : elles sont conservées.
- Transcription : même script, sans `data:extract`, limité aux journaux `2026-12-12-coeur-*` (le filtre « lot-4 » seul reprenait les campagnes « lot-4 » de novembre). Résultat : 33 brouillons.
  - Écartées avant transcription (17) : 11 AMBIGUOUS, 2 CONDITIONAL_POSITION, 2 positions de parti, 1 de coalition, 1 preuve de candidature.
  - Conflit (1) : Tondelier × `international-primaute-loi-nationale-v2` (« Europe fédérale » contre « nous désobéirons » au traité Mercosur). La paire reste ouverte.
- Vérification indépendante : 5 sous-agents sonnet, un par candidat, sans voir la valeur proposée. Résultat : 23 concordantes, 3 divergentes sur l'intensité seulement, 7 écartées.
  - Arbitrage, même règle (±2 seulement si la source est explicite et couvre tout l'énoncé) :
    - portées à −2 : Villepin, retraite (il veut abroger les 64 ans, donc a fortiori refuse d'aller au-delà) ; Tondelier, signes religieux dans le sport (elle dénonce l'interdiction elle-même, même cas que Kazib, concordant à −2 ; le voile seul est cité) ;
    - laissée à −1 : Tondelier, sanction financière des parents (elle vise la suppression des allocations, une seule forme de sanction).
  - Aucune écartée n'est réintégrée.
  - Cas fragiles, conservés parce que les deux lectures concordent : Philippot × ArcelorMittal (+1, propos de 2016 sur le seul site de Florange, sans nommer l'entreprise) ; Philippot × référendum sur l'immigration (le texte en cache prouve la signature de la pétition Villiers, seul son titre dit qu'elle demande un référendum) ; Kazib × renégociation des traités (rejet du retour aux États « souverains », sans parler de renégociation) ; Branco × données de santé (la citation seule vise des enquêtes).
- Contrôle croisé par script : aucune preuve des campagnes antérieures ne contredit le sens d'une des 26 positions.
- Validation : 26 positions, soit plus de 10, donc validation automatisée au nom d'adrien après la vérification (règle du 2026-11-26), enregistrée par `pnpm data:review … --by adrien --date 2026-12-12`. `pnpm data:validate` : 0 violation ; `pnpm verify` vert.

## Résultat

| Candidat | Renseignées avant → après | Épuisées avant → après | Ouvertes avant → après |
|---|---|---|---|
| Marine Tondelier | 70 → 83 | 1 → 11 | 29 → 6 |
| Florian Philippot | 59 → 65 | 24 → 34 | 17 → 1 |
| Juan Branco | 56 → 58 | 29 → 37 | 15 → 5 |
| Dominique de Villepin | 38 → 41 | 51 → 51 | 11 → 8 |
| Anasse Kazib | 39 → 41 | 50 → 57 | 11 → 2 |

Sur l'ensemble :
- paires renseignées : 1 047 → 1 073 ;
- paires épuisées : 600 → 635 ;
- paires ouvertes : 153 → 92, soit 61 paires passées à renseignée ou épuisée ;
- questions à l'objectif (15 sur 18) : 7 → 7 ; saturées sous l'objectif : 20 → 37.

## Points laissés ouverts

- Tondelier (6) : primauté de la loi nationale (conflit), commandement de l'OTAN (position conditionnelle ou de coalition), avoirs russes (seule la position du parti est explicite), dissuasion, prestations et logement social (écartées).
- Candidature de Tondelier : le 30 novembre 2026, elle annonce soutenir la coalition autour de Jean-Luc Mélenchon lors d'un vote des militants en décembre (preuve `marine-tondelier-candidature-002`). Le statut reste « déclarée » ; à revoir après ce vote. Signalement `CANDIDATE_STATUS` proposé, non écrit.
- Contradiction signalée par l'orchestrateur, jugée faible et non écrite : Tondelier, primauté de la loi nationale.
- Registre de sources à nettoyer, sans modification manuelle : identifiants à préfixe doublé (Branco, Philippot) ou tronqués, apostrophes droites dans des caches Bluesky (Tondelier), date de l'entretien Econostrum (Villepin).
- Accès refusés, non contournés : lafrancehumaniste.fr, Ouest-France, linfo.re, Time France, TelQuel, Le Monde, Marianne, Solidaires, Yahoo, civiqo. Le plafond de recherches web a été atteint à la fin de la mission Kazib.

## Incidents

- Mission Philippot : sur un article Atlantico réservé aux abonnés (2016), le chercheur a lu des fragments du texte présents dans le code source de la page. C'est contraire à la règle de non-contournement ; rien n'en sert de preuve et le journal le consigne.
- Mission Philippot : un appel à `cdn.syndication.twimg.com` avec un jeton factice ; contenu non utilisé.
- Mission Branco : `curl` lancé avec un autre agent utilisateur sur des pages de comparateurs, sans qu'aucun accès ait été refusé.

## Positions validées

| Candidat | Question | Valeur | Vérif. | Ancien |
|---|---|---|---|---|
| Kazib | societe-signes-religieux-competitions-sportives | −2 | −2 |  |
| Kazib | international-renegocier-traites-competences | −1 | −1 |  |
| Villepin | travail-retraite-au-dela-64-ans | −2 | −2 |  |
| Villepin | societe-interdire-voile-mineures-espace-public | −1 | −1 |  |
| Villepin | agriculture-prix-plancher-agricoles | +1 | +1 |  |
| Philippot | international-sortir-marche-europeen-electricite | +2 | +2 |  |
| Philippot | international-utiliser-avoirs-russes-geles | −2 | −2 |  |
| Philippot | economie-nationaliser-arcelormittal | +1 | +1 | oui |
| Philippot | environnement-supprimer-zfe | +2 | +2 |  |
| Philippot | societe-interdire-voile-mineures-espace-public | +1 | +1 | oui |
| Philippot | democratie-referendum-politique-immigration | +2 | +2 |  |
| Branco | international-sortir-marche-europeen-electricite | +2 | +2 |  |
| Branco | numerique-donnees-sante-hebergeurs-europeens | +1 | +1 |  |
| Tondelier | international-reconnaissance-etat-palestine | +2 | +2 |  |
| Tondelier | democratie-referendum-politique-immigration | −2 | −2 |  |
| Tondelier | economie-reduire-nombre-fonctionnaires | −1 | −1 |  |
| Tondelier | economie-supprimer-agences-etat | −1 | −1 |  |
| Tondelier | economie-privatiser-audiovisuel-public | −2 | −2 |  |
| Tondelier | economie-nationaliser-arcelormittal | +2 | +2 |  |
| Tondelier | immigration-denoncer-accord-franco-algerien-1968 | −2 | −2 |  |
| Tondelier | immigration-amende-sejour-irregulier | −1 | −1 |  |
| Tondelier | justice-sanction-financiere-parents | −1 | −2 |  |
| Tondelier | societe-signes-religieux-competitions-sportives | −2 | −2 |  |
| Tondelier | societe-uniforme-ecole-publique | −1 | −1 |  |
| Tondelier | societe-interdire-voile-mineures-espace-public | −1 | −1 |  |
| Tondelier | transport-subventionner-fret-ferroviaire | +1 | +1 |  |

### Écartées par la vérification

- Kazib, securite-pouvoirs-polices-municipales : Le propos porte sur le désarmement de la police municipale ; rien sur ses pouvoirs d'enquête. Inférence trop lointaine.
- Kazib, international-quitter-commandement-otan : Il reproche à LFI des « reculs » sur le rapport à l'OTAN sans préciser ces reculs ni sa propre position sur le commandement intégré ; le sens exact supposerait une source extérieure.
- Philippot, environnement-calendrier-logements-mal-isoles : Seul le DPE est cité, dans une énumération ; ni l'interdiction de location ni son calendrier ne sont évoqués. La position serait déduite d'un principe général.
- Branco, economie-privatiser-audiovisuel-public : La citation ne traite pas de la privatisation : baisse des financements, internalisation de la production et fin de la publicité sur les radios publiques. Sens net indéterminé ; un rejet serait une inférence (interdiction générale de privatiser hors référendum).
- Tondelier, defense-renoncer-modernisation-dissuasion : Le refus d'un désarmement unilatéral ne dit rien de la modernisation de l'arsenal ; on peut refuser l'un et s'opposer à l'autre. Sens net indéterminé sur l'énoncé.
- Tondelier, immigration-prestations-duree-residence : Critique de la « préférence nationale » dans un budget, sans préciser la mesure : ni prestations non contributives ni durée de résidence. Inférence trop lointaine.
- Tondelier, immigration-francais-prioritaires-logement-social : Signature personnelle vérifiée, mais l'appel rejette la préférence nationale en général, sans aborder le logement social : position déduite d'un principe général.
