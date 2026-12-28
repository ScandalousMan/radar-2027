# Textes retenus, phrase par phrase

Relecture complète des 581 textes de l'interface (`src/i18n/messages/fr.json`), du glossaire et des règles publiées. 173 textes ont été soumis au propriétaire le 2026-12-26, qui a répondu le 2026-12-27.

| Décision | Nombre |
|---|---|
| Proposition acceptée | 93 |
| Texte actuel gardé | 42 |
| Écrit par le propriétaire | 21 |
| Ajusté par l'agent, avec la raison | 17 |

« Ajusté » désigne un texte aligné sur la [charte de rédaction](../../docs/charte-redaction.md) après la réponse du propriétaire, ou corrigé parce qu'il serait inexact.

**N° 104.** La phrase demandée parlait de deux relecteurs, ce qui ne correspond pas aux données. Le propriétaire a validé une phrase qui dit l'aide d'une IA (2026-12-27).

**Avec la v9, publiée après la 016 et la 017** : les textes 154 à 160, car ils font partie des données publiées. La question 171 suit dans la version suivante : ses positions ont été relues le 2026-12-28 ([relecture](../../data/relectures/2026-12-28-referendum-tous-sujets.md)).

**Avant publication** : les définitions du glossaire (161 à 170) sont comparées à leur source. La question 171 demande une relecture des positions (018, FR-019 et FR-020).

**Textes absents de cette liste** qui emploient un mot écarté par la charte : l'agent les aligne au moment d'appliquer les textes et ajoute chaque changement ici.

## Accueil

**1** · `home.description` · accepté

- Actuel : Comparez vos réponses aux positions des candidats à la présidentielle 2027, en donnant plus de poids aux sujets qui comptent pour vous.
- Retenu : Répondez au questionnaire et voyez de quels candidats à la présidentielle 2027 vous êtes le plus proche. Les sujets que vous choisissez comptent davantage.

**2** · `home.lead` · gardé

- Actuel : radar-2027 compare vos réponses aux positions des candidats à la présidentielle 2027, en donnant plus de poids aux sujets qui comptent pour vous.
- Retenu : texte actuel.

**3** · `home.privacy` · accepté

- Actuel : Tout est calculé dans votre navigateur : aucune réponse n’est envoyée à un serveur.
- Retenu : Vos réponses restent sur votre appareil. Elles ne sont envoyées nulle part.

**4** · `home.methodology` · accepté

- Actuel : Comment sont choisis les thèmes, les questions et les candidats
- Retenu : Voir comment nous choisissons les questions et vérifions les positions

**5** · `home.resume.versionChanged` · gardé

- Actuel : Les questions ont été mises à jour depuis votre dernière visite : ce questionnaire ne peut pas être repris tel quel. Vous pouvez le recommencer ou l’effacer.
- Retenu : texte actuel.

**6** · `results.meta.title` · accepté

- Actuel : Mes affinités avec les candidats à la présidentielle 2027
- Retenu : De quels candidats à la présidentielle 2027 suis-je proche ?

**7** · `results.meta.description` · accepté

- Actuel : Comparez vos réponses aux positions des candidats, en donnant plus de poids aux sujets qui comptent pour vous.
- Retenu : Répondez au questionnaire et comparez vos réponses aux positions des candidats. Les sujets que vous choisissez comptent davantage.

## Choix des sujets et du mode

**8** · `questionnaire.themes.explain` · écrit par le propriétaire

- Actuel : Vos sujets clés pèsent trois fois plus que les autres dans le calcul, et un candidat ne peut pas obtenir un score global supérieur à son score sur ces sujets.
- Retenu : Vos sujets clés comptent trois fois plus que les autres. Si vous êtes en désaccord avec un candidat sur ces sujets, son score de proximité avec vous reste bas, même si vous êtes d’accord avec lui sur le reste.

**9** · `ui.themePicker.maxReached` · accepté

- Actuel : Vous avez atteint le maximum de {max} sujets.
- Retenu : Vous avez déjà choisi {max} sujets, le maximum. Retirez-en un pour en choisir un autre.

**10** · `ui.themePicker.minNotReached` · gardé

- Actuel : Choisissez encore {missing, plural, one {# sujet} other {# sujets}} (minimum {min}).
- Retenu : texte actuel.

**11** · `questionnaire.mode.title` · accepté

- Actuel : Choisissez votre mode
- Retenu : Combien de temps avez-vous ?

**12** · `questionnaire.mode.legend` · accepté

- Actuel : Mode du questionnaire
- Retenu : Longueur du questionnaire

**13** · `ui.modeChoice.short.detail` · ajusté (texte actuel gardé, « sujet » remplace « thème »)

- Actuel : Deux questions par thème, les mêmes pour tout le monde.
- Retenu : Deux questions par sujet, les mêmes pour tout le monde.

**14** · `ui.modeChoice.full.detail` · accepté

- Actuel : Tous les thèmes sont détaillés.
- Retenu : Plus de questions sur chaque sujet, pour un résultat plus détaillé.

## Questionnaire

**15** · `questionnaire.noVersion` · accepté

- Actuel : Le questionnaire n’est pas encore disponible : aucune version des questions n’est publiée.
- Retenu : Le questionnaire n’est pas encore disponible. Revenez bientôt.

**16** · `questionnaire.loadError` · accepté

- Actuel : Les questions n’ont pas pu être chargées. Vérifiez votre connexion puis réessayez.
- Retenu : Les questions ne se sont pas chargées. Vérifiez votre connexion, puis réessayez.

**17** · `questionnaire.questions.hint` · accepté

- Actuel : « Neutre / sans avis » compte comme une réponse au milieu de l’échelle ; « Passer » retire la question du calcul.
- Retenu : « Neutre » veut dire que votre avis se situe entre les deux. Si vous n’avez pas d’avis ou si la question vous semble obscure, passez-la : elle ne comptera pas.

**18** · `ui.likert.neutral` · accepté

- Actuel : Neutre / sans avis
- Retenu : Neutre

**19** · `ui.likert.skip` · accepté

- Actuel : Passer cette question
- Retenu : Sans avis, passer la question

**20** · `questionnaire.questions.storageUnavailable` · gardé

- Actuel : Votre navigateur ne permet pas de conserver votre progression : si vous quittez cette page, vos réponses seront perdues.
- Retenu : texte actuel.

**21** · `questionnaire.confirm.change.description` · accepté

- Actuel : L’ordre des questions dépend de vos sujets clés, et leur liste du mode : vos réponses en cours seront perdues.
- Retenu : Si vous changez de sujets ou de mode, le questionnaire recommence et vos réponses sont perdues.

**22** · `questionnaire.confirm.restart.description` · accepté

- Actuel : Vos réponses en cours seront effacées de cet appareil.
- Retenu : Vos réponses seront effacées et vous repartirez de la première question.

**23** · `questionnaire.confirm.clear.description` · accepté

- Actuel : Toutes les données du questionnaire seront supprimées de cet appareil. Rien n’a jamais été envoyé ailleurs.
- Retenu : Vos réponses et vos choix seront effacés de cet appareil.

**24** · `questionnaire.end.intro` · accepté

- Actuel : Voici le nombre de réponses données pour chacun de vos sujets clés.
- Retenu : Voici combien de questions vous avez traitées pour chacun de vos sujets clés.

**25** · `questionnaire.end.warning.title` · accepté

- Actuel : Résultat peu fiable sur certains sujets
- Retenu : Certains sujets ont trop peu de réponses

**26** · `questionnaire.end.warning.description` · gardé

- Actuel : Vous avez répondu à moins de {min} questions sur : {themes}. Le score de ces sujets ne pourra pas être calculé. Vous pouvez revenir compléter vos réponses ou afficher vos résultats malgré tout.
- Retenu : texte actuel.

**27** · `ui.answerSummary.unreliable` · gardé

- Actuel : Trop peu de réponses pour un score fiable (minimum {min})
- Retenu : texte actuel.

## Résultats : classement

**28** · `results.loading` · accepté

- Actuel : Calcul de vos résultats…
- Retenu : Nous calculons vos résultats…

**29** · `results.header.cap` · ajusté (même phrase que le n° 8)

- Actuel : Votre score global avec un candidat ne dépasse jamais votre accord avec lui sur vos sujets clés.
- Retenu : Vos sujets clés passent en premier. Si vous êtes en désaccord avec un candidat sur ces sujets, son score de proximité avec vous reste bas, même si vous êtes d’accord avec lui sur le reste.

**30** · `results.header.methodology` · gardé

- Actuel : Comprendre le calcul
- Retenu : texte actuel.

**31** · `results.band.very-aligned` · gardé

- Actuel : très aligné
- Retenu : texte actuel.

**32** · `results.band.rather-aligned` · gardé

- Actuel : plutôt aligné
- Retenu : texte actuel.

**33** · `results.band.mixed` · gardé

- Actuel : mitigé
- Retenu : texte actuel.

**34** · `results.ranking.noneTitle` · accepté

- Actuel : Aucun candidat ne dispose d’assez de données
- Retenu : Aucun candidat ne peut être classé

**35** · `results.ranking.noneBody` · accepté

- Actuel : Avec vos réponses actuelles, aucun candidat n’a assez de positions connues pour être classé. Répondez à davantage de questions pour obtenir un classement.
- Retenu : Nous connaissons trop peu de positions des candidats sur les questions auxquelles vous avez répondu. Répondez à d’autres questions pour obtenir un classement.

**36** · `results.insufficient.title` · gardé

- Actuel : Données insuffisantes
- Retenu : texte actuel.

**37** · `results.insufficient.intro` · écrit par le propriétaire

- Actuel : Ces candidats n’ont pas assez de positions publiques sourcées sur les questions auxquelles vous avez répondu pour recevoir un rang ni un score global. Ce n’est pas un jugement : la même règle s’applique à tous.
- Retenu : Nous n’avons pas trouvé assez de positions publiques de ces candidats sur les questions auxquelles vous avez répondu.

**38** · `results.insufficient.methodology` · gardé

- Actuel : Voir la règle dans la méthodologie
- Retenu : texte actuel.

**39** · `ui.insufficientList.status` · gardé

- Actuel : données insuffisantes
- Retenu : texte actuel.

**40** · `ui.insufficientList.coverage` · accepté

- Actuel : Couverture : {percent} % des questions
- Retenu : Position connue sur {percent} % des questions

**41** · `ui.rankingList.compareDisabled` · accepté

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Retenu : Vous pouvez comparer quatre candidats au plus. Retirez-en un pour en ajouter un autre.

**42** · `results.withdrawn` · accepté

- Actuel : ne se présente plus
- Retenu : n’est plus candidat

## Résultats : fiche d’un candidat et comparaison

**43** · `results.candidate.insufficient` · accepté

- Actuel : Données insuffisantes : ce candidat n’est pas classé.
- Retenu : Ce candidat n’est pas classé, car nous connaissons trop peu de ses positions.

**44** · `results.candidate.themes` · ajusté (texte actuel gardé, « sujet » remplace « thème »)

- Actuel : Scores par thème
- Retenu : Scores par sujet

**45** · `results.candidate.questions` · écrit par le propriétaire

- Actuel : Détail par question
- Retenu : Ses positions selon vos réponses

**46** · `results.candidate.detailLoading` · accepté

- Actuel : Chargement des citations et des sources…
- Retenu : Nous chargeons les citations et les sources…

**47** · `results.candidate.detailError` · accepté

- Actuel : Les citations et sources n’ont pas pu être chargées. Les chiffres ci-dessus restent valables.
- Retenu : Les citations et les sources ne se sont pas chargées. Les pourcentages affichés sont corrects.

**48** · `ui.themeScoreList.undefined` · accepté

- Actuel : non calculable
- Retenu : pas assez de données

**49** · `ui.themeScoreList.coverage` · gardé

- Actuel : {known, plural, one {# position connue} other {# positions connues}} sur {answered, plural, one {# question répondue} other {# questions répondues}}
- Retenu : texte actuel.

**50** · `ui.questionDetail.unknown` · accepté

- Actuel : inconnue
- Retenu : position inconnue

**51** · `ui.questionDetail.unknownNote` · gardé

- Actuel : Cette question n’entre pas dans le calcul pour ce candidat.
- Retenu : texte actuel.

**52** · `ui.questionDetail.quoteMissing` · gardé

- Actuel : Citation indisponible.
- Retenu : texte actuel.

**53** · `ui.questionDetail.error` · gardé

- Actuel : Citation et source indisponibles.
- Retenu : texte actuel.

**54** · `ui.comparisonTable.global` · gardé

- Actuel : Score global
- Retenu : texte actuel.

**55** · `ui.comparisonTable.insufficient` · gardé

- Actuel : données insuffisantes
- Retenu : texte actuel.

**56** · `ui.comparisonTable.undefined` · accepté

- Actuel : non calculable
- Retenu : pas assez de données

**57** · `results.compare.detailIntro` · accepté

- Actuel : Ouvrez un thème pour voir la position de chaque candidat, sa source, et signaler une erreur.
- Retenu : Ouvrez un sujet pour lire la position de chaque candidat et sa source. Vous pouvez aussi y signaler une erreur.

**58** · `results.compare.intro` · accepté

- Actuel : Sélectionnez de 2 à 4 candidats avec « Comparer », puis ouvrez la comparaison.
- Retenu : Choisissez de 2 à 4 candidats avec le bouton « Comparer ».

**59** · `results.compare.limit` · accepté

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Retenu : Vous pouvez comparer quatre candidats au plus. Retirez-en un pour en ajouter un autre.

## Partage, liens et erreurs

**60** · `results.share.explain` · ajusté (phrase du propriétaire, grammaire)

- Actuel : Le lien contient vos réponses, encodées après le signe #. Elles ne sont envoyées à aucun serveur : seule la personne qui ouvre le lien les voit.
- Retenu : Ce lien contient vos réponses. Seuls vous et les personnes à qui vous l’envoyez pouvez les voir.

**61** · `ui.sharePanel.manualHint` · accepté

- Actuel : La copie automatique n’est pas disponible : sélectionnez le lien ci-dessous et copiez-le.
- Retenu : La copie automatique ne marche pas sur ce navigateur. Sélectionnez le lien ci-dessous et copiez-le.

**62** · `results.modify.confirm.description` · accepté

- Actuel : Un autre questionnaire est enregistré sur cet appareil. Le remplacer par les réponses de ces résultats l’effacera.
- Retenu : Un autre questionnaire est déjà en cours sur cet appareil. Si vous continuez, il sera effacé et remplacé par ces réponses.

**63** · `results.modify.storageUnavailable` · accepté

- Actuel : Votre navigateur ne permet pas de conserver vos réponses : le questionnaire démarrera sans les vôtres.
- Retenu : Votre navigateur bloque l’enregistrement. Le questionnaire va recommencer sans vos réponses.

**64** · `results.prior.title` · accepté

- Actuel : Données d’une version antérieure
- Retenu : Ces résultats datent d’une ancienne version

**65** · `results.prior.warning` · écrit par le propriétaire

- Actuel : Résultats calculés avec les données du {date} ; des données plus récentes existent.
- Retenu : Ils ont été calculés avec les données du {date}. Elles ont été mises à jour depuis.

**66** · `results.prior.redo` · écrit par le propriétaire

- Actuel : Refaire le questionnaire avec les données actuelles
- Retenu : Refaire le questionnaire avec les données à jour

**67** · `results.empty.body` · gardé

- Actuel : Cette page affiche les résultats d’un questionnaire. Répondez au questionnaire pour obtenir les vôtres.
- Retenu : texte actuel.

**68** · `results.invalid.title` · gardé

- Actuel : Ce lien est incomplet ou invalide
- Retenu : texte actuel.

**69** · `results.invalid.body` · accepté

- Actuel : Il a peut-être été tronqué ou modifié lors de sa copie. Aucun résultat ne peut être affiché à partir de ce lien.
- Retenu : Il a sans doute été coupé ou modifié quand il a été copié. Demandez à la personne de vous l’envoyer à nouveau.

**70** · `results.unknownVersion.title` · gardé

- Actuel : Ce lien vient d’une version plus récente du site
- Retenu : texte actuel.

**71** · `results.unknownVersion.body` · gardé

- Actuel : Rechargez la page pour obtenir la dernière version : votre lien est conservé.
- Retenu : texte actuel.

**72** · `results.error.title` · accepté

- Actuel : Les données n’ont pas pu être chargées
- Retenu : Les résultats ne se sont pas chargés

**73** · `results.error.body` · accepté

- Actuel : Vérifiez votre connexion puis réessayez. Aucun résultat n’est affiché tant que les données ne sont pas disponibles.
- Retenu : Vérifiez votre connexion, puis réessayez.

## Radar et place parmi les candidats

**74** · `ui.radarChart.missingAxis` · gardé

- Actuel : données insuffisantes
- Retenu : texte actuel.

**75** · `ui.radarChart.summary` · gardé

- Actuel : {name} : le plus proche de vous sur {closest} ({max}), le plus éloigné sur {farthest} ({min}).
- Retenu : texte actuel.

**76** · `ui.radarChart.summaryFlat` · ajusté (la phrase du propriétaire, « Vous êtes d’accord sur tous les sujets », serait fausse à 20 %)

- Actuel : {name} : même proximité sur tous les thèmes calculables ({percent}).
- Retenu : {name} : votre proximité est la même sur tous les sujets ({percent}).

**77** · `ui.radarChart.summaryNone` · écrit par le propriétaire

- Actuel : {name} : données insuffisantes sur tous les thèmes.
- Retenu : {name} : nous n’avons pas assez de données pour calculer votre score de proximité.

**78** · `ui.radarChart.missing` · gardé

- Actuel : Données insuffisantes : {themes}.
- Retenu : texte actuel.

**79** · `ui.radarChart.reading` · accepté

- Actuel : Plus un point est loin du centre, plus vous êtes proches sur ce thème. ★ : sujet clé.
- Retenu : Plus un point est proche du bord, plus vous êtes d’accord avec le candidat sur ce sujet. L’étoile ★ signale vos sujets clés.

**80** · `ui.radarChart.gap` · accepté

- Actuel : Un trait fin pointillé enjambe un thème sans données suffisantes : il n’indique aucune valeur.
- Retenu : Un trait pointillé passe par-dessus un sujet pour lequel nous n’avons pas assez de données.

**81** · `ui.radarChart.tableCaption` · écrit par le propriétaire

- Actuel : Proximité par thème
- Retenu : Votre proximité avec chaque candidat, par sujet

**82** · `results.radar.rankingTitle` · gardé

- Actuel : {count, plural, one {Votre proximité avec le premier candidat} other {Votre proximité avec les # premiers candidats}}
- Retenu : texte actuel.

**83** · `ui.place.agreementReading` · écrit par le propriétaire

- Actuel : Cette vue montre votre accord avec chaque candidat, sujet par sujet : 0 % au centre, 100 % au bord.
- Retenu : Cette vue montre votre proximité avec chaque candidat, sujet par sujet : 0 % au centre, 100 % au bord.

**84** · `ui.place.positionReading.one` · ajusté (vocabulaire)

- Actuel : Cette vue montre les positions, et non l’accord : où se place chaque candidat entre les deux pôles du sujet « {subjects} », et où vous vous situez.
- Retenu : Cette vue montre où se place chaque candidat sur « {subjects} », entre les deux opinions opposées, et où vous vous placez. Les scores de proximité n’y figurent pas.

**85** · `ui.place.positionReading.several` · accepté

- Actuel : Cette vue compare les positions, et non l’accord, sur ces sujets : {subjects}. Plus un candidat est près de vous, plus vos positions se ressemblent.
- Retenu : Cette vue montre où se placent les candidats sur ces sujets : {subjects}. Plus un candidat est près de vous, plus vos opinions se ressemblent.

**86** · `ui.place.subjects.full` · accepté

- Actuel : Trois sujets au plus : retirez-en un pour en choisir un autre.
- Retenu : Vous pouvez croiser trois sujets au plus. Retirez-en un pour en choisir un autre.

**87** · `ui.place.subjects.blocked` · gardé

- Actuel : Trop peu de réponses pour vous situer, sujets non croisables : {subjects}.
- Retenu : texte actuel.

**88** · `ui.place.candidates.limit` · accepté

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Retenu : Vous pouvez afficher quatre candidats au plus. Retirez-en un pour en ajouter un autre.

**89** · `ui.place.candidates.last` · accepté

- Actuel : Au moins un candidat reste affiché : ajoutez-en un autre avant de retirer celui-ci.
- Retenu : Il faut garder au moins un candidat affiché. Ajoutez-en un autre avant de retirer celui-ci.

**90** · `ui.place.legend.edge` · accepté

- Actuel : Vous : accord complet
- Retenu : Au bord : vous êtes d’accord sur tout

**91** · `ui.place.legend.gap` · accepté

- Actuel : Sujet sans données suffisantes, enjambé
- Retenu : Sujet sans assez de données

**92** · `ui.place.cross.empty` · accepté

- Actuel : {subjects, plural, one {Aucun candidat classé n’a de position connue sur ce sujet.} other {Aucun candidat n’a de position connue sur ces sujets à la fois. Retirez-en un.}}
- Retenu : {subjects, plural, one {Nous ne connaissons la position d’aucun candidat classé sur ce sujet.} other {Nous ne connaissons la position d’aucun candidat sur tous ces sujets à la fois. Retirez-en un.}}

**93** · `ui.place.sheet.ranked` · ajusté (vocabulaire)

- Actuel : Rang {rank} · score global {percent}
- Retenu : Rang {rank} · score de proximité {percent}

**94** · `ui.place.sheet.noAgreement` · accepté

- Actuel : Accord non calculable
- Retenu : Pas assez de données

**95** · `ui.place.sheet.gap.opposed-answers` · accepté

- Actuel : Des réponses opposées se compensent dans cette moyenne.
- Retenu : Vos opinions semblent proches en moyenne, mais vous répondez différemment à plusieurs questions.

**96** · `ui.place.sheet.gap.secondary-questions` · ajusté (vocabulaire)

- Actuel : L’accord compte aussi des questions liées à d’autres sujets.
- Retenu : Le score de proximité compte aussi des questions qui touchent à d’autres sujets.

**97** · `ui.place.sheet.gap.unknown-positions` · accepté

- Actuel : Votre position compte aussi des questions où celle de {name} est inconnue.
- Retenu : Vous avez répondu à des questions où la position de {name} est inconnue.

**98** · `ui.place.noRadar` · accepté

- Actuel : Trop peu de sujets calculables pour tracer le radar de ces candidats.
- Retenu : Nous n’avons pas assez de données pour tracer le radar de ces candidats.

**99** · `ui.positionTable.noAgreement` · accepté

- Actuel : accord non calculable
- Retenu : pas assez de données

## Méthodologie : données et questions

**100** · `methodology.description` · accepté

- Actuel : Comment radar-2027 choisit ses thèmes, ses questions et ses candidats, et comment chaque position est sourcée puis relue.
- Retenu : Comment nous choisissons les sujets, les questions et les candidats, et comment nous vérifions chaque position.

**101** · `methodology.intro` · accepté

- Actuel : radar-2027 compare vos réponses aux positions des candidats. Cette page décrit les règles appliquées à toutes les données, de manière identique pour chaque candidat.
- Retenu : Cette page explique comment le site est fait : d’où viennent les positions, comment les questions sont choisies et comment le calcul marche. Les règles sont les mêmes pour tous les candidats.

**102** · `methodology.rules.title` · accepté

- Actuel : Règles appliquées aux données
- Retenu : Comment nous vérifions les positions

**103** · `methodology.rules.traceability` · accepté

- Actuel : Chaque position publiée renvoie à au moins une source datée et à une citation retrouvée mot pour mot dans le texte de cette source.
- Retenu : Chaque position s’appuie sur au moins une source datée. La citation affichée est copiée mot pour mot depuis cette source.

**104** · `methodology.rules.review` · ajusté (validé par le propriétaire)

- Actuel : Chaque position est relue par une personne différente de celle qui l’a saisie, et chaque question par une personne différente de celle qui l’a rédigée.
- Retenu : Les positions et les questions sont préparées avec l’aide d’une IA, puis relues avant publication.

**105** · `methodology.rules.draft` · accepté

- Actuel : Une position non relue, contestée ou sans source n’est jamais publiée : elle compte comme inconnue.
- Retenu : Une position sans source, contestée ou pas encore relue n’est pas publiée. Le site la considère comme inconnue.

**106** · `methodology.rules.versioned` · écrit par le propriétaire

- Actuel : Les données sont publiées par versions numérotées qui ne changent plus une fois publiées ; un lien de résultat se rejoue toujours sur sa propre version.
- Retenu : Chaque mise à jour des données est versionnée. Un lien de résultats garde toujours les données du jour où il a été créé.

**107** · `methodology.selection.subject` · ajusté (phrase du propriétaire, avec « mesure » : il y a bien deux questions par sujet (n° 13))

- Actuel : Chaque question porte sur un enjeu précis, par exemple l’âge légal de départ à la retraite. Un questionnaire ne contient jamais deux questions du même enjeu, même quand elles relèvent de thèmes différents.
- Retenu : Deux questions du même questionnaire ne portent jamais sur la même mesure. Il n’y a par exemple qu’une seule question sur l’âge de départ à la retraite.

**108** · `methodology.selection.common` · accepté

- Actuel : En mode court, chaque thème reçoit {short, plural, one {# question} other {# questions}}, et la liste est la même pour tout le monde. En mode complet, chaque thème reçoit au moins {full, plural, one {# question} other {# questions}}, tant qu’il compte assez d’enjeux différents.
- Retenu : En mode court, tout le monde répond aux mêmes questions, {short, plural, one {# par sujet} other {# par sujet}}. En mode complet, il y a au moins {full, plural, one {# question} other {# questions}} par sujet quand nous en avons assez.

**109** · `methodology.coverage.title` · accepté

- Actuel : Questions renseignées en priorité
- Retenu : Pourquoi ces questions plutôt que d’autres

**110** · `methodology.coverage.common` · accepté

- Actuel : Les sujets clés que vous choisissez ne changent pas les questions du mode court : ils changent leur ordre et leur poids dans le score. Dans un thème, les questions retenues sont d’abord celles pour lesquelles la position du plus grand nombre de candidats est connue, puis celles qui départagent le mieux les candidats.
- Retenu : Pour chaque sujet, nous prenons d’abord les questions où nous connaissons la position du plus grand nombre de candidats. À égalité, nous gardons celles sur lesquelles ils sont le plus en désaccord. Vos sujets clés ne changent pas les questions du mode court. Ils changent leur ordre et leur poids dans le calcul.

**111** · `methodology.coverage.why` · accepté

- Actuel : Un candidat n’est classé que si sa position est connue pour au moins {threshold} % des questions auxquelles vous répondez. Privilégier les questions renseignées permet de comparer vos réponses au plus grand nombre de candidats, avec la même règle pour tous.
- Retenu : Pour être classé, un candidat doit avoir une position connue sur au moins {threshold} % des questions auxquelles vous répondez. Choisir les questions les mieux documentées permet d’en classer davantage.

**112** · `methodology.coverage.bank` · ajusté (nouvelle rédaction demandée)

- Actuel : Cette version retient {count, plural, one {# question} other {# questions}} : celles dont la position est connue pour au moins {k, plural, one {# candidat} other {# candidats}}, complétées au besoin pour que chaque thème garde au moins {floor} enjeux différents. Les autres questions restent en réserve et reviendront dès que leurs positions seront documentées.
- Retenu : Cette version compte {count, plural, one {# question} other {# questions}}. Nous retenons une question quand nous connaissons la position d’au moins {k, plural, one {# candidat} other {# candidats}}. Si un sujet a moins de {floor} questions, nous ajoutons les mieux documentées.

**113** · `methodology.coverage.aggregators` · gardé

- Actuel : Les sites qui rassemblent les programmes des candidats servent seulement de pistes de recherche : chaque position publiée cite une source primaire, jamais un tel site.
- Retenu : texte actuel.

**114** · `methodology.neutrality.title` · accepté

- Actuel : Grille de neutralité des questions
- Retenu : Comment nous vérifions la neutralité des questions

**115** · `methodology.neutrality.intro` · accepté

- Actuel : Avant d’être utilisée, chaque question est relue avec cette grille, dont tous les critères doivent être remplis.
- Retenu : Une question n’est utilisée que si elle respecte tous ces critères.

**116** · `methodology.inclusion.title` · accepté

- Actuel : Critères d’inclusion et de retrait des candidats
- Retenu : Qui figure sur le site

**117** · `methodology.candidates.intro` · gardé

- Actuel : La couverture indique la part des questions pour lesquelles une position relue et sourcée est connue.
- Retenu : texte actuel.

**118** · `methodology.noVersion` · accepté

- Actuel : Aucun jeu de données n’est encore publié. Les règles ci-dessus s’appliqueront dès la première version.
- Retenu : Aucune donnée n’est encore publiée.

**119** · `methodology.license` · écrit par le propriétaire

- Actuel : Les données publiées sont produites par le projet radar-2027 à partir des sources publiques citées.
- Retenu : Les données publiées sont consolidées par le projet radar-2027 à partir des sources publiques citées.

**120** · `methodology.candidate.description` · accepté

- Actuel : Positions relues et sourcées de {name}, avec citation et sources.
- Retenu : Les positions de {name}, avec les citations et les sources.

**121** · `methodology.candidate.noPositions` · accepté

- Actuel : Aucune position relue et sourcée n’est encore publiée pour cette candidature.
- Retenu : Nous n’avons pas encore publié de position pour ce candidat.

## Méthodologie : calcul

**122** · `methodology.scoring.intro` · gardé

- Actuel : Le calcul est le même pour chaque candidat. Il ne dépend que de vos réponses, de vos sujets clés et des positions publiées dans la version des données de votre lien.
- Retenu : texte actuel.

**123** · `methodology.scoring.concordance` · accepté

- Actuel : Pour chaque question, l’accord entre votre réponse et la position du candidat vaut 1 − écart ÷ 2, l’écart étant mesuré sur l’échelle de −2 à +2 : il va de 1 (même réponse) à −1 (réponses opposées). Une question passée, non répondue ou dont la position est inconnue n’entre pas dans le calcul.
- Retenu : Pour chaque question, nous comparons votre réponse à la position du candidat sur une échelle à cinq niveaux, de −2 à +2. La même réponse donne 1 et deux réponses opposées donnent −1. La formule est 1 − écart ÷ 2. Une question passée, sans réponse ou sans position connue ne compte pas.

**124** · `methodology.scoring.theme` · accepté

- Actuel : Le score d’un thème est la moyenne des accords de ses questions. Il n’est calculé qu’à partir de {min} questions exploitables ; sinon il s’affiche « — » (non calculable).
- Retenu : Le résultat d’un sujet est la moyenne de ses questions. Il en faut au moins {min} où vous avez répondu et où la position du candidat est connue. Sinon, le site affiche « — ».

**125** · `methodology.scoring.weighted` · accepté

- Actuel : Le score pondéré est la moyenne des scores de thème, vos sujets clés comptant {weight} fois plus que les autres thèmes. En mode court, les thèmes qui ne sont pas des sujets clés forment une seule ligne « autres thèmes ».
- Retenu : Nous faisons ensuite la moyenne de tous les sujets. Vos sujets clés y comptent {weight} fois plus que les autres. En mode court, les autres sujets sont regroupés sur une seule ligne.

**126** · `methodology.scoring.cap` · gardé

- Actuel : Le score global est le plus petit des deux nombres suivants : le score pondéré et votre score sur vos sujets clés. Il ne dépasse donc jamais votre accord avec le candidat sur ce qui compte le plus pour vous.
- Retenu : texte actuel.

**127** · `methodology.scoring.percent` · écrit par le propriétaire

- Actuel : Les pourcentages sont tronqués, jamais arrondis (62,9 % s’affiche 62 %). Les candidats au même pourcentage affiché partagent le même rang, avec la mention « ex æquo », et le rang suivant est décalé d’autant (1, 1, 3).
- Retenu : Les pourcentages sont tronqués (62,9 % s’affiche 62 %). Les candidats au même pourcentage affiché partagent le même rang, avec la mention « ex æquo ». Le rang suivant est décalé d’autant (1, 1, 3).

**128** · `methodology.scoring.coverage` · accepté

- Actuel : Un candidat n’est classé que si au moins {threshold} % des questions auxquelles vous avez répondu ont une position connue chez lui et si son score sur vos sujets clés est calculable. Sinon, il figure dans la section « Données insuffisantes », sans rang ni score global.
- Retenu : Pour être classé, un candidat doit avoir une position connue sur au moins {threshold} % des questions auxquelles vous avez répondu, et assez de positions sur vos sujets clés. Sinon, il apparaît parmi les candidats non classés.

**129** · `methodology.scoring.bandsTitle` · accepté

- Actuel : Bandes d’alignement
- Retenu : Ce que veulent dire « proche » et « éloigné »

**130** · `methodology.scoring.radar` · ajusté (vocabulaire)

- Actuel : Le radar dessine les scores de thème déjà calculés, sans rien y ajouter. Chaque axe est un thème : 0 % au centre, 100 % au bord. Les sujets clés sont marqués d’une étoile. En mode court, les axes sont vos sujets clés et une ligne « autres thèmes ».
- Retenu : Le radar montre votre proximité avec les candidats sur chaque sujet. Un point au centre vaut 0 %, un point au bord vaut 100 %. Une étoile signale vos sujets clés. En mode court, les sujets que vous n’avez pas choisis sont regroupés.

**131** · `methodology.scoring.radarLimits` · accepté

- Actuel : Un thème non calculable porte la mention « données insuffisantes » : il n’a pas de point et n’est jamais dessiné à 0 %. L’aire du dessin dépend de l’ordre des thèmes : seules les valeurs sur les axes se comparent. Avec moins de {min} thèmes calculables, seules les barres sont affichées.
- Retenu : Un sujet sans assez de données n’a pas de point sur le radar. Comparez les points, pas la surface dessinée : elle change avec l’ordre des sujets. Avec moins de {min} sujets calculés, le radar est remplacé par des barres.

**132** · `methodology.scoring.placeColumn` · écrit par le propriétaire

- Actuel : En mode complet, la colonne montre votre accord avec les candidats classés : un étage par candidat, le mieux classé en haut, et un rayon par thème. Comme sur le radar, un point au centre vaut 0 % et un point au bord 100 %. Le bord, c’est vous : l’accord complet. Vue du dessus, la colonne est le radar.
- Retenu : En mode complet, la colonne montre votre accord avec les candidats classés, affichés dans leur ordre de proximité. Chaque rayon est un sujet. Un point au centre vaut 0 %, un point au bord vaut 100 %.

**133** · `methodology.scoring.placePosition` · écrit par le propriétaire

- Actuel : Quand vous choisissez un, deux ou trois sujets, la vue montre des positions. Chaque réponse aux questions dont ce sujet est le thème principal est orientée vers l’un des deux pôles, selon le sens de la question, puis divisée par 2 : elle va de −1, un pôle, à +1, l’autre pôle. Votre position est la moyenne de ces valeurs. Celle d’un candidat ne compte que les questions auxquelles vous avez répondu et où sa position est connue. Il faut au moins {min} questions ; sinon la position est inconnue.
- Retenu : Quand vous choisissez un à trois sujets, la vue montre les opinions et non l’accord. Chaque réponse est placée entre deux opinions opposées, de −1 à +1. Votre position est la moyenne de vos réponses aux questions dont c’est le sujet principal. Celle d’un candidat est calculée de la même façon, sur les questions où sa position est connue et où vous avez répondu. Il faut au moins {min} questions.

**134** · `methodology.scoring.placeDifference` · accepté

- Actuel : Position et accord ne disent pas la même chose. L’accord compare vos réponses question par question ; la position est une moyenne. Deux personnes peuvent avoir la même position moyenne en ayant répondu différemment. L’accord compte aussi les questions dont le sujet est le thème secondaire, que la position ignore.
- Retenu : Être proche en moyenne ne veut pas dire être d’accord. Deux personnes peuvent avoir la même moyenne en répondant différemment à chaque question. L’accord, lui, compare les réponses une par une. Il compte aussi les questions qui touchent au sujet sans en faire leur sujet principal.

**135** · `methodology.scoring.placeGap` · écrit par le propriétaire

- Actuel : La fiche d’un candidat signale les sujets où vos positions sont bien plus proches que votre accord : la proximité, de 100 % pour deux positions identiques à 0 % pour deux pôles opposés, dépasse l’accord de plus de {gap} points. Elle en donne la cause. Soit des réponses opposées se compensent : sur les questions communes, vos écarts avec le candidat vont dans les deux sens et la moyenne les efface. Soit l’accord est abaissé par des questions liées à d’autres sujets, dont celui-ci n’est que le thème secondaire. Soit votre position compte aussi des questions où celle du candidat est inconnue.
- Retenu : La fiche d’un candidat vous prévient quand vos opinions semblent plus proches que votre proximité réelle, avec plus de {gap} points d’écart. Il y a trois raisons possibles : vos réponses diffèrent mais se compensent dans la moyenne, l’accord compte des questions liées à d’autres sujets, ou la position du candidat est inconnue sur certaines questions.

**136** · `methodology.scoring.placeClosest` · accepté

- Actuel : Le candidat le plus proche est celui dont la position est à la plus petite distance de la vôtre, à vol d’oiseau, tous les sujets choisis pesant autant. Les ex æquo sont tous nommés. À un sujet, seuls les candidats classés sont comparés ; à deux ou trois, tous ceux dont les positions sont connues.
- Retenu : Le candidat le plus proche est celui dont le point est le plus près du vôtre. Tous les sujets choisis comptent autant. En cas d’égalité, tous les noms sont donnés. Avec un seul sujet, seuls les candidats classés sont comparés. Avec deux ou trois, tous ceux dont la position est connue le sont.

## Glossaire, journal et confidentialité

**137** · `glossary.page.description` · écrit par le propriétaire

- Actuel : Définitions des termes techniques employés dans les questions, avec leurs sources institutionnelles.
- Retenu : Définitions des termes techniques employés dans les questions, expliqués avec des sources.

**138** · `glossary.page.intro` · accepté

- Actuel : Ces définitions sont factuelles et neutres. Chacune est sourcée auprès d’une institution et relue avant publication. Elles ne modifient ni les questions, ni le calcul des résultats.
- Retenu : Chaque définition s’appuie sur une source officielle et a été relue. Elle vous aide à comprendre les questions et n’a pas d’effet sur vos résultats.

**139** · `journal.intro` · gardé

- Actuel : Chaque version publiée du jeu de données, de la plus récente à la plus ancienne. Un lien de résultats se rejoue toujours sur la version qui l’a produit.
- Retenu : texte actuel.

**140** · `privacy.description` · écrit par le propriétaire

- Actuel : Ce que radar-2027 mesure, ce qu’il ne mesure jamais et vos droits.
- Retenu : Détails de la politique de confidentialité du site.

**141** · `privacy.intro` · ajusté (« affluence » ne couvrait pas toutes les étapes mesurées et « agrégée » avait disparu, FR-016)

- Actuel : Vos réponses restent dans votre navigateur. Le site mesure seulement, de façon agrégée, combien de visites franchissent chaque étape.
- Retenu : Vos réponses restent dans votre navigateur. Le site mesure seulement combien de visites franchissent chaque étape, avec des statistiques anonymes et agrégées.

**142** · `privacy.measured.intro` · écrit par le propriétaire

- Actuel : Un message est envoyé quand l’une de ces étapes est franchie. Quand l’étape est l’affichage d’une page (accueil, fin du questionnaire, résultats), un second message compte la page vue, sans l’étape, ni le mode, ni la version :
- Retenu : Un évènement anonyme est envoyé à chacune de ces étapes. Un second évènement se déclenche à chaque page vue sur l’accueil, la fin du questionnaire et les résultats. Il ne contient ni l’étape, ni le mode, ni la version des données.

**143** · `privacy.never.body` · accepté

- Actuel : Ni vos réponses, ni vos sujets, ni vos scores ou rangs, ni le lien de vos résultats, ni le titre de la page, ni la langue, ni la page d’où vous venez. Le calcul se fait entièrement dans votre navigateur.
- Retenu : Le site n’envoie pas vos réponses, vos sujets, vos pourcentages, votre classement ou le lien de vos résultats. Il n’envoie pas non plus le titre de la page, votre langue ou la page d’où vous venez. Tout le calcul se fait dans votre navigateur.

**144** · `privacy.service.cookies` · accepté

- Actuel : Aucun cookie n’est déposé et rien n’est enregistré sur votre appareil à des fins de mesure. Cette mesure d’audience est exemptée de consentement : aucun bandeau n’est affiché.
- Retenu : Aucun cookie n’est déposé et rien n’est enregistré sur votre appareil pour cette mesure. Ce type de mesure est dispensé de consentement, c’est pourquoi vous ne voyez pas de bandeau.

**145** · `privacy.optout.body` · ajusté (« évènement » remplace « message », comme au n° 142)

- Actuel : Activez « Ne pas me suivre » ou le signal « Global Privacy Control » dans votre navigateur, ou utilisez un bloqueur : aucun message n’est alors envoyé et le site fonctionne à l’identique.
- Retenu : Activez « Ne pas me suivre » ou « Global Privacy Control » dans votre navigateur, ou utilisez un bloqueur. Le site n’enverra plus aucun évènement et marchera comme avant.

## Exemplarité (pas encore en ligne, à relire par l’avocat)

**146** · `questionnaire.exemplarity.intro` · gardé

- Actuel : {count, plural, one {# question} other {# questions}} sur vos exigences envers les responsables politiques condamnés, visés par une procédure judiciaire ou soutenant une personne condamnée.
- Retenu : texte actuel.

**147** · `questionnaire.exemplarity.outsideScore` · gardé

- Actuel : Vos réponses ne changent ni le classement ni les scores. Elles figurent, comme les autres, dans le lien de vos résultats.
- Retenu : texte actuel.

**148** · `questionnaire.exemplarity.hint` · gardé

- Actuel : Ces questions n’entrent pas dans le calcul de proximité. « Passer » n’exprime aucune exigence.
- Retenu : texte actuel.

**149** · `ui.exemplarityPanel.outsideScore` · écrit par le propriétaire

- Actuel : Cette rubrique n’entre pas dans le calcul de proximité.
- Retenu : Cette rubrique n’entre pas dans le calcul de proximité à un candidat.

**150** · `ui.exemplarityPanel.order` · accepté

- Actuel : Candidats par ordre alphabétique. La même recherche est faite pour chacun.
- Retenu : Les candidats sont classés par ordre alphabétique. Nous avons fait la même recherche pour chacun.

**151** · `ui.exemplarityPanel.currentFacts` · accepté

- Actuel : Les faits affichés sont ceux de la version actuelle des données, et non ceux de la version de ce lien.
- Retenu : Les faits affichés sont les plus récents, même si votre lien est plus ancien.

**152** · `ui.exemplarityPanel.noRequirement` · écrit par le propriétaire

- Actuel : Vos réponses n’expriment aucune exigence : seuls les faits sont affichés.
- Retenu : Vos réponses n’expriment aucune exigence. Nous nous contentons d’afficher des sources factuelles.

**153** · `ui.exemplarityPanel.invite` · accepté

- Actuel : Vos réponses à ces questions, facultatives, font apparaître les faits qui se rapportent à vos exigences.
- Retenu : Vous pouvez répondre à ces questions si vous le souhaitez. Le site vous montrera alors les faits qui correspondent à vos attentes.

## Grille de neutralité et niveaux de preuve

**154** · `gouvernance:neutralityChecklist/no-loaded-term` · écrit par le propriétaire

- Actuel : L'énoncé n'emploie aucun terme connoté ou militant ; le vocabulaire est descriptif et accepté par les partisans comme par les opposants de la mesure.
- Retenu : L’énoncé n’emploie aucun terme connoté ou militant. Le vocabulaire est descriptif et accepté par les partisans comme par les opposants de la mesure.

**155** · `gouvernance:neutralityChecklist/no-presupposition` · accepté

- Actuel : L'énoncé ne présuppose aucun fait contesté et ne contient pas de jugement implicite sur la situation actuelle.
- Retenu : La question ne tient pour acquis aucun fait contesté et ne juge pas la situation actuelle.

**156** · `gouvernance:neutralityChecklist/single-claim` · accepté

- Actuel : L'énoncé porte une seule proposition, sans conjonction qui en combinerait deux, et sans double négation.
- Retenu : La question porte sur une seule mesure. Elle n’en réunit pas deux avec « et », et n’emploie pas de double négation.

**157** · `gouvernance:neutralityChecklist/both-ends-defensible` · gardé

- Actuel : Les deux extrémités de l'échelle (pas du tout d'accord, tout à fait d'accord) correspondent à des positions effectivement défendues dans le débat public.
- Retenu : texte actuel.

**158** · `gouvernance:evidenceLevels/programme` · accepté

- Actuel : Le programme officiel de la candidature pour 2027, publié par la candidate ou le candidat ou son équipe de campagne.
- Retenu : Le programme officiel pour 2027, publié par le candidat ou son équipe de campagne.

**159** · `gouvernance:evidenceLevels/livre_plateforme` · écrit par le propriétaire

- Actuel : Un livre signé, une plateforme programmatique ou un document thématique publié par la candidate ou le candidat ou son mouvement.
- Retenu : Un livre signé par le candidat, ou un texte de propositions publié par lui ou par son mouvement.

**160** · `gouvernance:evidenceLevels/declaration_vote` · accepté

- Actuel : Une déclaration publique datée (discours, entretien, débat, publication) ou un vote enregistré de la candidate ou du candidat.
- Retenu : Une déclaration publique datée (discours, entretien, débat, publication) ou un vote enregistré du candidat.

## Glossaire : définitions

**161** · `glossaire:aide-publique-developpement` · ajusté (nouvelle rédaction demandée ; sources remplacées à la relecture)

- Actuel : Financements publics, dons ou prêts à conditions favorables, destinés au développement économique et à l'amélioration du niveau de vie des pays en développement. Son niveau est exprimé en part du revenu national brut ; l'objectif fixé par les Nations unies est de 0,7 %.
- Retenu : Argent que la France donne, ou prête à un taux avantageux, pour aider des pays en développement. L’ONU demande aux pays riches d’y consacrer 0,7 % de leur revenu national chaque année.

**162** · `glossaire:article-49-3` · accepté

- Actuel : Procédure par laquelle le Premier ministre engage la responsabilité du Gouvernement sur un texte : celui-ci est considéré comme adopté sans vote, sauf si une motion de censure est votée par l'Assemblée nationale.
- Retenu : Procédure qui permet au Premier ministre de faire adopter un texte sans vote. Le texte est adopté, sauf si l’Assemblée nationale vote une motion de censure, qui renverse le Gouvernement.

**163** · `glossaire:artificialisation-des-sols` · ajusté à la relecture (la source parle d’une partie des fonctions du sol)

- Actuel : Altération durable des fonctions écologiques d'un sol (biologiques, hydriques, climatiques) et de son potentiel agronomique par son occupation ou son usage, par exemple par l'urbanisation d'espaces naturels, agricoles ou forestiers.
- Retenu : Transformation d’un sol naturel, agricole ou forestier, par exemple par des constructions ou des routes, qui réduit durablement sa capacité à absorber l’eau, à stocker du carbone ou à faire pousser des plantes.

**164** · `glossaire:comparution-immediate` · accepté

- Actuel : Procédure pénale qui permet de faire juger par le tribunal correctionnel, dès la fin de sa garde à vue et sous certaines conditions, une personne poursuivie pour certains délits.
- Retenu : Procédure qui permet de juger une personne juste après sa garde à vue, pour certains délits et sous certaines conditions.

**165** · `glossaire:dissuasion-nucleaire` · accepté

- Actuel : Stratégie qui vise à protéger un État contre toute agression d'origine étatique contre ses intérêts vitaux, en faisant redouter à l'agresseur potentiel des dommages inacceptables, grâce à la possession d'armes nucléaires.
- Retenu : Fait de posséder l’arme nucléaire pour décourager un autre État d’attaquer. L’agresseur risquerait des dommages inacceptables s’il s’en prenait aux intérêts vitaux du pays.

**166** · `glossaire:droit-du-sol` · accepté

- Actuel : Principe qui permet d'attribuer la nationalité française en raison de la naissance d'un enfant en France, et éventuellement de celle d'un de ses parents. Le droit français le combine avec le droit du sang, qui l'attribue par filiation.
- Retenu : Règle qui permet de devenir français parce qu’on est né en France, sous certaines conditions. Elle s’ajoute au droit du sang : un enfant est français si l’un de ses parents l’est.

**167** · `glossaire:produit-interieur-brut` · ajusté à la relecture (le PIB additionne des valeurs ajoutées, pas toute la production)

- Actuel : Indicateur qui mesure la richesse créée par l'ensemble des agents, privés et publics, sur le territoire national pendant une période donnée, notamment comme la somme des valeurs ajoutées.
- Retenu : Valeur des richesses créées dans le pays pendant une période, en général un an. Il sert à mesurer la taille de l’économie.

**168** · `glossaire:scrutin-proportionnel` · gardé

- Actuel : Mode de scrutin de liste dans lequel les sièges sont répartis entre les listes en fonction du nombre de voix obtenues par chacune, à la différence du scrutin majoritaire, qui élit le ou les candidats arrivés en tête.
- Retenu : texte actuel.

**169** · `glossaire:franchise-medicale` · gardé

- Actuel : Somme déduite des remboursements de l'Assurance maladie sur les médicaments, les actes paramédicaux et les transports sanitaires, dans la limite d'un plafond annuel par personne.
- Retenu : texte actuel.

**170** · `glossaire:zone-faibles-emissions` · gardé

- Actuel : Zone où la circulation des véhicules les plus polluants est restreinte, selon des modalités définies par la collectivité, afin d'améliorer la qualité de l'air.
- Retenu : texte actuel.

## Questions (seule la 171 est reformulée, après relecture des positions)

**171** · `question:democratie-champ-referendum-inchange` · accepté

- Actuel : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
- Retenu : Un référendum doit pouvoir porter sur n’importe quel sujet qui relève de la loi, y compris ceux qui en sont exclus aujourd’hui.

**172** · `question:numerique-logiciels-libres-administration` · gardé

- Actuel : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
- Retenu : texte actuel.

**173** · `question:travail-duree-travail-accord-entreprise` · gardé

- Actuel : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
- Retenu : texte actuel.

## Textes ajoutés par l’agent

Textes absents de la relecture qui employaient un mot ou une tournure écartés par la charte.

**174** · `ui.coverageList.coverageLabel` · ajusté (« Couverture » reste, car le n° 117 emploie ce mot et ce libellé dit ce qu’il désigne)

- Actuel : Couverture des questions : {percent} %
- Retenu : Couverture : position connue sur {percent} % des questions

**175** · `ui.questionCard.themes` · ajusté (vocabulaire)

- Actuel : Thèmes de la question
- Retenu : Sujets de la question

**176** · `ui.themeScoreList.others` · ajusté (vocabulaire)

- Actuel : Autres thèmes
- Retenu : Autres sujets

**177** · `ui.comparisonTable.theme` · ajusté (vocabulaire)

- Actuel : Thème
- Retenu : Sujet

**178** · `ui.radarChart.axes` · ajusté (vocabulaire)

- Actuel : Thèmes du radar
- Retenu : Sujets du radar

**179** · `ui.radarChart.theme` · ajusté (vocabulaire)

- Actuel : Thème
- Retenu : Sujet

**180** · `methodology.selection.coverage` · ajusté (vocabulaire)

- Actuel : Chaque thème reçoit au moins {short, plural, one {# question} other {# questions}} en mode court et {full, plural, one {# question} other {# questions}} en mode complet, que vous l’ayez choisi comme sujet clé ou non, tant qu’il compte assez d’enjeux différents.
- Retenu : Chaque sujet reçoit au moins {short, plural, one {# question} other {# questions}} en mode court et {full, plural, one {# question} other {# questions}} en mode complet, que vous l’ayez choisi comme sujet clé ou non, tant qu’il compte assez de mesures différentes.

**181** · `methodology.selection.priorities` · ajusté (vocabulaire)

- Actuel : Les sujets clés que vous choisissez reçoivent davantage de questions, sans retirer aux autres thèmes leur part minimale. Dans un thème, les questions retenues sont celles qui départagent le mieux les candidats.
- Retenu : Les sujets clés que vous choisissez reçoivent davantage de questions, sans retirer aux autres sujets leur part minimale. Dans un sujet, les questions retenues sont celles qui départagent le mieux les candidats.

**182** · `methodology.coverage.priorities` · ajusté (vocabulaire)

- Actuel : Les sujets clés que vous choisissez reçoivent davantage de questions, sans retirer aux autres thèmes leur part minimale. Dans un thème, les questions retenues sont d’abord celles pour lesquelles la position du plus grand nombre de candidats est connue, puis celles qui départagent le mieux les candidats.
- Retenu : Les sujets clés que vous choisissez reçoivent davantage de questions, sans retirer aux autres sujets leur part minimale. Dans un sujet, les questions retenues sont d’abord celles pour lesquelles la position du plus grand nombre de candidats est connue, puis celles qui départagent le mieux les candidats.

**183** · `methodology.themes.title` · ajusté (vocabulaire)

- Actuel : Thèmes
- Retenu : Sujets

**184** · `methodology.scoring.exampleA` · ajusté (vocabulaire et tournures, mêmes valeurs)

- Actuel : Exemple A — un sujet clé (économie, deux questions) et un autre thème (santé). Accords 1/2 et 0 sur l’économie, 1 sur la santé ; la quatrième question, à position inconnue, est exclue. Économie {economie} %, santé non calculable (une seule question exploitable), score global {global} %, couverture {coverage} %, bande « {band} ».
- Retenu : Exemple A : un sujet clé (économie, deux questions) et un autre sujet (santé). Les accords valent 1/2 et 0 sur l’économie, puis 1 sur la santé. La quatrième question ne compte pas, car la position du candidat est inconnue. L’économie obtient {economie} %. La santé n’a pas assez de données, avec une seule question qui compte. Le score global est de {global} % et la position du candidat est connue sur {coverage} % des questions. Il est « {band} ».

**185** · `methodology.scoring.exampleB` · ajusté (vocabulaire et tournures, mêmes valeurs)

- Actuel : Exemple B — un sujet clé à accord nul, deux autres thèmes à accord parfait. Score pondéré {weighted} %, score sur les sujets clés {priority} %, score global {global} % : le plafond s’applique, bande « {band} ».
- Retenu : Exemple B : un sujet clé à accord nul et deux autres sujets à accord parfait. Le score pondéré est de {weighted} % et le score sur les sujets clés de {priority} %. Le score global est le plus petit des deux, soit {global} %. Le candidat est « {band} ».

**186** · `results.candidate.othersGroup` · ajusté (vocabulaire)

- Actuel : Autres thèmes
- Retenu : Autres sujets

**187** · `privacy.measured.fieldsIntro` · ajusté (« évènement » remplace « message », comme au n° 142)

- Actuel : Un message contient au plus :
- Retenu : Un évènement contient au plus :

**188** · `privacy.service.ip` · ajusté (tournure : une phrase par idée, sans point-virgule)

- Actuel : Comme pour toute requête, le service reçoit votre adresse IP et l’identification de votre navigateur. Il s’en sert pour déduire une localisation approximative (pays, région, ville) et pour calculer un identifiant anonyme dont la clé change chaque mois. L’adresse IP n’est pas enregistrée dans les statistiques ; elle peut figurer dans les journaux techniques et de sécurité du service.
- Retenu : Comme pour toute requête, le service reçoit votre adresse IP et l’identification de votre navigateur. Il s’en sert pour déduire une localisation approximative (pays, région, ville) et pour calculer un identifiant anonyme dont la clé change chaque mois. L’adresse IP n’est pas enregistrée dans les statistiques. Elle peut figurer dans les journaux techniques et de sécurité du service.
