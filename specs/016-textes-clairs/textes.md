# Textes proposés, phrase par phrase

Relecture complète des 581 textes de l'interface (`src/i18n/messages/fr.json`), du glossaire et des règles publiées, faite le 2026-12-26. 173 textes sont proposés au changement. Les autres ont été relus et gardés.

**Statut : à valider par le propriétaire.** Seuls les textes acceptés seront appliqués. Le numéro sert de référence pour les décisions.

Défauts : « pas clair » (mot ou phrase qu'un visiteur ne comprend pas), « tournure » (phrase qui sonne comme un texte généré), « vocabulaire » (mot à unifier). Les définitions réécrites devront être comparées à leur source avant publication. Les questions reformulées demandent une relecture des positions (018, FR-019 et FR-020).

## Accueil

**1** · `home.description` · tournure

- Actuel : Comparez vos réponses aux positions des candidats à la présidentielle 2027, en donnant plus de poids aux sujets qui comptent pour vous.
- Proposé : Répondez au questionnaire et voyez de quels candidats à la présidentielle 2027 vous êtes le plus proche. Les sujets que vous choisissez comptent davantage.

**2** · `home.lead` · tournure

- Actuel : radar-2027 compare vos réponses aux positions des candidats à la présidentielle 2027, en donnant plus de poids aux sujets qui comptent pour vous.
- Proposé : Répondez à des questions sur les grands sujets de la présidentielle 2027. Le site compare vos réponses aux positions publiques des candidats et montre de qui vous êtes le plus proche. Les sujets que vous choisissez comptent davantage.

**3** · `home.privacy` · tournure

- Actuel : Tout est calculé dans votre navigateur : aucune réponse n’est envoyée à un serveur.
- Proposé : Vos réponses restent sur votre appareil. Elles ne sont envoyées nulle part.

**4** · `home.methodology` · pas clair

- Actuel : Comment sont choisis les thèmes, les questions et les candidats
- Proposé : Voir comment nous choisissons les questions et vérifions les positions

**5** · `home.resume.versionChanged` · pas clair

- Actuel : Les questions ont été mises à jour depuis votre dernière visite : ce questionnaire ne peut pas être repris tel quel. Vous pouvez le recommencer ou l’effacer.
- Proposé : Les questions ont changé depuis votre dernière visite. Vous ne pouvez pas reprendre ce questionnaire, mais vous pouvez en commencer un nouveau.

**6** · `results.meta.title` · vocabulaire

- Actuel : Mes affinités avec les candidats à la présidentielle 2027
- Proposé : De quels candidats à la présidentielle 2027 suis-je proche ?

**7** · `results.meta.description` · tournure

- Actuel : Comparez vos réponses aux positions des candidats, en donnant plus de poids aux sujets qui comptent pour vous.
- Proposé : Répondez au questionnaire et comparez vos réponses aux positions des candidats. Les sujets que vous choisissez comptent davantage.

## Choix des sujets et du mode

**8** · `questionnaire.themes.explain` · pas clair

- Actuel : Vos sujets clés pèsent trois fois plus que les autres dans le calcul, et un candidat ne peut pas obtenir un score global supérieur à son score sur ces sujets.
- Proposé : Vos sujets clés comptent trois fois plus que les autres. Si vous êtes en désaccord avec un candidat sur ces sujets, son pourcentage reste bas, même si vous êtes d’accord avec lui sur le reste.

**9** · `ui.themePicker.maxReached` · pas clair

- Actuel : Vous avez atteint le maximum de {max} sujets.
- Proposé : Vous avez déjà choisi {max} sujets, le maximum. Retirez-en un pour en choisir un autre.

**10** · `ui.themePicker.minNotReached` · tournure

- Actuel : Choisissez encore {missing, plural, one {# sujet} other {# sujets}} (minimum {min}).
- Proposé : {missing, plural, one {Choisissez encore # sujet.} other {Choisissez encore # sujets.}} Il en faut au moins {min}.

**11** · `questionnaire.mode.title` · pas clair

- Actuel : Choisissez votre mode
- Proposé : Combien de temps avez-vous ?

**12** · `questionnaire.mode.legend` · pas clair

- Actuel : Mode du questionnaire
- Proposé : Longueur du questionnaire

**13** · `ui.modeChoice.short.detail` · tournure

- Actuel : Deux questions par thème, les mêmes pour tout le monde.
- Proposé : Deux questions par sujet. Tout le monde répond aux mêmes.

**14** · `ui.modeChoice.full.detail` · pas clair

- Actuel : Tous les thèmes sont détaillés.
- Proposé : Plus de questions sur chaque sujet, pour un résultat plus détaillé.

## Questionnaire

**15** · `questionnaire.noVersion` · pas clair

- Actuel : Le questionnaire n’est pas encore disponible : aucune version des questions n’est publiée.
- Proposé : Le questionnaire n’est pas encore disponible. Revenez bientôt.

**16** · `questionnaire.loadError` · pas clair

- Actuel : Les questions n’ont pas pu être chargées. Vérifiez votre connexion puis réessayez.
- Proposé : Les questions ne se sont pas chargées. Vérifiez votre connexion, puis réessayez.

**17** · `questionnaire.questions.hint` · pas clair

- Actuel : « Neutre / sans avis » compte comme une réponse au milieu de l’échelle ; « Passer » retire la question du calcul.
- Proposé : « Neutre » veut dire que votre avis se situe entre les deux. Si vous n’avez pas d’avis ou si la question vous semble obscure, passez-la : elle ne comptera pas.

**18** · `ui.likert.neutral` · pas clair

- Actuel : Neutre / sans avis
- Proposé : Neutre

**19** · `ui.likert.skip` · pas clair

- Actuel : Passer cette question
- Proposé : Sans avis, passer la question

**20** · `questionnaire.questions.storageUnavailable` · tournure

- Actuel : Votre navigateur ne permet pas de conserver votre progression : si vous quittez cette page, vos réponses seront perdues.
- Proposé : Votre navigateur bloque l’enregistrement. Si vous quittez cette page, vous perdrez vos réponses.

**21** · `questionnaire.confirm.change.description` · pas clair

- Actuel : L’ordre des questions dépend de vos sujets clés, et leur liste du mode : vos réponses en cours seront perdues.
- Proposé : Si vous changez de sujets ou de mode, le questionnaire recommence et vos réponses sont perdues.

**22** · `questionnaire.confirm.restart.description` · pas clair

- Actuel : Vos réponses en cours seront effacées de cet appareil.
- Proposé : Vos réponses seront effacées et vous repartirez de la première question.

**23** · `questionnaire.confirm.clear.description` · tournure

- Actuel : Toutes les données du questionnaire seront supprimées de cet appareil. Rien n’a jamais été envoyé ailleurs.
- Proposé : Vos réponses et vos choix seront effacés de cet appareil.

**24** · `questionnaire.end.intro` · pas clair

- Actuel : Voici le nombre de réponses données pour chacun de vos sujets clés.
- Proposé : Voici combien de questions vous avez traitées pour chacun de vos sujets clés.

**25** · `questionnaire.end.warning.title` · pas clair

- Actuel : Résultat peu fiable sur certains sujets
- Proposé : Certains sujets ont trop peu de réponses

**26** · `questionnaire.end.warning.description` · pas clair

- Actuel : Vous avez répondu à moins de {min} questions sur : {themes}. Le score de ces sujets ne pourra pas être calculé. Vous pouvez revenir compléter vos réponses ou afficher vos résultats malgré tout.
- Proposé : Vous avez répondu à moins de {min} questions sur : {themes}. Ces sujets n’auront pas de résultat. Vous pouvez compléter vos réponses ou voir vos résultats tels quels.

**27** · `ui.answerSummary.unreliable` · pas clair

- Actuel : Trop peu de réponses pour un score fiable (minimum {min})
- Proposé : Pas assez de réponses. Il en faut au moins {min}.

## Résultats : classement

**28** · `results.loading` · tournure

- Actuel : Calcul de vos résultats…
- Proposé : Nous calculons vos résultats…

**29** · `results.header.cap` · pas clair

- Actuel : Votre score global avec un candidat ne dépasse jamais votre accord avec lui sur vos sujets clés.
- Proposé : Vos sujets clés passent en premier. Si vous êtes en désaccord avec un candidat sur ces sujets, son pourcentage reste bas, même si vous êtes d’accord avec lui sur le reste.

**30** · `results.header.methodology` · tournure

- Actuel : Comprendre le calcul
- Proposé : Voir comment le calcul est fait

**31** · `results.band.very-aligned` · vocabulaire

- Actuel : très aligné
- Proposé : très proche

**32** · `results.band.rather-aligned` · vocabulaire

- Actuel : plutôt aligné
- Proposé : plutôt proche

**33** · `results.band.mixed` · vocabulaire

- Actuel : mitigé
- Proposé : partagé

**34** · `results.ranking.noneTitle` · pas clair

- Actuel : Aucun candidat ne dispose d’assez de données
- Proposé : Aucun candidat ne peut être classé

**35** · `results.ranking.noneBody` · tournure

- Actuel : Avec vos réponses actuelles, aucun candidat n’a assez de positions connues pour être classé. Répondez à davantage de questions pour obtenir un classement.
- Proposé : Nous connaissons trop peu de positions des candidats sur les questions auxquelles vous avez répondu. Répondez à d’autres questions pour obtenir un classement.

**36** · `results.insufficient.title` · pas clair

- Actuel : Données insuffisantes
- Proposé : Candidats non classés

**37** · `results.insufficient.intro` · tournure

- Actuel : Ces candidats n’ont pas assez de positions publiques sourcées sur les questions auxquelles vous avez répondu pour recevoir un rang ni un score global. Ce n’est pas un jugement : la même règle s’applique à tous.
- Proposé : Nous n’avons pas trouvé assez de positions publiques de ces candidats sur les questions auxquelles vous avez répondu. La même règle s’applique à tous.

**38** · `results.insufficient.methodology` · tournure

- Actuel : Voir la règle dans la méthodologie
- Proposé : Lire la règle

**39** · `ui.insufficientList.status` · pas clair

- Actuel : données insuffisantes
- Proposé : non classé

**40** · `ui.insufficientList.coverage` · pas clair

- Actuel : Couverture : {percent} % des questions
- Proposé : Position connue sur {percent} % des questions

**41** · `ui.rankingList.compareDisabled` · tournure

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Proposé : Vous pouvez comparer quatre candidats au plus. Retirez-en un pour en ajouter un autre.

**42** · `results.withdrawn` · vocabulaire

- Actuel : ne se présente plus
- Proposé : n’est plus candidat

## Résultats : fiche d’un candidat et comparaison

**43** · `results.candidate.insufficient` · tournure

- Actuel : Données insuffisantes : ce candidat n’est pas classé.
- Proposé : Ce candidat n’est pas classé, car nous connaissons trop peu de ses positions.

**44** · `results.candidate.themes` · vocabulaire

- Actuel : Scores par thème
- Proposé : Votre accord, sujet par sujet

**45** · `results.candidate.questions` · pas clair

- Actuel : Détail par question
- Proposé : Vos réponses et ses positions

**46** · `results.candidate.detailLoading` · tournure

- Actuel : Chargement des citations et des sources…
- Proposé : Nous chargeons les citations et les sources…

**47** · `results.candidate.detailError` · tournure

- Actuel : Les citations et sources n’ont pas pu être chargées. Les chiffres ci-dessus restent valables.
- Proposé : Les citations et les sources ne se sont pas chargées. Les pourcentages affichés sont corrects.

**48** · `ui.themeScoreList.undefined` · pas clair

- Actuel : non calculable
- Proposé : pas assez de données

**49** · `ui.themeScoreList.coverage` · pas clair

- Actuel : {known, plural, one {# position connue} other {# positions connues}} sur {answered, plural, one {# question répondue} other {# questions répondues}}
- Proposé : {known, plural, one {Sa position est connue sur # question} other {Sa position est connue sur # questions}}. Vous avez répondu à {answered, plural, one {# question} other {# questions}}.

**50** · `ui.questionDetail.unknown` · pas clair

- Actuel : inconnue
- Proposé : position inconnue

**51** · `ui.questionDetail.unknownNote` · tournure

- Actuel : Cette question n’entre pas dans le calcul pour ce candidat.
- Proposé : Nous ne connaissons pas sa position. Cette question ne compte pas pour ce candidat.

**52** · `ui.questionDetail.quoteMissing` · tournure

- Actuel : Citation indisponible.
- Proposé : Nous n’avons pas de citation à afficher.

**53** · `ui.questionDetail.error` · tournure

- Actuel : Citation et source indisponibles.
- Proposé : La citation et la source ne se sont pas chargées.

**54** · `ui.comparisonTable.global` · vocabulaire

- Actuel : Score global
- Proposé : Accord global

**55** · `ui.comparisonTable.insufficient` · pas clair

- Actuel : données insuffisantes
- Proposé : non classé

**56** · `ui.comparisonTable.undefined` · pas clair

- Actuel : non calculable
- Proposé : pas assez de données

**57** · `results.compare.detailIntro` · tournure

- Actuel : Ouvrez un thème pour voir la position de chaque candidat, sa source, et signaler une erreur.
- Proposé : Ouvrez un sujet pour lire la position de chaque candidat et sa source. Vous pouvez aussi y signaler une erreur.

**58** · `results.compare.intro` · tournure

- Actuel : Sélectionnez de 2 à 4 candidats avec « Comparer », puis ouvrez la comparaison.
- Proposé : Choisissez de 2 à 4 candidats avec le bouton « Comparer ».

**59** · `results.compare.limit` · tournure

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Proposé : Vous pouvez comparer quatre candidats au plus. Retirez-en un pour en ajouter un autre.

## Partage, liens et erreurs

**60** · `results.share.explain` · tournure

- Actuel : Le lien contient vos réponses, encodées après le signe #. Elles ne sont envoyées à aucun serveur : seule la personne qui ouvre le lien les voit.
- Proposé : Ce lien contient vos réponses. Toute personne à qui vous l’envoyez pourra les voir. Le site, lui, ne les reçoit pas.

**61** · `ui.sharePanel.manualHint` · tournure

- Actuel : La copie automatique n’est pas disponible : sélectionnez le lien ci-dessous et copiez-le.
- Proposé : La copie automatique ne marche pas sur ce navigateur. Sélectionnez le lien ci-dessous et copiez-le.

**62** · `results.modify.confirm.description` · pas clair

- Actuel : Un autre questionnaire est enregistré sur cet appareil. Le remplacer par les réponses de ces résultats l’effacera.
- Proposé : Un autre questionnaire est déjà en cours sur cet appareil. Si vous continuez, il sera effacé et remplacé par ces réponses.

**63** · `results.modify.storageUnavailable` · tournure

- Actuel : Votre navigateur ne permet pas de conserver vos réponses : le questionnaire démarrera sans les vôtres.
- Proposé : Votre navigateur bloque l’enregistrement. Le questionnaire va recommencer sans vos réponses.

**64** · `results.prior.title` · pas clair

- Actuel : Données d’une version antérieure
- Proposé : Ces résultats datent d’une ancienne version

**65** · `results.prior.warning` · tournure

- Actuel : Résultats calculés avec les données du {date} ; des données plus récentes existent.
- Proposé : Ils ont été calculés avec les données du {date}. Elles ont changé depuis.

**66** · `results.prior.redo` · pas clair

- Actuel : Refaire le questionnaire avec les données actuelles
- Proposé : Refaire le questionnaire à jour

**67** · `results.empty.body` · tournure

- Actuel : Cette page affiche les résultats d’un questionnaire. Répondez au questionnaire pour obtenir les vôtres.
- Proposé : Pour voir vos résultats, répondez d’abord au questionnaire.

**68** · `results.invalid.title` · pas clair

- Actuel : Ce lien est incomplet ou invalide
- Proposé : Ce lien ne marche pas

**69** · `results.invalid.body` · tournure

- Actuel : Il a peut-être été tronqué ou modifié lors de sa copie. Aucun résultat ne peut être affiché à partir de ce lien.
- Proposé : Il a sans doute été coupé ou modifié quand il a été copié. Demandez à la personne de vous l’envoyer à nouveau.

**70** · `results.unknownVersion.title` · pas clair

- Actuel : Ce lien vient d’une version plus récente du site
- Proposé : Votre page n’est pas à jour

**71** · `results.unknownVersion.body` · tournure

- Actuel : Rechargez la page pour obtenir la dernière version : votre lien est conservé.
- Proposé : Rechargez la page pour ouvrir ce lien. Vous ne le perdrez pas.

**72** · `results.error.title` · pas clair

- Actuel : Les données n’ont pas pu être chargées
- Proposé : Les résultats ne se sont pas chargés

**73** · `results.error.body` · tournure

- Actuel : Vérifiez votre connexion puis réessayez. Aucun résultat n’est affiché tant que les données ne sont pas disponibles.
- Proposé : Vérifiez votre connexion, puis réessayez.

## Radar et place parmi les candidats

**74** · `ui.radarChart.missingAxis` · vocabulaire

- Actuel : données insuffisantes
- Proposé : pas assez de données

**75** · `ui.radarChart.summary` · vocabulaire

- Actuel : {name} : le plus proche de vous sur {closest} ({max}), le plus éloigné sur {farthest} ({min}).
- Proposé : {name} : votre accord est le plus fort sur {closest} ({max}) et le plus faible sur {farthest} ({min}).

**76** · `ui.radarChart.summaryFlat` · vocabulaire

- Actuel : {name} : même proximité sur tous les thèmes calculables ({percent}).
- Proposé : {name} : votre accord est le même sur tous les sujets ({percent}).

**77** · `ui.radarChart.summaryNone` · vocabulaire

- Actuel : {name} : données insuffisantes sur tous les thèmes.
- Proposé : {name} : nous n’avons pas assez de données pour calculer votre accord.

**78** · `ui.radarChart.missing` · vocabulaire

- Actuel : Données insuffisantes : {themes}.
- Proposé : Sujets sans assez de données : {themes}.

**79** · `ui.radarChart.reading` · tournure

- Actuel : Plus un point est loin du centre, plus vous êtes proches sur ce thème. ★ : sujet clé.
- Proposé : Plus un point est proche du bord, plus vous êtes d’accord avec le candidat sur ce sujet. L’étoile ★ signale vos sujets clés.

**80** · `ui.radarChart.gap` · tournure

- Actuel : Un trait fin pointillé enjambe un thème sans données suffisantes : il n’indique aucune valeur.
- Proposé : Un trait pointillé passe par-dessus un sujet pour lequel nous n’avons pas assez de données.

**81** · `ui.radarChart.tableCaption` · vocabulaire

- Actuel : Proximité par thème
- Proposé : Votre accord avec chaque candidat, par sujet

**82** · `results.radar.rankingTitle` · vocabulaire

- Actuel : {count, plural, one {Votre proximité avec le premier candidat} other {Votre proximité avec les # premiers candidats}}
- Proposé : {count, plural, one {Votre accord avec le premier candidat} other {Votre accord avec les # premiers candidats}}

**83** · `ui.place.agreementReading` · tournure

- Actuel : Cette vue montre votre accord avec chaque candidat, sujet par sujet : 0 % au centre, 100 % au bord.
- Proposé : Cette vue montre votre accord avec chaque candidat, sujet par sujet. Un point au centre vaut 0 %, un point au bord vaut 100 %.

**84** · `ui.place.positionReading.one` · tournure

- Actuel : Cette vue montre les positions, et non l’accord : où se place chaque candidat entre les deux pôles du sujet « {subjects} », et où vous vous situez.
- Proposé : Cette vue montre où se place chaque candidat sur « {subjects} », entre les deux opinions opposées, et où vous vous placez. Les pourcentages d’accord n’y figurent pas.

**85** · `ui.place.positionReading.several` · tournure

- Actuel : Cette vue compare les positions, et non l’accord, sur ces sujets : {subjects}. Plus un candidat est près de vous, plus vos positions se ressemblent.
- Proposé : Cette vue montre où se placent les candidats sur ces sujets : {subjects}. Plus un candidat est près de vous, plus vos opinions se ressemblent.

**86** · `ui.place.subjects.full` · tournure

- Actuel : Trois sujets au plus : retirez-en un pour en choisir un autre.
- Proposé : Vous pouvez croiser trois sujets au plus. Retirez-en un pour en choisir un autre.

**87** · `ui.place.subjects.blocked` · pas clair

- Actuel : Trop peu de réponses pour vous situer, sujets non croisables : {subjects}.
- Proposé : Vous avez trop peu répondu sur ces sujets pour les croiser : {subjects}.

**88** · `ui.place.candidates.limit` · tournure

- Actuel : Quatre candidats au plus : retirez-en un pour en ajouter un autre.
- Proposé : Vous pouvez afficher quatre candidats au plus. Retirez-en un pour en ajouter un autre.

**89** · `ui.place.candidates.last` · tournure

- Actuel : Au moins un candidat reste affiché : ajoutez-en un autre avant de retirer celui-ci.
- Proposé : Il faut garder au moins un candidat affiché. Ajoutez-en un autre avant de retirer celui-ci.

**90** · `ui.place.legend.edge` · tournure

- Actuel : Vous : accord complet
- Proposé : Au bord : vous êtes d’accord sur tout

**91** · `ui.place.legend.gap` · pas clair

- Actuel : Sujet sans données suffisantes, enjambé
- Proposé : Sujet sans assez de données

**92** · `ui.place.cross.empty` · tournure

- Actuel : {subjects, plural, one {Aucun candidat classé n’a de position connue sur ce sujet.} other {Aucun candidat n’a de position connue sur ces sujets à la fois. Retirez-en un.}}
- Proposé : {subjects, plural, one {Nous ne connaissons la position d’aucun candidat classé sur ce sujet.} other {Nous ne connaissons la position d’aucun candidat sur tous ces sujets à la fois. Retirez-en un.}}

**93** · `ui.place.sheet.ranked` · vocabulaire

- Actuel : Rang {rank} · score global {percent}
- Proposé : Rang {rank} · {percent} d’accord

**94** · `ui.place.sheet.noAgreement` · vocabulaire

- Actuel : Accord non calculable
- Proposé : Pas assez de données

**95** · `ui.place.sheet.gap.opposed-answers` · pas clair

- Actuel : Des réponses opposées se compensent dans cette moyenne.
- Proposé : Vos opinions semblent proches en moyenne, mais vous répondez différemment à plusieurs questions.

**96** · `ui.place.sheet.gap.secondary-questions` · pas clair

- Actuel : L’accord compte aussi des questions liées à d’autres sujets.
- Proposé : Le pourcentage d’accord compte aussi des questions qui touchent à d’autres sujets.

**97** · `ui.place.sheet.gap.unknown-positions` · pas clair

- Actuel : Votre position compte aussi des questions où celle de {name} est inconnue.
- Proposé : Vous avez répondu à des questions où la position de {name} est inconnue.

**98** · `ui.place.noRadar` · pas clair

- Actuel : Trop peu de sujets calculables pour tracer le radar de ces candidats.
- Proposé : Nous n’avons pas assez de données pour tracer le radar de ces candidats.

**99** · `ui.positionTable.noAgreement` · vocabulaire

- Actuel : accord non calculable
- Proposé : pas assez de données

## Méthodologie : données et questions

**100** · `methodology.description` · tournure

- Actuel : Comment radar-2027 choisit ses thèmes, ses questions et ses candidats, et comment chaque position est sourcée puis relue.
- Proposé : Comment nous choisissons les sujets, les questions et les candidats, et comment nous vérifions chaque position.

**101** · `methodology.intro` · tournure

- Actuel : radar-2027 compare vos réponses aux positions des candidats. Cette page décrit les règles appliquées à toutes les données, de manière identique pour chaque candidat.
- Proposé : Cette page explique comment le site est fait : d’où viennent les positions, comment les questions sont choisies et comment le calcul marche. Les règles sont les mêmes pour tous les candidats.

**102** · `methodology.rules.title` · pas clair

- Actuel : Règles appliquées aux données
- Proposé : Comment nous vérifions les positions

**103** · `methodology.rules.traceability` · tournure

- Actuel : Chaque position publiée renvoie à au moins une source datée et à une citation retrouvée mot pour mot dans le texte de cette source.
- Proposé : Chaque position s’appuie sur au moins une source datée. La citation affichée est copiée mot pour mot depuis cette source.

**104** · `methodology.rules.review` · tournure

- Actuel : Chaque position est relue par une personne différente de celle qui l’a saisie, et chaque question par une personne différente de celle qui l’a rédigée.
- Proposé : Chaque position est relue par une autre personne que celle qui l’a saisie. C’est aussi le cas des questions.

**105** · `methodology.rules.draft` · tournure

- Actuel : Une position non relue, contestée ou sans source n’est jamais publiée : elle compte comme inconnue.
- Proposé : Une position sans source, contestée ou pas encore relue n’est pas publiée. Le site la considère comme inconnue.

**106** · `methodology.rules.versioned` · tournure

- Actuel : Les données sont publiées par versions numérotées qui ne changent plus une fois publiées ; un lien de résultat se rejoue toujours sur sa propre version.
- Proposé : Chaque mise à jour des données porte un numéro. Un lien de résultats garde toujours les données du jour où il a été créé.

**107** · `methodology.selection.subject` · pas clair

- Actuel : Chaque question porte sur un enjeu précis, par exemple l’âge légal de départ à la retraite. Un questionnaire ne contient jamais deux questions du même enjeu, même quand elles relèvent de thèmes différents.
- Proposé : Deux questions du même questionnaire ne portent jamais sur le même point. Il n’y a par exemple qu’une seule question sur l’âge de départ à la retraite.

**108** · `methodology.selection.common` · pas clair

- Actuel : En mode court, chaque thème reçoit {short, plural, one {# question} other {# questions}}, et la liste est la même pour tout le monde. En mode complet, chaque thème reçoit au moins {full, plural, one {# question} other {# questions}}, tant qu’il compte assez d’enjeux différents.
- Proposé : En mode court, tout le monde répond aux mêmes questions, {short, plural, one {# par sujet} other {# par sujet}}. En mode complet, il y a au moins {full, plural, one {# question} other {# questions}} par sujet quand nous en avons assez.

**109** · `methodology.coverage.title` · pas clair

- Actuel : Questions renseignées en priorité
- Proposé : Pourquoi ces questions plutôt que d’autres

**110** · `methodology.coverage.common` · pas clair

- Actuel : Les sujets clés que vous choisissez ne changent pas les questions du mode court : ils changent leur ordre et leur poids dans le score. Dans un thème, les questions retenues sont d’abord celles pour lesquelles la position du plus grand nombre de candidats est connue, puis celles qui départagent le mieux les candidats.
- Proposé : Pour chaque sujet, nous prenons d’abord les questions où nous connaissons la position du plus grand nombre de candidats. À égalité, nous gardons celles sur lesquelles ils sont le plus en désaccord. Vos sujets clés ne changent pas les questions du mode court. Ils changent leur ordre et leur poids dans le calcul.

**111** · `methodology.coverage.why` · pas clair

- Actuel : Un candidat n’est classé que si sa position est connue pour au moins {threshold} % des questions auxquelles vous répondez. Privilégier les questions renseignées permet de comparer vos réponses au plus grand nombre de candidats, avec la même règle pour tous.
- Proposé : Pour être classé, un candidat doit avoir une position connue sur au moins {threshold} % des questions auxquelles vous répondez. Choisir les questions les mieux documentées permet d’en classer davantage.

**112** · `methodology.coverage.bank` · pas clair

- Actuel : Cette version retient {count, plural, one {# question} other {# questions}} : celles dont la position est connue pour au moins {k, plural, one {# candidat} other {# candidats}}, complétées au besoin pour que chaque thème garde au moins {floor} enjeux différents. Les autres questions restent en réserve et reviendront dès que leurs positions seront documentées.
- Proposé : Cette version compte {count, plural, one {# question} other {# questions}}. Pour chacune, nous connaissons en général la position d’au moins {k, plural, one {# candidat} other {# candidats}}. Quelques questions moins documentées sont gardées pour que chaque sujet en ait au moins {floor}. Les autres reviendront quand nous aurons trouvé assez de positions.

**113** · `methodology.coverage.aggregators` · tournure

- Actuel : Les sites qui rassemblent les programmes des candidats servent seulement de pistes de recherche : chaque position publiée cite une source primaire, jamais un tel site.
- Proposé : D’autres sites rassemblent les programmes des candidats. Nous nous en servons pour repérer des positions, puis nous remontons à la source d’origine, la seule que nous citons.

**114** · `methodology.neutrality.title` · pas clair

- Actuel : Grille de neutralité des questions
- Proposé : Comment nous vérifions la neutralité des questions

**115** · `methodology.neutrality.intro` · tournure

- Actuel : Avant d’être utilisée, chaque question est relue avec cette grille, dont tous les critères doivent être remplis.
- Proposé : Une question n’est utilisée que si elle respecte tous ces critères.

**116** · `methodology.inclusion.title` · pas clair

- Actuel : Critères d’inclusion et de retrait des candidats
- Proposé : Qui figure sur le site

**117** · `methodology.candidates.intro` · pas clair

- Actuel : La couverture indique la part des questions pour lesquelles une position relue et sourcée est connue.
- Proposé : Le pourcentage indique sur combien de questions nous connaissons la position du candidat.

**118** · `methodology.noVersion` · tournure

- Actuel : Aucun jeu de données n’est encore publié. Les règles ci-dessus s’appliqueront dès la première version.
- Proposé : Aucune donnée n’est encore publiée.

**119** · `methodology.license` · tournure

- Actuel : Les données publiées sont produites par le projet radar-2027 à partir des sources publiques citées.
- Proposé : Le projet radar-2027 a produit ces données à partir des sources publiques citées.

**120** · `methodology.candidate.description` · tournure

- Actuel : Positions relues et sourcées de {name}, avec citation et sources.
- Proposé : Les positions de {name}, avec les citations et les sources.

**121** · `methodology.candidate.noPositions` · tournure

- Actuel : Aucune position relue et sourcée n’est encore publiée pour cette candidature.
- Proposé : Nous n’avons pas encore publié de position pour ce candidat.

## Méthodologie : calcul

**122** · `methodology.scoring.intro` · tournure

- Actuel : Le calcul est le même pour chaque candidat. Il ne dépend que de vos réponses, de vos sujets clés et des positions publiées dans la version des données de votre lien.
- Proposé : Le calcul est le même pour tous les candidats. Il utilise vos réponses, vos sujets clés et les positions connues des candidats.

**123** · `methodology.scoring.concordance` · pas clair

- Actuel : Pour chaque question, l’accord entre votre réponse et la position du candidat vaut 1 − écart ÷ 2, l’écart étant mesuré sur l’échelle de −2 à +2 : il va de 1 (même réponse) à −1 (réponses opposées). Une question passée, non répondue ou dont la position est inconnue n’entre pas dans le calcul.
- Proposé : Pour chaque question, nous comparons votre réponse à la position du candidat sur une échelle à cinq niveaux, de −2 à +2. La même réponse donne 1 et deux réponses opposées donnent −1. La formule est 1 − écart ÷ 2. Une question passée, sans réponse ou sans position connue ne compte pas.

**124** · `methodology.scoring.theme` · pas clair

- Actuel : Le score d’un thème est la moyenne des accords de ses questions. Il n’est calculé qu’à partir de {min} questions exploitables ; sinon il s’affiche « — » (non calculable).
- Proposé : Le résultat d’un sujet est la moyenne de ses questions. Il en faut au moins {min} où vous avez répondu et où la position du candidat est connue. Sinon, le site affiche « — ».

**125** · `methodology.scoring.weighted` · pas clair

- Actuel : Le score pondéré est la moyenne des scores de thème, vos sujets clés comptant {weight} fois plus que les autres thèmes. En mode court, les thèmes qui ne sont pas des sujets clés forment une seule ligne « autres thèmes ».
- Proposé : Nous faisons ensuite la moyenne de tous les sujets. Vos sujets clés y comptent {weight} fois plus que les autres. En mode court, les autres sujets sont regroupés sur une seule ligne.

**126** · `methodology.scoring.cap` · pas clair

- Actuel : Le score global est le plus petit des deux nombres suivants : le score pondéré et votre score sur vos sujets clés. Il ne dépasse donc jamais votre accord avec le candidat sur ce qui compte le plus pour vous.
- Proposé : Le pourcentage final est le plus petit de deux nombres : cette moyenne et votre accord sur vos seuls sujets clés. Un candidat ne peut donc pas remonter grâce à des sujets que vous jugez moins importants.

**127** · `methodology.scoring.percent` · pas clair

- Actuel : Les pourcentages sont tronqués, jamais arrondis (62,9 % s’affiche 62 %). Les candidats au même pourcentage affiché partagent le même rang, avec la mention « ex æquo », et le rang suivant est décalé d’autant (1, 1, 3).
- Proposé : Les pourcentages sont arrondis vers le bas (62,9 % devient 62 %). Les candidats au même pourcentage ont le même rang. Par exemple, après deux premiers ex æquo vient un troisième.

**128** · `methodology.scoring.coverage` · pas clair

- Actuel : Un candidat n’est classé que si au moins {threshold} % des questions auxquelles vous avez répondu ont une position connue chez lui et si son score sur vos sujets clés est calculable. Sinon, il figure dans la section « Données insuffisantes », sans rang ni score global.
- Proposé : Pour être classé, un candidat doit avoir une position connue sur au moins {threshold} % des questions auxquelles vous avez répondu, et assez de positions sur vos sujets clés. Sinon, il apparaît parmi les candidats non classés.

**129** · `methodology.scoring.bandsTitle` · vocabulaire

- Actuel : Bandes d’alignement
- Proposé : Ce que veulent dire « proche » et « éloigné »

**130** · `methodology.scoring.radar` · tournure

- Actuel : Le radar dessine les scores de thème déjà calculés, sans rien y ajouter. Chaque axe est un thème : 0 % au centre, 100 % au bord. Les sujets clés sont marqués d’une étoile. En mode court, les axes sont vos sujets clés et une ligne « autres thèmes ».
- Proposé : Le radar montre votre accord avec les candidats, sujet par sujet. Un point au centre vaut 0 %, un point au bord vaut 100 %. Une étoile signale vos sujets clés. En mode court, les sujets que vous n’avez pas choisis sont regroupés.

**131** · `methodology.scoring.radarLimits` · pas clair

- Actuel : Un thème non calculable porte la mention « données insuffisantes » : il n’a pas de point et n’est jamais dessiné à 0 %. L’aire du dessin dépend de l’ordre des thèmes : seules les valeurs sur les axes se comparent. Avec moins de {min} thèmes calculables, seules les barres sont affichées.
- Proposé : Un sujet sans assez de données n’a pas de point sur le radar. Comparez les points, pas la surface dessinée : elle change avec l’ordre des sujets. Avec moins de {min} sujets calculés, le radar est remplacé par des barres.

**132** · `methodology.scoring.placeColumn` · tournure

- Actuel : En mode complet, la colonne montre votre accord avec les candidats classés : un étage par candidat, le mieux classé en haut, et un rayon par thème. Comme sur le radar, un point au centre vaut 0 % et un point au bord 100 %. Le bord, c’est vous : l’accord complet. Vue du dessus, la colonne est le radar.
- Proposé : En mode complet, la colonne montre votre accord avec les candidats classés. Chaque étage est un candidat, le premier en haut. Chaque rayon est un sujet. Un point au centre vaut 0 %, un point au bord vaut 100 %. Vue du dessus, la colonne devient le radar.

**133** · `methodology.scoring.placePosition` · pas clair

- Actuel : Quand vous choisissez un, deux ou trois sujets, la vue montre des positions. Chaque réponse aux questions dont ce sujet est le thème principal est orientée vers l’un des deux pôles, selon le sens de la question, puis divisée par 2 : elle va de −1, un pôle, à +1, l’autre pôle. Votre position est la moyenne de ces valeurs. Celle d’un candidat ne compte que les questions auxquelles vous avez répondu et où sa position est connue. Il faut au moins {min} questions ; sinon la position est inconnue.
- Proposé : Quand vous choisissez un à trois sujets, la vue montre les opinions et non l’accord. Chaque réponse est placée entre deux opinions opposées, de −1 à +1. Votre place est la moyenne de vos réponses aux questions dont c’est le sujet principal. Celle d’un candidat est calculée de la même façon, sur les questions où sa position est connue et où vous avez répondu. Il faut au moins {min} questions.

**134** · `methodology.scoring.placeDifference` · tournure

- Actuel : Position et accord ne disent pas la même chose. L’accord compare vos réponses question par question ; la position est une moyenne. Deux personnes peuvent avoir la même position moyenne en ayant répondu différemment. L’accord compte aussi les questions dont le sujet est le thème secondaire, que la position ignore.
- Proposé : Être proche en moyenne ne veut pas dire être d’accord. Deux personnes peuvent avoir la même moyenne en répondant différemment à chaque question. L’accord, lui, compare les réponses une par une. Il compte aussi les questions qui touchent au sujet sans en faire leur sujet principal.

**135** · `methodology.scoring.placeGap` · pas clair

- Actuel : La fiche d’un candidat signale les sujets où vos positions sont bien plus proches que votre accord : la proximité, de 100 % pour deux positions identiques à 0 % pour deux pôles opposés, dépasse l’accord de plus de {gap} points. Elle en donne la cause. Soit des réponses opposées se compensent : sur les questions communes, vos écarts avec le candidat vont dans les deux sens et la moyenne les efface. Soit l’accord est abaissé par des questions liées à d’autres sujets, dont celui-ci n’est que le thème secondaire. Soit votre position compte aussi des questions où celle du candidat est inconnue.
- Proposé : La fiche d’un candidat vous prévient quand vos opinions semblent plus proches que votre accord, avec plus de {gap} points d’écart. Il y a trois raisons possibles : vos réponses diffèrent mais se compensent dans la moyenne, l’accord compte des questions liées à d’autres sujets, ou la position du candidat est inconnue sur certaines questions.

**136** · `methodology.scoring.placeClosest` · pas clair

- Actuel : Le candidat le plus proche est celui dont la position est à la plus petite distance de la vôtre, à vol d’oiseau, tous les sujets choisis pesant autant. Les ex æquo sont tous nommés. À un sujet, seuls les candidats classés sont comparés ; à deux ou trois, tous ceux dont les positions sont connues.
- Proposé : Le candidat le plus proche est celui dont le point est le plus près du vôtre. Tous les sujets choisis comptent autant. En cas d’égalité, tous les noms sont donnés. Avec un seul sujet, seuls les candidats classés sont comparés. Avec deux ou trois, tous ceux dont la position est connue le sont.

## Glossaire, journal et confidentialité

**137** · `glossary.page.description` · tournure

- Actuel : Définitions des termes techniques employés dans les questions, avec leurs sources institutionnelles.
- Proposé : Les mots techniques des questions, expliqués avec leurs sources.

**138** · `glossary.page.intro` · tournure

- Actuel : Ces définitions sont factuelles et neutres. Chacune est sourcée auprès d’une institution et relue avant publication. Elles ne modifient ni les questions, ni le calcul des résultats.
- Proposé : Chaque définition s’appuie sur une source officielle et a été relue. Elle vous aide à comprendre les questions et n’a pas d’effet sur vos résultats.

**139** · `journal.intro` · tournure

- Actuel : Chaque version publiée du jeu de données, de la plus récente à la plus ancienne. Un lien de résultats se rejoue toujours sur la version qui l’a produit.
- Proposé : Tout ce qui a changé sur le site, du plus récent au plus ancien. Vos anciens liens de résultats gardent les données de leur version.

**140** · `privacy.description` · tournure

- Actuel : Ce que radar-2027 mesure, ce qu’il ne mesure jamais et vos droits.
- Proposé : Ce que le site compte, ce qu’il ne reçoit pas et vos droits.

**141** · `privacy.intro` · tournure

- Actuel : Vos réponses restent dans votre navigateur. Le site mesure seulement, de façon agrégée, combien de visites franchissent chaque étape.
- Proposé : Vos réponses restent dans votre navigateur. Le site compte seulement combien de visites passent chaque étape.

**142** · `privacy.measured.intro` · pas clair

- Actuel : Un message est envoyé quand l’une de ces étapes est franchie. Quand l’étape est l’affichage d’une page (accueil, fin du questionnaire, résultats), un second message compte la page vue, sans l’étape, ni le mode, ni la version :
- Proposé : Un message est envoyé à chacune de ces étapes. Un second message compte la page vue sur l’accueil, la fin du questionnaire et les résultats. Il ne contient ni l’étape, ni le mode, ni la version des données.

**143** · `privacy.never.body` · tournure

- Actuel : Ni vos réponses, ni vos sujets, ni vos scores ou rangs, ni le lien de vos résultats, ni le titre de la page, ni la langue, ni la page d’où vous venez. Le calcul se fait entièrement dans votre navigateur.
- Proposé : Le site n’envoie pas vos réponses, vos sujets, vos pourcentages, votre classement ou le lien de vos résultats. Il n’envoie pas non plus le titre de la page, votre langue ou la page d’où vous venez. Tout le calcul se fait dans votre navigateur.

**144** · `privacy.service.cookies` · pas clair

- Actuel : Aucun cookie n’est déposé et rien n’est enregistré sur votre appareil à des fins de mesure. Cette mesure d’audience est exemptée de consentement : aucun bandeau n’est affiché.
- Proposé : Aucun cookie n’est déposé et rien n’est enregistré sur votre appareil pour cette mesure. Ce type de mesure est dispensé de consentement, c’est pourquoi vous ne voyez pas de bandeau.

**145** · `privacy.optout.body` · tournure

- Actuel : Activez « Ne pas me suivre » ou le signal « Global Privacy Control » dans votre navigateur, ou utilisez un bloqueur : aucun message n’est alors envoyé et le site fonctionne à l’identique.
- Proposé : Activez « Ne pas me suivre » ou « Global Privacy Control » dans votre navigateur, ou utilisez un bloqueur. Le site n’enverra plus aucun message et marchera comme avant.

## Exemplarité (pas encore en ligne, à relire par l’avocat)

**146** · `questionnaire.exemplarity.intro` · pas clair

- Actuel : {count, plural, one {# question} other {# questions}} sur vos exigences envers les responsables politiques condamnés, visés par une procédure judiciaire ou soutenant une personne condamnée.
- Proposé : {count, plural, one {# question} other {# questions}} sur ce que vous attendez des responsables politiques condamnés, poursuivis, ou qui soutiennent une personne condamnée.

**147** · `questionnaire.exemplarity.outsideScore` · tournure

- Actuel : Vos réponses ne changent ni le classement ni les scores. Elles figurent, comme les autres, dans le lien de vos résultats.
- Proposé : Vos réponses ne changent pas le classement. Elles figurent dans le lien de vos résultats, comme les autres.

**148** · `questionnaire.exemplarity.hint` · tournure

- Actuel : Ces questions n’entrent pas dans le calcul de proximité. « Passer » n’exprime aucune exigence.
- Proposé : Ces questions ne comptent pas dans le classement. Si vous en passez une, nous n’en tirons aucune conclusion.

**149** · `ui.exemplarityPanel.outsideScore` · tournure

- Actuel : Cette rubrique n’entre pas dans le calcul de proximité.
- Proposé : Cette rubrique ne compte pas dans le classement.

**150** · `ui.exemplarityPanel.order` · tournure

- Actuel : Candidats par ordre alphabétique. La même recherche est faite pour chacun.
- Proposé : Les candidats sont classés par ordre alphabétique. Nous avons fait la même recherche pour chacun.

**151** · `ui.exemplarityPanel.currentFacts` · tournure

- Actuel : Les faits affichés sont ceux de la version actuelle des données, et non ceux de la version de ce lien.
- Proposé : Les faits affichés sont les plus récents, même si votre lien est plus ancien.

**152** · `ui.exemplarityPanel.noRequirement` · tournure

- Actuel : Vos réponses n’expriment aucune exigence : seuls les faits sont affichés.
- Proposé : D’après vos réponses, vous n’attendez rien de particulier sur ces points. Nous affichons donc seulement les faits.

**153** · `ui.exemplarityPanel.invite` · tournure

- Actuel : Vos réponses à ces questions, facultatives, font apparaître les faits qui se rapportent à vos exigences.
- Proposé : Vous pouvez répondre à ces questions si vous le souhaitez. Le site vous montrera alors les faits qui correspondent à vos attentes.

## Grille de neutralité et niveaux de preuve

**154** · `gouvernance:neutralityChecklist/no-loaded-term` · tournure

- Actuel : L'énoncé n'emploie aucun terme connoté ou militant ; le vocabulaire est descriptif et accepté par les partisans comme par les opposants de la mesure.
- Proposé : La question n’emploie aucun mot militant. Partisans et opposants de la mesure peuvent accepter son vocabulaire.

**155** · `gouvernance:neutralityChecklist/no-presupposition` · tournure

- Actuel : L'énoncé ne présuppose aucun fait contesté et ne contient pas de jugement implicite sur la situation actuelle.
- Proposé : La question ne tient pour acquis aucun fait contesté et ne juge pas la situation actuelle.

**156** · `gouvernance:neutralityChecklist/single-claim` · tournure

- Actuel : L'énoncé porte une seule proposition, sans conjonction qui en combinerait deux, et sans double négation.
- Proposé : La question porte sur une seule mesure. Elle n’en réunit pas deux avec « et », et n’emploie pas de double négation.

**157** · `gouvernance:neutralityChecklist/both-ends-defensible` · pas clair

- Actuel : Les deux extrémités de l'échelle (pas du tout d'accord, tout à fait d'accord) correspondent à des positions effectivement défendues dans le débat public.
- Proposé : Des personnes défendent publiquement les deux réponses opposées, « pas du tout d’accord » et « tout à fait d’accord ».

**158** · `gouvernance:evidenceLevels/programme` · tournure

- Actuel : Le programme officiel de la candidature pour 2027, publié par la candidate ou le candidat ou son équipe de campagne.
- Proposé : Le programme officiel pour 2027, publié par le candidat ou son équipe de campagne.

**159** · `gouvernance:evidenceLevels/livre_plateforme` · tournure

- Actuel : Un livre signé, une plateforme programmatique ou un document thématique publié par la candidate ou le candidat ou son mouvement.
- Proposé : Un livre signé par le candidat, ou un texte de propositions publié par lui ou son mouvement.

**160** · `gouvernance:evidenceLevels/declaration_vote` · tournure

- Actuel : Une déclaration publique datée (discours, entretien, débat, publication) ou un vote enregistré de la candidate ou du candidat.
- Proposé : Une déclaration publique datée (discours, entretien, débat, publication) ou un vote enregistré du candidat.

## Glossaire : définitions

**161** · `glossaire:aide-publique-developpement` · pas clair

- Actuel : Financements publics, dons ou prêts à conditions favorables, destinés au développement économique et à l'amélioration du niveau de vie des pays en développement. Son niveau est exprimé en part du revenu national brut ; l'objectif fixé par les Nations unies est de 0,7 %.
- Proposé : Argent public donné, ou prêté à des conditions avantageuses, pour aider les pays en développement. On le mesure en part du revenu national brut. L’objectif des Nations unies est de 0,7 %.

**162** · `glossaire:article-49-3` · pas clair

- Actuel : Procédure par laquelle le Premier ministre engage la responsabilité du Gouvernement sur un texte : celui-ci est considéré comme adopté sans vote, sauf si une motion de censure est votée par l'Assemblée nationale.
- Proposé : Procédure qui permet au Premier ministre de faire adopter un texte sans vote. Le texte est adopté, sauf si l’Assemblée nationale vote une motion de censure, qui renverse le Gouvernement.

**163** · `glossaire:artificialisation-des-sols` · pas clair

- Actuel : Altération durable des fonctions écologiques d'un sol (biologiques, hydriques, climatiques) et de son potentiel agronomique par son occupation ou son usage, par exemple par l'urbanisation d'espaces naturels, agricoles ou forestiers.
- Proposé : Transformation d’un sol naturel, agricole ou forestier, par exemple par des constructions ou des routes, qui l’empêche durablement d’absorber l’eau, de stocker du carbone ou de faire pousser des plantes.

**164** · `glossaire:comparution-immediate` · pas clair

- Actuel : Procédure pénale qui permet de faire juger par le tribunal correctionnel, dès la fin de sa garde à vue et sous certaines conditions, une personne poursuivie pour certains délits.
- Proposé : Procédure qui permet de juger une personne juste après sa garde à vue, pour certains délits et sous certaines conditions.

**165** · `glossaire:dissuasion-nucleaire` · pas clair

- Actuel : Stratégie qui vise à protéger un État contre toute agression d'origine étatique contre ses intérêts vitaux, en faisant redouter à l'agresseur potentiel des dommages inacceptables, grâce à la possession d'armes nucléaires.
- Proposé : Fait de posséder l’arme nucléaire pour décourager un autre État d’attaquer. L’agresseur risquerait des dommages inacceptables s’il s’en prenait aux intérêts vitaux du pays.

**166** · `glossaire:droit-du-sol` · pas clair

- Actuel : Principe qui permet d'attribuer la nationalité française en raison de la naissance d'un enfant en France, et éventuellement de celle d'un de ses parents. Le droit français le combine avec le droit du sang, qui l'attribue par filiation.
- Proposé : Règle qui permet de devenir français parce qu’on est né en France, sous certaines conditions. Elle s’ajoute au droit du sang : un enfant est français si l’un de ses parents l’est.

**167** · `glossaire:produit-interieur-brut` · pas clair

- Actuel : Indicateur qui mesure la richesse créée par l'ensemble des agents, privés et publics, sur le territoire national pendant une période donnée, notamment comme la somme des valeurs ajoutées.
- Proposé : Valeur de tout ce qui est produit dans le pays pendant une période, en général un an. Il sert à mesurer la taille de l’économie.

**168** · `glossaire:scrutin-proportionnel` · pas clair

- Actuel : Mode de scrutin de liste dans lequel les sièges sont répartis entre les listes en fonction du nombre de voix obtenues par chacune, à la différence du scrutin majoritaire, qui élit le ou les candidats arrivés en tête.
- Proposé : Mode d’élection où chaque liste obtient un nombre de sièges proche de sa part des voix. Dans le scrutin majoritaire, le siège revient au candidat arrivé en tête.

**169** · `glossaire:franchise-medicale` · pas clair

- Actuel : Somme déduite des remboursements de l'Assurance maladie sur les médicaments, les actes paramédicaux et les transports sanitaires, dans la limite d'un plafond annuel par personne.
- Proposé : Petite somme qui reste à votre charge sur chaque boîte de médicaments, acte paramédical ou transport sanitaire. Le total est plafonné chaque année.

**170** · `glossaire:zone-faibles-emissions` · pas clair

- Actuel : Zone où la circulation des véhicules les plus polluants est restreinte, selon des modalités définies par la collectivité, afin d'améliorer la qualité de l'air.
- Proposé : Zone où les véhicules les plus polluants ne peuvent pas toujours circuler. La collectivité fixe les règles, dans le but d’améliorer la qualité de l’air.

## Questions à reformuler (les positions des candidats seront relues avant)

**171** · `question:democratie-champ-referendum-inchange` · pas clair

- Actuel : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
- Proposé : Un référendum doit pouvoir porter sur n’importe quel sujet qui relève de la loi, y compris ceux qui en sont exclus aujourd’hui.

**172** · `question:numerique-logiciels-libres-administration` · pas clair

- Actuel : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
- Proposé : Les administrations doivent utiliser en priorité des logiciels libres.

**173** · `question:travail-duree-travail-accord-entreprise` · pas clair

- Actuel : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
- Proposé : Un accord d’entreprise doit pouvoir fixer à plus de 35 heures la durée à partir de laquelle les heures supplémentaires sont payées.
